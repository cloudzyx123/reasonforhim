import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { findSplitBlockquotes, joinSplitBlockquotes } from '../src/lib/blockquotes.mjs';

const sample = '正文\n\n> 引文\n\n> ——出处\n\n> 甲\n\n<!-- 分开引用 -->\n\n> 乙\n\n```\n> 代码\n\n> 代码\n```\n';

test('finds quotes split only by blank lines, skipping explicit separators and code', () => {
  assert.deepEqual(findSplitBlockquotes(sample), [5, 7]);
  assert.match(joinSplitBlockquotes(sample), /> 引文\n>\n> ——出处/);
});

test('built article keeps a quotation and its source in one blockquote', () => {
  const html = fs.readFileSync('dist/zh/augustine-confessions-astrology-confusion-three-modern-versions/index.html', 'utf8');
  const quote = html.match(/<blockquote>([\s\S]*?)<\/blockquote>/)?.[1] ?? '';
  assert.match(quote, /占星家们教导说/);
  assert.match(quote, /<p class="quote-source">——奥古斯丁/);
});

test('no published article source still has split blockquotes', () => {
  for (const lang of ['zh', 'en']) for (const file of fs.readdirSync(`src/content/${lang}`)) {
    assert.deepEqual(findSplitBlockquotes(fs.readFileSync(`src/content/${lang}/${file}`, 'utf8')), [], file);
  }
});

test('English quote sources set with a closed em dash are marked', () => {
  const en = fs.readFileSync('dist/en/half-firewood-half-god/index.html', 'utf8');
  assert.match(en, /<p class="quote-source">—Psalm 51:5<\/p>/);
});
