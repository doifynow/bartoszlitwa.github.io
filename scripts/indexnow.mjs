import { readFile } from 'node:fs/promises';
import { log } from 'node:console';
import { URL } from 'node:url';

const { fetch } = globalThis;

// Tell IndexNow engines (Bing, Seznam, Yandex and others) that the sitemap URLs changed.
// The key is public by design: engines read it back from the site to confirm ownership.
const key = '92d670867271d5642f850f1446a8dd2d';
const host = 'litwa.dev';
const keyLocation = `https://${host}/${key}.txt`;

const sitemap = await readFile(new URL('../public/sitemap.xml', import.meta.url), 'utf8');
const urlList = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => url);

for (const url of [keyLocation, ...urlList]) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url} is not live yet: HTTP ${response.status}`);
}

const response = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host, key, keyLocation, urlList })
});
if (!response.ok) throw new Error(`IndexNow answered HTTP ${response.status}`);
log(`IndexNow accepted ${urlList.length} URLs: HTTP ${response.status}`);
