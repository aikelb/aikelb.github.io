import { readFile, access } from 'node:fs/promises';
import path from 'node:path';
import { strict as assert } from 'node:assert';
import * as cheerio from 'cheerio';

const output = path.resolve('dist');
const site = (process.env.URL || process.env.CF_PAGES_URL || 'http://localhost:8080').replace(/\/$/, '');
const read = file => readFile(path.join(output, file), 'utf8');

const html = cheerio.load(await read('index.html'));
assert.equal(html('html').attr('lang'), 'en-gb');
assert.equal(html('link[rel="canonical"]').attr('href'), `${site}/`);
assert.equal(html('meta[property="og:locale"]').attr('content'), 'en-gb');
assert.equal(html('link[type="application/atom+xml"]').attr('href'), `${site}/feed/feed.xml`);
assert.equal(html('link[type="application/json"]').attr('href'), `${site}/feed/feed.json`);

const manifest = JSON.parse(await read('site.webmanifest'));
assert.equal(manifest.lang, 'en-gb');
assert.equal(manifest.start_url, `${site}/`);

const feed = JSON.parse(await read('feed/feed.json'));
assert.equal(feed.language, 'en');
assert.equal(feed.feed_url, `${site}/feed/feed.json`);
assert.ok(feed.items.length > 0, 'JSON feed must contain posts');
const atom = await read('feed/feed.xml');
assert.match(atom, /<feed\b/);
assert.match(atom, /xml:lang="en"/);
const sitemap = cheerio.load(await read('sitemap.xml'), { xml: true });
const sitemapUrls = sitemap('url > loc').map((_, location) => sitemap(location).text()).get();
for (const url of [`${site}/`, `${site}/writing/`]) {
    assert.ok(sitemapUrls.includes(url), `Missing sitemap URL: ${url}`);
}

for (const url of new Set([...sitemapUrls, ...feed.items.map(item => item.url)])) {
    const pathname = new URL(url).pathname;
    const file = pathname.endsWith('/') ? `${pathname}index.html` : pathname;
    await access(path.join(output, file));
}
for (const item of feed.items) {
    const post = cheerio.load(await read(`${new URL(item.url).pathname}index.html`));
    assert.equal(post('.updoot[data-key="like"]').length, 1, `Missing Updoot: ${item.url}`);
}
assert.equal(html('.updoot').length, 0, 'Updoots belong on notes only');
assert.equal(html('footer a[aria-label="RSS feed"]').attr('href'), '/feed/feed.xml');
assert.equal((await read('_redirects')).trim(), '/* /404.html 404');
console.log(`Site output verified: English metadata, feeds and ${feed.items.length} post URLs.`);
