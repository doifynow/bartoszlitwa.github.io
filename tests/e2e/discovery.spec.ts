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
      await expect(observe.getByRole('link')).toHaveText('ObserveifyNow');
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
          'https://rentifynow.com/en/'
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
