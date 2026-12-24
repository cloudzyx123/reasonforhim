import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const built = slug => fs.readFileSync(`dist/zh/${slug}/index.html`, 'utf8');

test('a single line between a poem title and its first stanza is marked as subtitle', () => {
  for (const [slug, line] of [
    ['lewis-two-poems-on-the-sky', '——致为数未免太多的科幻作家'],
    ['lewis-prelude-to-space', '——一首新婚颂'],
    ['if-i-were-paralyzed-a-poems-gospel-reflection', '王怡（2018年）'],
  ]) assert.match(built(slug), new RegExp(`<p class="poem-subtitle">${line}</p>`), slug);
});

test('prose after a heading is not marked as subtitle', () => {
  assert.equal(built('lewis-two-poems-on-the-sky').match(/class="poem-subtitle"/g).length, 1);
});
