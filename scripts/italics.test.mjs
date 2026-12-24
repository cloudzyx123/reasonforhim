import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const built = slug => fs.readFileSync(`dist/zh/${slug}/index.html`, 'utf8');

test('latin italics and whole-paragraph italics are marked, inline emphasis is not', () => {
  assert.match(built('george-macdonald-baby-poem'), /<em class="latin-em">At the Back of the North Wind<\/em>/);
  assert.match(built('if-i-were-paralyzed-a-poems-gospel-reflection'), /<p class="italic-line"><em>/);
  assert.match(built('how-can-you-say-only-one-true-faith'), /<em>个人的<\/em>/);
});
