import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { cwd } from 'node:process';
import { text } from 'node:stream/consumers';
import { pathToFileURL } from 'node:url';
import { createElement } from 'react';
import { prerenderToNodeStream } from 'react-dom/static';
import { renderToStaticMarkup } from 'react-dom/server';
import { build } from 'vite';
import { llmsText, pages, structuredData, translations } from './discovery.mjs';

// Render the actual portfolio components, including lazy sections, at build time.
// The browser still mounts its interactive app with its own language/theme preferences.
const temporary = await mkdtemp(join(cwd(), '.prerender-'));
try {
  await build({
    build: {
      ssr: 'src/App.tsx',
      outDir: temporary,
      copyPublicDir: false,
      ssrEmitAssets: true
    }
  });
  const { default: App } = await import(pathToFileURL(join(temporary, 'App.js')).href);
  const render = async (language) => {
    const app = createElement(App, { initialLanguage: language });
    const { prelude, postponed } = await prerenderToNodeStream(app);
    assert.equal(postponed, null, 'The static document must finish every section.');
    // Resolve lazy imports first, then serialize without streaming reveal instructions.
    await text(prelude);
    const markup = renderToStaticMarkup(app);
    assert.match(markup, /<h1\b/, 'The static document must contain the real hero.');
    assert.match(markup, /href="https:\/\/doifynow.com\/"/, 'Keep product links in initial HTML.');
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
  const localize = (language) => {
    let page = html;
    const swap = (from, to) => {
      assert.ok(page.includes(from), `index.html must contain: ${from}`);
      page = page.replaceAll(from, () => to);
    };
    const { meta } = translations[language];
    // index.html holds the English values, so these also fail the build when the two drift apart.
    swap(translations.en.meta.title, meta.title);
    swap(translations.en.meta.description, meta.description);
    if (language === 'pl') {
      swap('<html lang="en">', '<html lang="pl">');
      swap(`rel="canonical" href="${pages.en}"`, `rel="canonical" href="${pages.pl}"`);
      swap(`property="og:url" content="${pages.en}"`, `property="og:url" content="${pages.pl}"`);
      swap('property="og:locale" content="en_US"', 'property="og:locale" content="pl_PL"');
      swap(
        'property="og:locale:alternate" content="pl_PL"',
        'property="og:locale:alternate" content="en_US"'
      );
    }
    const modified = sitemap.match(
      new RegExp(`<loc>${pages[language]}</loc>\\s*<lastmod>([^<]+)`)
    )?.[1];
    assert.ok(modified, `The sitemap must list ${pages[language]} with a lastmod.`);
    const schema = JSON.stringify(structuredData(language, modified)).replaceAll('<', '\\u003c');
    swap('</head>', `<script type="application/ld+json">${schema}</script>\n</head>`);
    return page;
  };

  await mkdir('build/pl', { recursive: true });
  for (const [language, file] of [
    ['en', 'build/index.html'],
    ['pl', 'build/pl/index.html']
  ]) {
    const markup = await render(language);
    const page = localize(language);
    await writeFile(
      file,
      page.replace('<div id="root"></div>', () => `<div id="root">${markup}</div>`)
    );
  }
  await writeFile('build/llms.txt', llmsText());
} finally {
  await rm(temporary, { recursive: true, force: true });
}
