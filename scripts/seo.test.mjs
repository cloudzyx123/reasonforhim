import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { aiRobotsPolicy, articles, origin, flatSitemap, sitemapIndex, locations, inspectHtml, observation, probeSummary, robotsAllows, indexBlocked } from './seo-inspect.mjs';

const read = url => readFileSync('dist' + new URL(url).pathname + (url.endsWith('/') ? 'index.html' : ''), 'utf8');
const all = articles();
const published = all.filter(entry => !entry.draft);
const subscriptionAlternates = { '/subscribe/': '/en/subscribe/', '/en/subscribe/': '/subscribe/' };
const important = ['/zh/', '/en/', '/zh/archive/', '/en/archive/', '/zh/lost-and-found/', '/en/lost-and-found/', ...Object.keys(subscriptionAlternates)].map(path => origin + path);
const children = locations(read(sitemapIndex), true);
const rows = children.flatMap(({ loc }) => locations(read(loc)));
const urls = rows.map(row => row.loc);
const robots = read(origin + '/robots.txt');

test('AI search policy covers public URLs independently of user fetch and training preferences', () => {
  const paths = urls.map(url => new URL(url).pathname);
  for (const { purpose, agent, denied } of aiRobotsPolicy(robots, paths)) {
    if (purpose === 'search') assert.deepEqual(denied, [], agent);
  }
  const sample = 'User-agent: *\nAllow: /\nUser-agent: GPTBot\nDisallow: /\nUser-agent: Claude-SearchBot\nDisallow: /zh/';
  const result = aiRobotsPolicy(sample, ['/zh/', '/en/']);
  const denied = agent => result.find(row => row.agent === agent).denied;
  assert.deepEqual(denied('GPTBot'), ['/zh/', '/en/']);
  assert.deepEqual(denied('Claude-SearchBot'), ['/zh/']);
  assert.deepEqual(denied('ChatGPT-User'), []);
});

test('alert on a repeated fault, a new critical fault and one recovery', () => {
  const faults = ['browser /zh/ Cloudflare challenge'];
  const first = observation({}, faults, 30);
  assert.equal(first.alert, false);
  const repeated = observation(first.state, faults);
  assert.equal(repeated.alert, true);
  assert.equal(observation(repeated.state, faults).alert, false);
  assert.equal(observation(repeated.state, [...faults, 'Baiduspider /zh/ Unexpected noindex']).alert, true);
  const recovery = observation(repeated.state, [], 31);
  assert.equal(recovery.status, 'Recovered');
  assert.equal(observation(recovery.state, []).status, 'Healthy');
  assert.equal(repeated.state.count, 30);
});

test('production summary shows challenge Ray IDs, skipped paths and measured failures', () => {
  const rows = [
    { url: sitemapIndex, profile: 'browser', result: 'Cloudflare challenge', ray: 'a6482bb469e7c48c-IAD' },
    { url: origin + '/zh/', profile: 'Baiduspider', result: 'Cloudflare challenge', ray: '' },
    { url: flatSitemap, profile: 'browser', result: 'unmeasured: after repeated Cloudflare challenges' },
    { url: origin + '/zh/archive/', profile: 'browser', result: 'Unexpected noindex' },
    { url: origin + '/en/', profile: 'browser', result: 'unmeasured: after HTTP 429' },
  ];
  const problems = new Set([
    'browser /sitemap-index.xml Cloudflare challenge',
    'Baiduspider /zh/ Cloudflare challenge',
    'browser /zh/archive/ Unexpected noindex',
  ]);
  assert.deepEqual(probeSummary(rows, problems), [
    'Requests checked: 3. Cloudflare challenges: 2. Skipped: 2.',
    '### Cloudflare challenges · content unmeasured',
    'Cloudflare returned a challenge page. Look up the Ray ID in Cloudflare Security Events to identify the rule.',
    '- browser `reasonforhim.com/sitemap-index.xml` · Ray ID `a6482bb469e7c48c-IAD`\n' +
      '- Baiduspider `reasonforhim.com/zh/` · Ray ID unavailable',
    '### Requests skipped · content unmeasured',
    '- browser `reasonforhim.com/sitemap-0.xml` · after repeated Cloudflare challenges\n' +
      '- browser `reasonforhim.com/en/` · after HTTP 429',
    '### Other check failures',
    '- browser /zh/archive/ Unexpected noindex',
  ]);
});

test('flat sitemaps inventory public canonical pages and Baidu can discover the direct file', () => {
  assert.ok(children.some(entry => entry.loc === flatSitemap));
  for (const url of [sitemapIndex, flatSitemap]) assert.ok(robots.split(/\r?\n/).includes('Sitemap: ' + url), url);
  assert.deepEqual([...urls].sort(), [...important, ...published.map(entry => entry.url)].sort());
  for (const row of rows) {
    const entry = published.find(article => article.url === row.loc);
    if (row.lastmod && entry) assert.equal(new Date(row.lastmod).toISOString().slice(0, 10),
      new Date(entry.updatedDate || entry.pubDate).toISOString().slice(0, 10), row.loc);
  }
  for (const entry of all.filter(entry => entry.draft))
    assert.equal(existsSync('dist' + new URL(entry.url).pathname + 'index.html'), false, entry.url);
});

test('indexable pages render unique metadata, real article bodies and the declared translations', () => {
  const seen = { titles: new Set(), descriptions: new Set() };
  const pages = new Map(urls.map(url => [url, inspectHtml(read(url))]));
  for (const [url, page] of pages) {
    const entry = published.find(article => article.url === url);
    const path = new URL(url).pathname;
    assert.deepEqual(page.canonical, [url], url);
    assert.equal(page.lang, path.startsWith('/en/') ? 'en' : 'zh-Hans', url);
    assert.ok(!page.missing && !page.robots.some(indexBlocked), url);
    for (const agent of ['baiduspider', 'googlebot', 'bingbot']) assert.ok(robotsAllows(robots, agent, path), url);
    for (const key of ['titles', 'descriptions', 'h1']) {
      assert.equal(page[key].length, 1, url + ' ' + key);
      assert.ok(page[key][0], url + ' empty ' + key);
      if (seen[key]) {
        assert.ok(!seen[key].has(page[key][0]), url + ' duplicate ' + key);
        seen[key].add(page[key][0]);
      }
    }
    let paired;
    if (entry) {
      assert.ok(page.body.length > 0, url + ' article body');
      assert.equal(page.h1[0], entry.title, url);
      const schema = page.schemas.find(item => item['@type'] === 'BlogPosting');
      assert.ok(schema, url);
      assert.deepEqual([schema.url, schema.inLanguage, schema.headline, schema.description],
        [url, page.lang, entry.title, entry.description], url);
      assert.equal(schema.datePublished, new Date(entry.pubDate).toISOString(), url);
      assert.equal(schema.dateModified, new Date(entry.updatedDate || entry.pubDate).toISOString(), url);
      const credit = entry.attribution;
      for (const role of ['author', 'translator']) {
        const name = credit?.[role]?.trim();
        assert.deepEqual(schema[role], name ? { '@type': 'Person', name } : undefined, url + ' ' + role);
        if (name) assert.ok(page.articleHeader.includes(name), url + ' visible ' + role);
      }
      assert.equal(schema.publisher?.['@type'], 'Organization', url);
      assert.equal(schema.isBasedOn, credit?.sourceUrl || undefined, url);
      if (schema.isBasedOn) assert.ok(page.links.includes(schema.isBasedOn), url + ' source');
      const translations = published.filter(item => item.lang !== entry.lang && entry.translationId && item.translationId === entry.translationId);
      assert.ok(translations.length <= 1, url);
      paired = translations[0]?.url;
    } else if (/^\/(en|zh)\/(archive\/|lost-and-found\/)?$/.test(path)) {
      paired = origin + path.replace(/^\/(en|zh)\//, path.startsWith('/en/') ? '/zh/' : '/en/');
    } else if (subscriptionAlternates[path]) {
      paired = origin + subscriptionAlternates[path];
    }
    const en = page.lang === 'en' ? url : paired;
    const zh = page.lang === 'zh-Hans' ? url : paired;
    const expected = paired ? [['en', en], ['zh-Hans', zh], ['x-default', en]] : [];
    assert.deepEqual(page.alternates.sort(), expected.sort(), url);
  }
  for (const lang of ['zh', 'en']) {
    const home = origin + '/' + lang + '/', archive = home + 'archive/';
    const links = url => new Set(pages.get(url).links.map(href => new URL(href, url).href.split(/[?#]/)[0]));
    assert.ok(links(home).has(archive));
    const fromArchive = links(archive);
    for (const entry of published.filter(item => item.lang === lang)) assert.ok(fromArchive.has(entry.url), entry.url);
  }
});

test('subscription results and error templates are excluded from indexing', () => {
  for (const path of [
    '/subscribe/check-email/', '/subscribe/confirmed/',
    '/en/subscribe/check-email/', '/en/subscribe/confirmed/',
    '/404.html', '/en/404/',
  ])
    assert.ok(inspectHtml(read(origin + path)).robots.some(indexBlocked), path);
});
