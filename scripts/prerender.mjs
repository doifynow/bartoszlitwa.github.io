import assert from 'node:assert/strict';
import { copyFile, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { cwd } from 'node:process';
import { text } from 'node:stream/consumers';
import { pathToFileURL } from 'node:url';
import { createElement } from 'react';
import { prerenderToNodeStream } from 'react-dom/static';
import { renderToStaticMarkup } from 'react-dom/server';
import { build } from 'vite';
import { engineering, llmsText, pages, structuredData, translations } from './discovery.mjs';

// Render the actual portfolio components, including lazy sections, at build time.
// The browser still mounts its interactive app with its own language/theme preferences.
const temporary = await mkdtemp(join(cwd(), '.prerender-'));
try {
  await build({
    build: {
      ssr: 'src/entry-server.ts',
      outDir: temporary,
      copyPublicDir: false,
      ssrEmitAssets: true
    }
  });
  const { App, EngineeringPage } = await import(
    pathToFileURL(join(temporary, 'entry-server.js')).href
  );
  const render = async (language, path) => {
    const app = path
      ? createElement(EngineeringPage, { language, path })
      : createElement(App, { initialLanguage: language });
    const { prelude, postponed } = await prerenderToNodeStream(app);
    assert.equal(postponed, null, 'The static document must finish every section.');
    // Resolve lazy imports first, then serialize without streaming reveal instructions.
    await text(prelude);
    const markup = renderToStaticMarkup(app);
    assert.match(markup, /<h1\b/, 'The static document must contain the real hero.');
    if (!path)
      assert.match(
        markup,
        /href="https:\/\/doifynow.com\/"/,
        'Keep product links in initial HTML.'
      );
    assert.ok(
      !/<script\b|role="status"/.test(markup),
      `Static content must not need reveal scripts: ${markup.match(/.{0,40}(?:<script\b|role="status").{0,120}/g)}`
    );
    return markup;
  };

  // Lazy components have separate CSS chunks. Load their styles for non-JS readers too.
  const manifest = JSON.parse(await readFile('build/.vite/manifest.json', 'utf8'));
  const css = [...new Set(Object.values(manifest).flatMap((chunk) => chunk.css ?? []))];
  let html = await readFile('build/index.html', 'utf8');
  assert.ok(html.includes('<div id="root"></div>'), 'Only replace an empty source root.');
  const styles = css
    .filter((file) => !html.includes(`href="/${file}"`))
    .map((file) => `<link rel="stylesheet" href="/${file}" />`)
    .join('\n');
  html = html.replace('</head>', `${styles}\n</head>`);
  html = html.replace(
    '    <noscript>You need to enable JavaScript to run this app.</noscript>\n',
    ''
  );

  const sitemap = await readFile('public/sitemap.xml', 'utf8');
  const localize = (language, path) => {
    const suffix = path ? path + '/' : '';
    const url = pages[language] + suffix;
    let page = html;
    const swap = (from, to) => {
      assert.ok(page.includes(from), `index.html must contain: ${from}`);
      page = page.replaceAll(from, () => to);
    };
    const info = engineering[path]?.[language];
    const meta = info
      ? { title: info.title + ' | Bartosz Litwa', description: info.description }
      : translations[language].meta;
    const escape = (value) =>
      value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
    swap(translations.en.meta.title, escape(meta.title));
    swap(translations.en.meta.description, escape(meta.description));
    swap(`rel="canonical" href="${pages.en}"`, `rel="canonical" href="${url}"`);
    swap(`property="og:url" content="${pages.en}"`, `property="og:url" content="${url}"`);
    for (const locale of ['en', 'pl', 'x-default']) {
      const base = locale === 'pl' ? pages.pl : pages.en;
      swap(`hreflang="${locale}" href="${base}"`, `hreflang="${locale}" href="${base}${suffix}"`);
    }
    if (language === 'pl') {
      swap('<html lang="en">', '<html lang="pl">');
      swap('property="og:locale" content="en_US"', 'property="og:locale" content="pl_PL"');
      swap(
        'property="og:locale:alternate" content="pl_PL"',
        'property="og:locale:alternate" content="en_US"'
      );
    }
    const modified = sitemap.split(`<loc>${url}</loc>`)[1]?.match(/^\s*<lastmod>([^<]+)/)?.[1];
    assert.ok(modified, `The sitemap must list ${url} with a lastmod.`);
    const data = path
      ? {
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          url,
          name: info.title,
          description: meta.description,
          inLanguage: language,
          author: {
            '@type': 'Person',
            '@id': pages.en + '#bartosz-litwa',
            name: 'Bartosz Litwa',
            url: pages.en
          }
        }
      : structuredData(language, modified);
    const schema = JSON.stringify(data).replaceAll('<', '\\u003c');
    swap('</head>', `<script type="application/ld+json">${schema}</script>\n</head>`);
    return page;
  };

  for (const language of Object.keys(pages)) {
    for (const path of ['', ...Object.keys(engineering)]) {
      const file = join('build', language === 'pl' ? 'pl' : '', path, 'index.html');
      await mkdir(dirname(file), { recursive: true });
      const markup = await render(language, path);
      const page = localize(language, path);
      await writeFile(
        file,
        page.replace('<div id="root"></div>', () => `<div id="root">${markup}</div>`)
      );
    }
  }
  await copyFile('src/data/shard-times.csv', 'build/shard-times.csv');
  await writeFile('build/llms.txt', llmsText());
} finally {
  await rm(temporary, { recursive: true, force: true });
}
