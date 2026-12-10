import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const page = slug => fs.readFileSync(`dist/zh/${slug}/index.html`, 'utf8');

test('series articles list every published entry in order with previous and next links', () => {
  const html = page('zi-li-xuan-min-chapter-2');
  const list = html.match(/<section class="series-list"[\s\S]*?<\/section>/)?.[0] ?? '';
  const titles = [...list.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)].map(m => m[1].replace(/<[^>]+>/g, ''));
  assert.equal(titles.length, 3);
  assert.match(titles[0], /第一章/);
  assert.match(titles[1], /第二章.*（本篇）/);
  assert.match(titles[2], /第三章/);
  assert.match(html, /href="\/zh\/chapter-1-your-kingdom-come\/"[^>]*><small[^>]*>← 上一篇/);
  assert.match(html, /href="\/zh\/chapter-3-price-of-the-masses\/"[^>]*><small[^>]*>下一篇 →/);
});

test('a series with one published article shows no series block', () => {
  assert.doesNotMatch(page('did-jesus-betray-the-god-of-israel'), /class="series-list"/);
});

test('a heading identical to the title is not shown twice', () => {
  assert.match(page('christmas-true-meaning-incarnation-thoughts-through-the-ages'), /has-duplicate-title/);
});

test('attributed author is appended to the SEO title but not the page heading', () => {
  const html = page('augustine-confessions-astrology-confusion-three-modern-versions');
  assert.match(html, /<title>奥古斯丁《忏悔录》之随想｜占星术之惑，及其三种现代版本（彼得·克里夫特） · /);
  assert.doesNotMatch(html.match(/<h1[^>]*>[\s\S]*?<\/h1>/)[0], /克里夫特/);
  assert.doesNotMatch(page('larry-sanger-christian-testimony').match(/<title>.*<\/title>/)[0], /（拉里·桑格）/);
});
