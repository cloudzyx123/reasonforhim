import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { EDITOR_NOTE_LABEL } from '../src/lib/editor-note.mjs';

test('recognizes editor-note labels and leaves ordinary bold openings alone', () => {
  for (const label of ['编者按', '译者按', '译文说明', 'Editor’s note.', "Editor's note:", 'Translator’s note']) assert.match(label, EDITOR_NOTE_LABEL, label);
  for (const label of ['拉里·桑格（Larry Sanger）', '顽固不化', 'Note', '按照']) assert.doesNotMatch(label, EDITOR_NOTE_LABEL, label);
});

test('built articles mark editor notes but not author bios', () => {
  const zh = fs.readFileSync('dist/zh/the-ultimate-fallacy/index.html', 'utf8');
  assert.match(zh, /<p class="editor-note"><strong>编者按<\/strong>/);
  const en = fs.readFileSync('dist/en/the-ultimate-fallacy/index.html', 'utf8');
  assert.match(en, /<p class="editor-note"><strong>Editor’s note\.<\/strong>/);
  const larry = fs.readFileSync('dist/zh/larry-sanger-christian-testimony/index.html', 'utf8');
  assert.equal((larry.match(/class="editor-note"/g) ?? []).length, 2);
});

test('footnotes that open with an editor label stay plain notes', () => {
  const en = fs.readFileSync('dist/en/the-ultimate-fallacy/index.html', 'utf8');
  assert.equal((en.match(/class="editor-note"/g) ?? []).length, 1);
});
