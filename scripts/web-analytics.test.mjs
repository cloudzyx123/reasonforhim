import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';

const dist = new URL('../dist/', import.meta.url);
const readBuild = (path) => readFileSync(new URL(path, dist), 'utf8');

test('static output leaves analytics injection to the production edge', () => {
  const pages = readdirSync(dist, { recursive: true }).filter(path => path.endsWith('.html'));
  assert.ok(pages.length > 0);
  for (const page of pages) assert.doesNotMatch(readBuild(page), /cloudflareinsights\.com|\/cdn-cgi\/rum|data-cf-beacon/i, page);
});

test('analytics preferences stay out of search indexes and the sitemap', () => {
  assert.match(readBuild('zh/analytics-preferences/index.html'), /<meta name="robots" content="noindex,follow">/);
  assert.doesNotMatch(readBuild('sitemap-0.xml'), /\/analytics-preferences\//);
});
