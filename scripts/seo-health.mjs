import { appendFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { lookup } from 'node:dns/promises';
import { connect } from 'node:tls';
import { setTimeout as pause } from 'node:timers/promises';
import { aiRobotsPolicy, articles, flatSitemap, indexBlocked, inspectHtml, locations, observation, origin, robotsAllows, sitemapIndex, xml } from './seo-inspect.mjs';

const full = process.argv.includes('--audit');
const profiles = {
  browser: 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36',
  Baiduspider: 'Mozilla/5.0 (compatible; Baiduspider/2.0; +http://www.baidu.com/search/spider.html)',
  Googlebot: 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
  Bingbot: 'Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)',
};
const published = articles().filter(article => !article.draft);
const chinese = published.filter(article => article.lang === 'zh');
const catalogue = new Set(published.map(article => article.url));
const representative = chinese.toSorted((a, b) => new Date(b.pubDate) - new Date(a.pubDate))[0];
const rootHosts = new Set(['reasonforhim.com', 'www.reasonforhim.com']);
const output = [];
const problems = new Set();
const counts = new Map();
const inventory = new Map();
const stopped = new Map();
let rateLimited = false;
let aiPolicy;

async function get(url, profile) {
  const chain = [];
  let next = url;
  for (let hop = 0; hop < 6; hop++) {
    const target = new URL(next);
    if (!rootHosts.has(target.hostname) || !['https:', 'http:'].includes(target.protocol) ||
        target.port || target.username || target.password) throw Error('Unexpected redirect target');
    await pause(600);
    const res = await fetch(next, { headers: { 'user-agent': profiles[profile] }, redirect: 'manual',
      signal: AbortSignal.timeout(12000) });
    chain.push(res.status + ' ' + next);
    if ([301, 302, 303, 307, 308].includes(res.status)) {
      await res.body?.cancel();
      const location = res.headers.get('location');
      if (!location) throw Error('Redirect without Location');
      next = new URL(location, next).href;
      continue;
    }
    const body = await res.text();
    return { status: res.status, url: next, chain, body, type: res.headers.get('content-type') ?? '',
      robots: res.headers.get('x-robots-tag') ?? '', ray: res.headers.get('cf-ray') ?? '',
      challenge: res.headers.get('cf-mitigated') === 'challenge' || /<title>\s*Just a moment|\/cdn-cgi\/challenge-platform\/.*challenge-form/is.test(body) };
  }
  throw Error('Redirect limit exceeded: ' + chain.join(' -> '));
}

async function probe(url, profile, validate) {
  const target = new URL(url);
  // Sample HTML and discovery files independently when the edge challenges one class.
  const kind = target.pathname === '/' ? 'redirect' :
    /\.(xml|txt)$/.test(target.pathname) ? 'discovery' : 'page';
  const scope = [profile, target.host, kind].join('/');
  if (rateLimited || (stopped.get(scope) ?? 0) >= 2) {
    output.push({ url, profile, result: 'unmeasured: repeated challenge or rate limit' });
    return;
  }
  let last = '', detail;
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const r = await get(url, profile);
      detail = { chain: r.chain, type: r.type, robots: r.robots, ray: r.ray };
      if (r.status === 429) { rateLimited = true; throw Error('HTTP 429'); }
      if (r.challenge) { stopped.set(scope, (stopped.get(scope) ?? 0) + 1); throw Error('Cloudflare challenge'); }
      const observed = validate(r);
      output.push({ url, profile, ...detail, result: 'ok', attempt, ...observed });
      return observed;
    } catch (error) {
      last = error.cause?.code ?? error.message;
      if (full || rateLimited || last === 'Cloudflare challenge' || attempt === 2) break;
      await pause(5000);
    }
  }
  output.push({ url, profile, ...detail, result: last });
  problems.add(profile + ' ' + new URL(url).pathname + ' ' + last);
}

function expect(ok, message) { if (!ok) throw Error(message); }
function response(r, url, type) {
  expect(r.status === 200, 'HTTP ' + r.status);
  expect(r.url === url, 'Unexpected final URL ' + r.url);
  expect(type.test(r.type), 'Unexpected MIME ' + r.type);
}
function html(r, canonical, article, indexable = true) {
  expect(r.status === 200, 'HTTP ' + r.status);
  expect(/text\/html/i.test(r.type), 'Unexpected MIME ' + r.type);
  const page = inspectHtml(r.body);
  expect(!page.missing && page.h1.length > 0 && page.titles[0] && page.descriptions[0], 'Missing page or metadata');
  expect(page.canonical.length === 1 && page.canonical[0] === canonical, 'Canonical mismatch');
  const blocked = indexBlocked(r.robots) || page.robots.some(indexBlocked);
  expect(indexable !== blocked, indexable ? 'Unexpected noindex' : 'Missing noindex');
  if (article) expect(page.body.length > 0, 'Missing static article body');
  return { canonical, title: page.titles[0], characters: page.body.length };
}

async function diagnostics(host) {
  const addresses = await lookup(host, { all: true });
  const tls = await new Promise((resolve, reject) => {
    const socket = connect({ host, port: 443, servername: host, timeout: 10000 }, () => {
      const cert = socket.getPeerCertificate();
      resolve({ protocol: socket.getProtocol(), validTo: cert.valid_to, issuer: cert.issuer?.O });
      socket.end();
    });
    socket.on('timeout', () => socket.destroy(Error('TLS timeout')));
    socket.on('error', reject);
  });
  return { addresses, tls };
}

if (full) for (const host of rootHosts) {
  try { console.log('DNS/TLS', host, JSON.stringify(await diagnostics(host))); }
  catch (error) { console.log('DNS/TLS', host, error.code ?? error.message); }
}

for (const profile of full ? Object.keys(profiles) : ['browser', 'Baiduspider']) {
  const robotsUrl = origin + '/robots.txt';
  await probe(robotsUrl, profile, r => {
    response(r, robotsUrl, /text\/plain/i);
    expect(/^User-agent:/im.test(r.body), 'Invalid robots.txt');
    if (profile === 'browser') {
      const paths = ['/zh/', '/en/', '/zh/archive/', '/en/archive/', '/subscribe/',
        ...[...catalogue].map(url => new URL(url).pathname)];
      aiPolicy = aiRobotsPolicy(r.body, paths);
      for (const { purpose, agent, denied } of aiPolicy) {
        if (purpose === 'search' && denied.length) problems.add(agent + ' Robots disallows ' + denied[0]);
      }
    }
    expect(r.body.includes('Sitemap: ' + sitemapIndex), 'Missing sitemap index declaration');
    if (process.env.SEO_STATE_PATH) expect(r.body.includes('Sitemap: ' + flatSitemap), 'Missing direct sitemap declaration');
    for (const url of [sitemapIndex, flatSitemap, origin + '/zh/', ...catalogue])
      expect(robotsAllows(r.body, profile, new URL(url).pathname), 'Robots disallows ' + new URL(url).pathname);
    return { directDeclaration: r.body.includes('Sitemap: ' + flatSitemap), bytes: Buffer.byteLength(r.body) };
  });
  const maps = await probe(sitemapIndex, profile, r => {
    response(r, sitemapIndex, /xml/i);
    return { children: locations(r.body, true).map(entry => entry.loc) };
  });
  const urls = [];
  let complete = Boolean(maps);
  for (const child of maps?.children ?? [flatSitemap]) {
    const result = await probe(child, profile, r => {
      response(r, child, /xml/i);
      const list = locations(r.body).map(entry => entry.loc);
      expect(list.length <= 50000 && Buffer.byteLength(r.body) < 10000000, 'Baidu file limit exceeded');
      return { locations: list };
    });
    if (result) urls.push(...result.locations);
    else complete = false;
  }
  if (complete && urls.length) {
    const unique = new Set(urls);
    counts.set(profile, urls.filter(url => catalogue.has(url) && url.startsWith(origin + '/zh/')).length);
    if (unique.size !== urls.length || published.some(entry => !unique.has(entry.url)))
      problems.add(profile + ' sitemap duplicate or missing published URL (check deployment lag)');
    if (urls.some(url => /^\/(zh|en)\/[^/]+\/$/.test(new URL(url).pathname) &&
        !url.endsWith('/archive/') && !catalogue.has(url)))
      problems.add(profile + ' unexpected article in sitemap (check deployment lag)');
  }
  const checks = new Map();
  const addPage = (url, canonical = url, article = false, indexable = true) =>
    checks.set(url, r => {
      response(r, url, /text\/html/i);
      const result = html(r, canonical, article, indexable);
      const key = JSON.stringify(result);
      if (inventory.has(url)) expect(key === inventory.get(url), 'HTML content differs across UAs');
      else inventory.set(url, key);
      return result;
    });
  addPage(origin + '/zh/');
  if (representative) addPage(representative.url, representative.url, true);
  addPage(origin + '/en/');
  addPage(origin + '/zh/archive/');
  if (full) {
    for (const url of urls) addPage(url, url, catalogue.has(url));
    for (const article of chinese) addPage(article.url, article.url, true);
    for (const section of ['faith', 'scripture', 'literature', 'life'])
      addPage(origin + '/zh/archive/?section=' + section, origin + '/zh/archive/');
    for (const path of ['/subscribe/confirmed/', '/subscribe/check-email/']) addPage(origin + path, origin + path, false, false);
    for (const host of rootHosts) for (const protocol of ['http:', 'https:']) {
      const url = protocol + '//' + host + '/';
      checks.set(url, r => {
        response(r, origin + '/zh/', /text\/html/i);
        return html(r, origin + '/zh/', false);
      });
    }
    for (const lang of ['en', 'zh']) {
      const url = origin + '/' + lang + '/rss.xml';
      checks.set(url, r => { response(r, url, /xml/i); expect(xml(r.body).rss?.channel?.title, 'Invalid RSS'); });
    }
    checks.set(origin + '/zh/seo-health-nonexistent-resource/', r => expect(r.status === 404, 'Expected 404, got ' + r.status));
  }
  for (const [url, validate] of checks) await probe(url, profile, validate);
}

const statePath = process.env.SEO_STATE_PATH;
const previous = statePath && existsSync(statePath) ? JSON.parse(readFileSync(statePath, 'utf8')) : {};
const count = counts.get('browser') ?? counts.get('Baiduspider');
const { status, alert, state } = observation(previous, problems, count);
if (statePath) writeFileSync(statePath, JSON.stringify(state));
const summary = [
  '## Production SEO · ' + status,
  'GET results from this runner. User-agent simulation cannot authenticate a crawler.',
  'Chinese articles found in the sitemap: ' + (count ?? 'unmeasured') +
    ' / ' + chinese.length + ' expected. Previous measured count: ' + (previous.count ?? 'unavailable') + '.',
  'Cloudflare private logs, mainland-China vantage point and Baidu index data: unconfigured.',
  'Requests checked: ' + output.filter(row => !row.result.startsWith('unmeasured:')).length +
    '. Skipped after challenge/rate limit: ' + output.filter(row => row.result.startsWith('unmeasured:')).length + '.',
  '### GEO · robots policy on public pages (browser response)',
  aiPolicy?.map(({ purpose, agent, denied, total }) =>
    '- ' + agent + ' (' + purpose + '): ' + (total - denied.length) + '/' + total + ' paths allowed' +
    (denied.length ? ', first disallowed: ' + denied[0] : '')).join('\n') ?? 'unavailable',
  'Verified AI traffic, referrals, measured citations and brand mentions: unavailable in this probe. ' +
    '[Monthly sample and definitions](https://github.com/cloudzyx123/reasonforhim/blob/main/docs/geo-benchmark.md).',
  ...[...problems].map(message => '- ' + message),
].join('\n\n');
for (const row of output) console.log(JSON.stringify(row));
console.log(summary);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary + '\n');
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, 'alert=' + Boolean(alert) + '\n');
