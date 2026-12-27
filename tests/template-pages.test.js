// Regression cover for issue #31: /privacy/ and the 404 and 410 pages come from Workbench's template-page kit
// (`site.mjs build --output pages`, workbench#3224), which leaves the home page alone. CI cannot run the kit, so
// these checks hold what the committed output must keep: every page product.json lists is served, the kit's
// pages carry its fixed text, the privacy page states product.json's contact, and the sitemap lists every
// indexable page and no other.

import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const product = JSON.parse(read('../product.json'));
const served = (path) => `../site${path.endsWith('/') ? `${path}index.html` : path}`;

test('every path product.json lists is a file the site serves', () => {
  for (const path of product.paths) assert.ok(existsSync(new URL(served(path), import.meta.url)), path);
  assert.ok(existsSync(new URL('../site/410.html', import.meta.url)), 'the kit writes 410 beside 404');
});

test('the 404 and 410 pages are the kit pages, kept out of search', () => {
  for (const [file, title] of [['404.html', 'Page not found'], ['410.html', 'This page was removed']]) {
    const page = read(`../site/${file}`);
    assert.match(page, new RegExp(`<title>${title} \\| Lights</title>`));
    assert.match(page, /<meta name="robots" content="noindex">/);
    assert.match(page, /<a class="button primary" href="\/">Go to the home page<\/a>/);
  }
});

test('the privacy page names the contact address product.json records', () => {
  const page = read('../site/privacy/index.html');
  assert.match(page, /<title>Privacy policy \| Lights<\/title>/);
  assert.ok(page.includes(`href="mailto:${product.privacy.contact}"`));
  assert.match(page, /<link rel="canonical" href="https:\/\/lights\.martonpaulo\.com\/privacy\/">/);
});

test('the sitemap lists the home and privacy pages, and no page marked noindex', () => {
  const locs = [...read('../site/sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  assert.deepEqual(locs, ['https://lights.martonpaulo.com/', 'https://lights.martonpaulo.com/privacy/']);
});
