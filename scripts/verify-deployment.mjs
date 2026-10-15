import assert from 'node:assert/strict';
import { readFile, readdir, access } from 'node:fs/promises';
import path from 'node:path';

async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const result = await Promise.all(entries.map(entry => entry.isDirectory() ? walk(path.join(directory, entry.name)) : path.join(directory, entry.name)));
  return result.flat();
}
const files = await walk('dist');
const pages = files.filter(file => file.endsWith('.html') && !file.endsWith('stats.html'));
const sitemap = await readFile('dist/sitemap.xml', 'utf8');
const urls = Array.from(sitemap.matchAll(/<loc>(.*?)<\/loc>/g), match => match[1]);
assert.equal(new Set(urls).size, urls.length, 'Sitemap must not contain duplicate URLs');
assert(urls.every(url => !/admin-blog|login|404/.test(url)), 'Private pages must not appear in sitemap');
assert(urls.some(url => /\/blog\/[^/]+\/$/.test(url)), 'Published blogs missing from sitemap');
for (const url of urls) {
  const file = path.join('dist', new URL(url).pathname, 'index.html');
  const html = await readFile(file, 'utf8');
  assert(html.includes(`rel="canonical" href="${url}"`), `Incorrect canonical: ${url}`);
  assert(!html.includes('noindex'), `Public page marked noindex: ${url}`);
}
for (const file of pages) {
  const html = await readFile(file, 'utf8');
  assert.equal((html.match(/rel="canonical"/g) || []).length, 1, `Duplicate canonical: ${file}`);
  assert.equal((html.match(/<h1(?:\s|>)/g) || []).length, 1, `Expected one main heading: ${file}`);
  assert(!html.includes('bolt.new'), `Bolt preview remains: ${file}`);
  assert(!html.includes('High Street') && !html.includes('BS9 3BY'), `Old office address remains: ${file}`);
  const schema = JSON.parse(html.match(/<script id="seo-structured-data" type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  assert(schema['@graph'].some(item => item['@type'] === 'NGO' && item.identifier.value === '1219824'));
  if (file.includes(`${path.sep}blog${path.sep}`) && schema['@graph'].some(item => item['@type'] === 'BlogPosting')) {
    assert(html.includes('Back to Blog'), `Article content missing: ${file}`);
    assert(html.includes('property="og:type" content="article"'), `Article metadata missing: ${file}`);
  }
  for (const asset of html.matchAll(/(?:src|href)="(\/assets\/[^"?#]+)(?:[?#][^"]*)?"/g)) await access(path.join('dist', asset[1]));
}
for (const route of ['login/index.html','admin-blog/index.html','404.html']) assert((await readFile(`dist/${route}`, 'utf8')).includes('noindex,follow'));
const report = pages.find(file => file.includes('jpm-foundation-international-impact-report-february-october-2025'));
assert(report, 'Impact report page missing');
assert.equal(((await readFile(report, 'utf8')).match(/<table(?:\s|>)/g) || []).length, 4, 'Report should contain four rendered tables');
for (const file of ['robots.txt','.htaccess']) await access(`dist/${file}`);
console.log(`Verified ${pages.length} static pages, ${urls.length} sitemap URLs, structured data, all asset links, and four report tables.`);
