import { readdirSync, readFileSync } from 'node:fs';
import { parse } from 'parse5';
import { XMLParser, XMLValidator } from 'fast-xml-parser';
import { validateArticle } from './check-pages-cms.mjs';
import { canonicalUrl } from '../src/lib/share.mjs';

export const origin = 'https://reasonforhim.com';
export const sitemapIndex = origin + '/sitemap-index.xml';
export const flatSitemap = origin + '/sitemap-0.xml';
export const indexBlocked = value => /\b(noindex|none)\b/i.test(value ?? '');

// Product tokens are evaluated against the served file, independently of HTTP identity.
export const aiAgents = {
  search: ['OAI-SearchBot', 'Claude-SearchBot', 'PerplexityBot'],
  user: ['ChatGPT-User', 'Claude-User', 'Perplexity-User'],
  trainingOrOther: ['GPTBot', 'ClaudeBot', 'Google-Extended'],
};

export function aiRobotsPolicy(text, paths) {
  return Object.entries(aiAgents).flatMap(([purpose, agents]) => agents.map(agent => {
    const denied = paths.filter(path => !robotsAllows(text, agent, path));
    return { purpose, agent, denied, total: paths.length };
  }));
}

export function observation(previous, problems, count) {
  const active = [...problems].sort();
  const confirmed = active.filter(issue => previous.active?.includes(issue) ||
    /Unexpected noindex|Canonical mismatch|Robots disallows/.test(issue));
  const alert = confirmed.some(issue => !previous.confirmed?.includes(issue));
  const status = active.length
    ? (confirmed.length ? 'Confirmed probe failure' : 'First failed observation; confirmation pending')
    : (previous.incident ? 'Recovered' : 'Healthy');
  const incident = active.length > 0 && (confirmed.length > 0 || Boolean(previous.incident));
  return { status, alert, state: { active, confirmed, incident, count: count ?? previous.count } };
}

export const cloudflareChallenge = 'Cloudflare challenge';

export function probeSummary(rows, problems) {
  const challenged = rows.filter(row => row.result === cloudflareChallenge);
  const skipped = rows.filter(row => row.result.startsWith('unmeasured:'));
  const otherFailures = [...problems].filter(problem => !problem.endsWith(' ' + cloudflareChallenge));
  const describe = ({ url, profile }) => {
    const { host, pathname, search } = new URL(url);
    return `- ${profile} \`${host}${pathname}${search}\``;
  };
  const summary = [`Requests checked: ${rows.length - skipped.length}. Cloudflare challenges: ${challenged.length}. Skipped: ${skipped.length}.`];
  if (challenged.length) {
    summary.push('### Cloudflare challenges · content unmeasured',
      'Cloudflare returned a challenge page. Look up the Ray ID in Cloudflare Security Events to identify the rule.',
      challenged.map(row => `${describe(row)} · Ray ID ${/^[\da-f]+(?:-[A-Z]+)?$/i.test(row.ray) ? `\`${row.ray}\`` : 'unavailable'}`).join('\n'));
  }
  if (skipped.length) {
    summary.push('### Requests skipped · content unmeasured',
      skipped.map(row => `${describe(row)} · ${row.result.slice('unmeasured: '.length)}`).join('\n'));
  }
  if (otherFailures.length) {
    summary.push('### Other check failures', otherFailures.map(problem => '- ' + problem).join('\n'));
  }
  return summary;
}

export function articles() {
  const entries = [];
  for (const lang of ['zh', 'en']) {
    const dir = 'src/content/' + lang;
    for (const file of readdirSync(dir).filter(name => name.endsWith('.md'))) {
      const { data } = validateArticle(file, readFileSync(dir + '/' + file, 'utf8'));
      entries.push({ ...data, lang, url: canonicalUrl(origin, '/' + lang + '/' + data.urlName + '/') });
    }
  }
  return entries;
}

export function xml(text) {
  if (/<!DOCTYPE/i.test(text) || XMLValidator.validate(text) !== true) throw Error('Invalid XML');
  return new XMLParser({
    ignoreAttributes: false, parseTagValue: false,
    isArray: name => ['url', 'sitemap'].includes(name),
  }).parse(text);
}

export function locations(text, index = false) {
  const root = xml(text)[index ? 'sitemapindex' : 'urlset'];
  const entries = root?.[index ? 'sitemap' : 'url'];
  if (root?.['@_xmlns'] !== 'http://www.sitemaps.org/schemas/sitemap/0.9' || !entries?.length)
    throw Error('Missing sitemap entries or namespace');
  return entries.map(entry => {
    const url = new URL(entry.loc);
    if (url.origin !== origin || url.href !== entry.loc || url.search || url.hash || url.username || url.password)
      throw Error('Unexpected sitemap URL: ' + entry.loc);
    return entry;
  });
}

function textOf(node) {
  if (node.nodeName === '#text') return node.value;
  return (node.childNodes ?? []).map(textOf).join('');
}

export function inspectHtml(html) {
  const page = { titles: [], descriptions: [], canonical: [], robots: [], h1: [], alternates: [],
    links: [], schemas: [], articleHeader: '', lang: '', body: '', missing: false };
  function visit(node) {
    const tag = node.tagName;
    const a = Object.fromEntries((node.attrs ?? []).map(attr => [attr.name, attr.value]));
    if (tag === 'html') page.lang = a.lang;
    if (tag === 'title' && node.parentNode?.tagName === 'head') page.titles.push(textOf(node).trim());
    if (tag === 'meta' && a.name === 'description') page.descriptions.push(a.content?.trim());
    if (tag === 'meta' && /^(robots|baiduspider|googlebot|bingbot)$/i.test(a.name)) page.robots.push(a.content);
    if (tag === 'link' && a.rel === 'canonical') page.canonical.push(a.href);
    if (tag === 'link' && a.hreflang) page.alternates.push([a.hreflang, a.href]);
    if (tag === 'a' && a.href) page.links.push(a.href);
    if (tag === 'h1') page.h1.push(textOf(node).trim());
    if (tag === 'script' && a.type === 'application/ld+json') page.schemas.push(JSON.parse(textOf(node)));
    if (tag === 'header' && a.class?.split(/\s+/).includes('article-header')) page.articleHeader = textOf(node);
    if (tag === 'article' && a.class?.split(/\s+/).includes('prose')) page.body = textOf(node).trim();
    if (a.id === 'missing-page') page.missing = true;
    for (const child of node.childNodes ?? []) visit(child);
  }
  visit(parse(html));
  return page;
}

// Compare the applicable groups together. Longest path wins, with Allow winning ties.
export function robotsAllows(text, agent, path) {
  const groups = [];
  let group;
  for (const line of text.split(/\r?\n/)) {
    const pair = line.split('#')[0].match(/^\s*([\w-]+)\s*:\s*(.*?)\s*$/);
    if (!pair) continue;
    const [, key, value] = pair;
    if (key.toLowerCase() === 'user-agent') {
      if (!group || group.started) { group = { agents: [], rules: [], started: false }; groups.push(group); }
      group.agents.push(value.toLowerCase());
    } else if (group && /^(allow|disallow)$/i.test(key)) {
      group.started = true;
      if (value) group.rules.push({ allow: /^allow$/i.test(key), value });
    }
  }
  const specific = groups.filter(g => g.agents.includes(agent.toLowerCase()));
  const rules = (specific.length ? specific : groups.filter(g => g.agents.includes('*'))).flatMap(g => g.rules);
  let best = -1, allowed = true;
  for (const { value, allow } of rules) {
    const pattern = value.replace(/\$$/, '').split('*').map(piece => piece.replace(/[.*+?^$(){}|[\]\\]/g, '\\$&')).join('.*');
    const length = value.replace(/[*$]/g, '').length;
    if (new RegExp('^' + pattern + (value.endsWith('$') ? '$' : '')).test(path) &&
        (length > best || (length === best && allow))) { best = length; allowed = allow; }
  }
  return allowed;
}
