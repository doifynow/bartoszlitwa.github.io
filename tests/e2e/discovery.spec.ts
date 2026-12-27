import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import products from '../../src/data/products.json' with { type: 'json' };

for (const javaScriptEnabled of [false, true]) {
  test(`exposes the complete public family with JavaScript ${javaScriptEnabled ? 'enabled' : 'disabled'}`, async ({
    browser,
    baseURL,
    viewport
  }) => {
    const context = await browser.newContext({ javaScriptEnabled, baseURL, viewport });
    try {
      const page = await context.newPage();
      await page.goto('/');
      await expect(page.locator('nav a[href="#ecosystem"]').first()).toBeAttached();
      await page.locator('#footer').scrollIntoViewIfNeeded();
      await expect(page.locator('footer a[href="#ecosystem"]').first()).toBeAttached();
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        'href',
        'https://litwa.dev/'
      );
      await expect(page.locator('meta[name="robots"]')).not.toHaveAttribute('content', /noindex/);
      for (const product of products) {
        const card = page.locator(`[data-product-id="${product.id}"]`);
        await expect(card.getByRole('heading', { name: product.name, exact: true })).toBeAttached();
        await expect(card).toContainText(product.role.en);
        const link = card.locator(`a[href="${product.url}"]`).first();
        await expect(link).toBeAttached();
        expect(await link.getAttribute('rel')).not.toMatch(/nofollow|sponsored/);
      }
      const observe = page.locator('[data-product-id="observeifynow"]');
      await expect(observe).toContainText('native app, which is still in testing');
      await expect(observe.getByRole('link', { name: /ObserveifyNow/ })).toHaveText(
        'ObserveifyNow'
      );
      await expect(observe.getByRole('link', { name: /RAM reserve/ })).toHaveAttribute(
        'href',
        '/tools/proxmox-ram/'
      );
      if (javaScriptEnabled) {
        await page.evaluate(() => {
          localStorage.setItem('preferred-language', 'pl');
        });
        await page.reload();
        await expect(page.locator('html')).toHaveAttribute('lang', 'pl');
        await expect(observe).toContainText(
          products.find((product) => product.id === 'observeifynow')!.role.pl
        );
        await expect(page.locator('[data-product-id="rentifynow"] a')).toHaveAttribute(
          'href',
          'https://rentifynow.com/pl/'
        );
      }
    } finally {
      await context.close();
    }
  });
}

test('serves the complete portfolio and working discovery links without JavaScript', async ({
  browser,
  baseURL,
  request,
  viewport
}) => {
  const response = await request.get('/');
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('text/html');
  const html = await response.text();
  expect(html).toContain('<h1');
  expect(html).toContain('href="mailto:bartosz.litwa@proton.me"');
  expect(html).not.toContain('/cdn-cgi/l/email-protection');
  expect(html).not.toContain('https://images.credly.com/');

  const context = await browser.newContext({
    javaScriptEnabled: false,
    baseURL,
    locale: 'pl-PL',
    viewport
  });
  try {
    const page = await context.newPage();
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Bartosz Litwa');
    await expect(page.locator('#ecosystem')).toContainText('DoifyNow');
    await expect(page.locator('#experience h2')).toBeVisible();
    await expect(page.locator('#certifications h2')).toBeVisible();
    await expect(page.locator('#certifications .certification-badge-fallback')).toHaveCount(4);
    await expect(page.locator('#certifications img')).toHaveCount(0);
    await expect(page.locator('footer')).toContainText('bartosz.litwa@proton.me');
    await expect(page.locator('a[href="https://doifynow.com/"]').first()).toBeVisible();
    await expect(page.locator('a[href="/Bartosz_Litwa_CV.pdf"]')).toBeVisible();

    const brokenFragments = await page
      .locator('a[href^="#"]')
      .evaluateAll((links) =>
        links
          .map((link) => link.getAttribute('href')!.slice(1))
          .filter((id) => !document.getElementById(id))
      );
    expect(brokenFragments).toEqual([]);

    const assets = await page
      .locator(
        'img[src], link[rel="stylesheet"], link[rel="icon"], link[rel="apple-touch-icon"], link[rel="preload"][as="image"], meta[property="og:image"], meta[name="twitter:image"]'
      )
      .evaluateAll((elements) =>
        [
          ...new Set(
            elements.map(
              (element) =>
                element.getAttribute('src') ??
                element.getAttribute('href') ??
                element.getAttribute('content')!
            )
          )
        ]
          .filter((url) => url.startsWith('/') || url.startsWith('https://litwa.dev/'))
          .map((url) => new URL(url, 'https://litwa.dev').pathname)
      );
    for (const url of assets) {
      const asset = await request.get(url);
      expect(asset.status(), url).toBe(200);
      expect(asset.headers()['content-type'], url).not.toContain('text/html');
    }
  } finally {
    await context.close();
  }
});

test('opens in English for a Polish browser and keeps a saved Polish choice', async ({
  browser,
  baseURL
}) => {
  const context = await browser.newContext({ baseURL, locale: 'pl-PL' });
  try {
    const page = await context.newPage();
    await page.goto('/');
    await expect(page.locator('html[data-theme]')).toHaveAttribute('lang', 'en');
    await expect(page).toHaveTitle('Bartosz Litwa | Founder-engineer building DoifyNow');
    await page.evaluate(() => localStorage.setItem('preferred-language', 'pl'));
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('lang', 'pl');
    await expect(page).toHaveURL('/pl/');
  } finally {
    await context.close();
  }
});

test('serves manifest icons with matching MIME types and ICO dimensions', async ({ request }) => {
  const response = await request.get('/manifest.json');
  expect(response.status()).toBe(200);
  const manifest = await response.json();
  expect(manifest.icons.length).toBeGreaterThan(0);
  for (const icon of manifest.icons) {
    expect(icon.type).toMatch(/^image\//);
    const image = await request.get(icon.src);
    expect(image.status(), icon.src).toBe(200);
    expect(image.headers()['content-type'], icon.src).toContain(icon.type);
    const body = await image.body();
    expect(body.length, icon.src).toBeGreaterThan(0);
    if (icon.type === 'image/x-icon') {
      expect(body.readUInt16LE(0)).toBe(0);
      expect(body.readUInt16LE(2)).toBe(1);
      const sizes = Array.from({ length: body.readUInt16LE(4) }, (_, index) => {
        const offset = 6 + index * 16;
        return `${body[offset] || 256}x${body[offset + 1] || 256}`;
      });
      for (const size of icon.sizes.split(/\s+/)) {
        expect(sizes, icon.src).toContain(size);
      }
    }
  }
});

test('keeps factual identity schema without unsupported software rich-result claims', async ({
  page
}) => {
  await page.goto('/');
  const schema = JSON.parse(await page.locator('script[type="application/ld+json"]').innerText());
  const graph = schema['@graph'];
  expect(graph[0]).toMatchObject({
    '@type': 'ProfilePage',
    dateModified: expect.stringMatching(/^\d{4}-\d{2}-\d{2}T00:00:00Z$/)
  });
  expect(graph.find((item: { '@type': string }) => item['@type'] === 'Organization')).toMatchObject(
    {
      name: 'DoifyNow',
      url: 'https://doifynow.com/',
      logo: 'https://litwa.dev/product-icons/doifynow.png',
      sameAs: ['https://github.com/doifynow'],
      founder: { '@id': 'https://litwa.dev/#bartosz-litwa' }
    }
  );
  const family = graph.find((item: { '@type': string }) => item['@type'] === 'ItemList');
  const independent = products.filter((product) => product.independent);
  expect(family.numberOfItems).toBe(products.length - 1 - independent.length);
  expect(family.numberOfItems).toBe(family.itemListElement.length);
  for (const entry of family.itemListElement) {
    expect(entry.item['@type']).toBe('Thing');
    const product = products.find((product) => product.name === entry.item.name);
    expect(product).toBeDefined();
    expect(entry.item.url).toBe(product!.url);
    expect(entry.item.description).toBe(product!.role.en);
    await expect(page.locator('.product-card h4').filter({ hasText: entry.item.name })).toHaveCount(
      1
    );
  }
  for (const product of independent) {
    expect(graph.find((item: { name?: string }) => item.name === product.name)).toMatchObject({
      url: product.url,
      description: product.role.en,
      creator: { '@id': 'https://litwa.dev/#bartosz-litwa' }
    });
  }
  expect(JSON.stringify(schema)).not.toMatch(/aggregateRating|"review"|"offers"/);
});

test('gives Polish its own indexable page and keeps both languages linked', async ({
  page,
  request
}) => {
  const [english, polish, sitemap, llms] = await Promise.all(
    ['/', '/pl/', '/sitemap.xml', '/llms.txt'].map(async (path) => {
      const response = await request.get(path);
      expect(response.status(), path).toBe(200);
      return response.text();
    })
  );
  for (const [html, lang, url] of [
    [english, 'en', 'https://litwa.dev/'],
    [polish, 'pl', 'https://litwa.dev/pl/']
  ]) {
    expect(html).toContain(`<html lang="${lang}">`);
    expect(html).toContain(`<link rel="canonical" href="${url}" />`);
    expect(html).toContain(`<meta property="og:url" content="${url}" />`);
    expect(html).toContain('hreflang="en" href="https://litwa.dev/"');
    expect(html).toContain('hreflang="pl" href="https://litwa.dev/pl/"');
    expect(sitemap).toContain(`<loc>${url}</loc>`);
  }
  expect(english).toContain('Who is Bartosz Litwa?');
  expect(polish).toContain('Kim jest Bartosz Litwa?');
  expect(polish).toContain('Starszy inżynier automatyzacji testów');
  for (const product of products) {
    expect(polish).toContain(product.role.pl);
    expect(llms).toContain(`[${product.name}](${product.url})`);
  }

  // The browser app keeps the page's language, and the footer link moves between the two.
  await page.goto('/pl/');
  await expect(page.locator('html[data-theme]')).toHaveAttribute('lang', 'pl');
  expect(await page.evaluate(() => localStorage.getItem('preferred-language'))).toBeNull();
  await page.locator('#footer').scrollIntoViewIfNeeded();
  await page.evaluate(() => (window.location.hash = 'certifications'));
  await page.locator('footer a[hreflang="en"]').click();
  await expect(page).toHaveURL('/#certifications');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://litwa.dev/');
  await page.goBack();
  await expect(page).toHaveURL('/pl/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'pl');
});

test('links both languages to static engineering answers and interactive examples', async ({
  page,
  request
}) => {
  const sitemap = await (await request.get('/sitemap.xml')).text();
  const urls = [...sitemap.matchAll(/<loc>https:\/\/litwa\.dev(.*?)<\/loc>/g)].map(
    (match) => match[1]
  );
  const titles = new Set<string>();
  expect(urls).toHaveLength(16);
  for (const home of ['/', '/pl/']) {
    const html = await (await request.get(home)).text();
    const pl = home === '/pl/';
    const rent = 'https://rentifynow.com/' + (pl ? 'pl/' : 'en/');
    expect(html.split('href="' + rent + '"')).toHaveLength(4);
    expect(html).toContain('"url":"' + rent + '"');
    for (const path of urls.filter(
      (path) => path.startsWith(home) && /^\/(tools|work)\//.test(path.slice(home.length - 1))
    )) {
      expect(html).toContain(`href="${path}"`);
      const response = await request.get(path);
      expect(response.status()).toBe(200);
      const body = await response.text();
      const canonical = 'https://litwa.dev' + path;
      const suffix = path.slice(home.length);
      expect(body).toContain(`rel="canonical" href="${canonical}"`);
      expect(body).toContain(`hreflang="en" href="https://litwa.dev/${suffix}"`);
      expect(body).toContain(`hreflang="pl" href="https://litwa.dev/pl/${suffix}"`);
      expect(body).toContain(`<html lang="${pl ? 'pl' : 'en'}">`);
      expect(body).not.toContain('noindex');
      expect(body.match(/<h1\b/g)).toHaveLength(1);
      const schema = JSON.parse(
        body.match(/<script type="application\/ld\+json">(.*?)<\/script>/)![1]
      );
      expect(schema).toMatchObject({
        '@type': 'WebPage',
        url: canonical,
        inLanguage: pl ? 'pl' : 'en'
      });
      expect(body).toContain(`<h1>${schema.name}</h1>`);
      titles.add(schema.name);
      if (suffix === 'tools/cosmos-db-ru/') {
        expect(body).toContain('575 RU/s');
        expect(body).toContain('500 RU/s');
        expect(body).toContain(pl ? '12,5 RU na zapytanie' : '12.5 RU per query');
        expect(body).toContain('B − A = -75 RU/s');
      }
      if (suffix === 'tools/proxmox-ram/') {
        expect(body).toContain(
          pl ? 'Limit rezerwy na węzeł wynosi 16 GiB' : 'The reserve limit is 16 GiB'
        );
        expect(body).toContain(pl ? '30,67 GiB' : '30.67 GiB');
        expect(body).toContain('download="proxmox-ram.csv"');
      }
      if (suffix === 'tools/playwright-shard-balance/') {
        expect(body).toContain(pl ? 'o 4 s wolniejszy' : '4 s slower');
        expect(body).toContain('cart, profile, export');
        expect(body).toContain('href="/shard-times.csv"');
        expect(body).toContain(`href="${home}work/selenium-to-playwright/"`);
      }
      if (suffix.startsWith('tools/')) expect(body).toMatch(/<output[^>]*><strong>[^<]+<\/strong>/);
    }
  }
  expect(titles.size).toBe(14);
  await page.goto('/pl/');
  await page
    .locator('[data-product-id="observeifynow"] a[href="/pl/tools/proxmox-ram/"]')
    .press('Enter');
  await expect(page).toHaveURL('/pl/tools/proxmox-ram/');
  const worksheet = page.getByRole('link', { name: /CSV/ });
  await expect(page.locator('output')).toContainText('16 GiB zapasu');
  const fields = page.getByRole('textbox');
  await fields.nth(2).fill('64');
  await expect(fields.nth(2)).toHaveAttribute('aria-invalid', 'true');
  await expect(page.locator('output')).not.toContainText('GiB');
  await expect(worksheet).toHaveCount(0);
  await fields.nth(2).fill('8,5');
  await fields.last().fill('112');
  await expect(page.locator('output')).toContainText('1 GiB niedoboru');
  await fields.first().fill('4');
  await fields.last().fill('100');
  await expect(page.locator('output')).toContainText('30,66 GiB');
  await expect(page.getByRole('row').last()).toContainText('99,99');
  const downloading = page.waitForEvent('download');
  await worksheet.press('Enter');
  const file = await downloading;
  expect(file.suggestedFilename()).toBe('proxmox-ram.csv');
  const csv = await readFile(await file.path(), 'utf8');
  expect(csv).toContain('Twój plan;4;64;100;8,5;55,5;166,5;66,5');
  expect(csv).toContain('Limit;4;64;100;30,66;33,34;100,02;0,02');
  expect(csv).toContain('Powyżej;4;64;100;30,67;33,33;99,99;-0,01');
  await fields.last().fill('192.01');
  await expect(page.locator('output')).toContainText('Nawet bez rezerwy');
  await expect(page.getByRole('row').last()).toContainText('-0,01');
  await fields.last().fill('0');
  await expect(page.getByRole('row')).toHaveCount(2);
  await page.getByRole('button', { name: 'Przywróć przykład' }).click();
  await expect(page.locator('output')).toContainText('16 GiB zapasu');
  await page.evaluate(() => localStorage.setItem('preferred-language', 'pl'));
  await page.locator('nav a[hreflang="en"]').click();
  await expect(page).toHaveURL('/tools/proxmox-ram/');
  await expect(page.locator('output')).toContainText('16 GiB spare');
  await expect(page.getByRole('row').last()).toContainText('-0.02');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true
  );
  await page.locator('aside a[href="/#engineering"]').click();
  await expect(page.locator('html[data-theme]')).toHaveAttribute('lang', 'en');
  await expect(page).toHaveURL('/#engineering');
  await page.locator('#engineering a[href="/tools/cosmos-db-ru/"]').click();
  await expect(page.locator('output')).toContainText('575 RU/s');
  await fields.first().fill('0');
  const output = page.locator('output');
  const a = page.locator('#query-0');
  const b = page.locator('#query-1');
  await b.fill('');
  await a.fill('2.25');
  await expect(output).toContainText('67.5 RU/s');
  await expect(output).not.toContainText('B − A');
  await a.fill('0.10\n0\n0,20');
  await a.press('Tab');
  await expect(b).toBeFocused();
  await b.fill('0.31');
  await expect(output).toContainText('A · 9 RU/s');
  await expect(output).toContainText('B − A = +0.3 RU/s');
  await b.fill('1\n0.005');
  await expect(b).toHaveAttribute('aria-invalid', 'true');
  await expect(b).toHaveAccessibleDescription(/Line 2/);
  await expect(output).not.toContainText('RU/s');
  await b.fill('1000000\n0.01');
  await expect(b).toHaveAccessibleDescription(/Total exceeds/);
  await b.fill('0');
  await fields.nth(2).fill('0');
  await expect(output).toContainText('B − A = 0 RU/s');
  await a.fill('');
  await expect(a).toHaveAttribute('aria-invalid', 'true');
  await page.getByRole('button', { name: 'Restore example' }).press('Enter');
  await expect(output).toContainText('B − A = -75 RU/s');
  await page.locator('aside a').first().click();
  await expect(page).toHaveURL('/work/cosmos-db-to-azure-sql/');
  await expect(page.locator('main')).toContainText('Both orders are wrong');
  await page.getByRole('link', { name: 'Compare page charges for two queries' }).press('Enter');
  await expect(page).toHaveURL('/tools/cosmos-db-ru/');
  await page.goto('/pl/work/cosmos-db-to-azure-sql/');
  await page.getByRole('link', { name: 'Porównaj koszty stron dwóch zapytań' }).press('Enter');
  await expect(page).toHaveURL('/pl/tools/cosmos-db-ru/');
  await expect(a).toHaveAccessibleName('Zapytanie A (RU)');
  await fields.first().fill('0');
  await fields.nth(2).fill('2');
  await a.fill('3,25\n1\n2,75');
  await b.fill('7,01');
  await expect(output).toContainText('A · 14 RU/s');
  await expect(output).toContainText('B − A = +0,02 RU/s');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true
  );
  await page.goto('/tools/playwright-shards/');
  await expect(page.locator('output')).toContainText('22 min');
  await fields.last().fill('1.5');
  await expect(fields.last()).toHaveAttribute('aria-invalid', 'true');
  await expect(fields.last()).toHaveAccessibleName('Concurrent runners');
  await fields.nth(2).fill('3');
  await fields.last().fill('3');
  await expect(page.locator('output')).toContainText('14 min');
  await expect(page).toHaveURL('/tools/playwright-shards/');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true
  );
});

test('replays a second run without leaking its timings into shard assignments', async ({
  page,
  request
}) => {
  const csv = await request.get('/shard-times.csv');
  expect(csv.status()).toBe(200);
  const fixture = (await csv.text()).trim();
  await page.goto('/work/selenium-to-playwright/');
  await page.locator('aside a[href="/tools/playwright-shard-balance/"]').click();
  const data = page.getByRole('textbox', { name: /Group, previous time/ });
  const count = page.getByRole('combobox', { name: 'Shards' });
  const result = page.locator('output');
  await expect(data).toHaveValue(fixture);
  await expect(result).toContainText(
    'By count: 24 s. By prior time: 28 s. Total work: 42 s. Lower bound: 21 s.'
  );
  const timed = page.locator('.plans section').last().getByRole('listitem');
  await expect(timed.first()).toContainText('Plan 22 s → 28 s');
  await page.getByRole('button', { name: 'Try stable timings' }).click();
  await expect(result).toContainText('8 s faster');
  await expect(result).toContainText('By count: 30 s. By prior time: 22 s.');
  await expect(timed.first()).toContainText('cart, profile, export');
  await count.selectOption('8');
  await expect(count).toHaveAttribute('aria-invalid', 'true');
  await expect(timed).toHaveCount(0);
  await count.selectOption('2');
  await data.fill('a,0,1\nb,2,1');
  await expect(result).toContainText('Group row 1');
  await data.fill('a,1,1\na,2,1');
  await expect(data).toHaveAttribute('aria-invalid', 'true');
  await expect(result).toContainText('Group row 2');
  await data.fill('a,2,1\nb,2,2\nc,2,3');
  await expect(timed.first()).toContainText('a, c');
  await expect(result).toContainText('0.001 s slower');
  await count.selectOption('1');
  await expect(result).toContainText('Both plans finish together');
  await page.getByRole('button', { name: 'Restore shifted timings' }).click();
  await expect(data).toHaveValue(fixture);
  await expect(count).toHaveValue('2');
  await expect(page).toHaveURL('/tools/playwright-shard-balance/');
  await page.locator('nav a[hreflang="pl"]').click();
  await expect(result).toContainText('o 4 s wolniejszy');
  await page.getByRole('button', { name: 'Przykład ze stałymi czasami' }).click();
  await expect(result).toContainText('o 8 s szybszy');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true
  );
  await page.locator('aside a').first().click();
  await expect(page).toHaveURL('/pl/tools/playwright-shards/');
});

test('checks both prerendered translations and reveals repairs without JavaScript', async ({
  browser,
  baseURL,
  viewport
}) => {
  const page = await browser.newPage({ baseURL, viewport, javaScriptEnabled: false });
  try {
    const path = 'work/react-prerendering/';
    const en = 'https://litwa.dev/' + path;
    const pl = 'https://litwa.dev/pl/' + path;
    for (const home of ['/', '/pl/']) {
      await page.goto(home + 'work/selenium-to-playwright/');
      const target = home + path + '#hreflang';
      await page.locator(`a[href="${target}"]`).press('Enter');
      await expect(page).toHaveURL(target);
      const exercise = page.locator('#hreflang');
      await expect(exercise.getByRole('heading', { level: 2 })).toBeInViewport();
      await expect(page.locator('head link[rel="canonical"]')).toHaveAttribute(
        'href',
        home === '/' ? en : pl
      );
      await expect(page.locator('head link[rel="alternate"][hreflang]')).toHaveCount(3);
      for (const [locale, url] of Object.entries({ en, pl, 'x-default': en })) {
        await expect(
          page.locator(`head link[rel="alternate"][hreflang="${locale}"]`)
        ).toHaveAttribute('href', url);
      }
      for (const [url, destination] of [
        [en, '/' + path],
        [pl, '/pl/' + path]
      ]) {
        await page.keyboard.press('Tab');
        const link = exercise.getByRole('link', { name: url });
        await expect(link).toBeFocused();
        await expect(link).toHaveAttribute('href', destination);
      }
      await expect(exercise.getByRole('cell')).toHaveText([
        'EN',
        'PL',
        'EN',
        'EN',
        'PL',
        'PL',
        'EN',
        'EN'
      ]);
      const repairs = [
        `<link rel="alternate" hreflang="en" href="${en}">`,
        `<link rel="alternate" hreflang="pl" href="${pl}">`,
        `<link rel="canonical" href="${pl}">`
      ];
      await page.keyboard.press('Tab');
      for (const [index, tag] of repairs.entries()) {
        const summary = exercise.locator('summary').nth(index);
        await expect(summary).toBeFocused();
        await page.keyboard.press('Enter');
        const code = exercise.locator('code').nth(index);
        await expect(code).toBeVisible();
        await expect(code).toHaveText(tag);
        await page.keyboard.press('Tab');
      }
      await expect(page.locator('body link[rel="canonical"], body link[hreflang]')).toHaveCount(0);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)
      ).toBe(true);
    }
  } finally {
    await page.close();
  }
});
