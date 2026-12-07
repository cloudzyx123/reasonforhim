import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { parse } from 'parse5';

const read = path => readFileSync(new URL('../dist/' + path, import.meta.url), 'utf8');
const attribute = (node, name) => node.attrs?.find(attr => attr.name === name)?.value;
function* descendants(node) {
  yield node;
  for (const child of node.childNodes ?? []) yield* descendants(child);
}
const content = node => [...descendants(node)].map(child => child.value ?? '').join('');
const ids = Array.from({ length: 15 }, (_, i) => String(i + 1));
const titles = {
  zh: ['书架', '证据不足', '伊萨卡', '我唯一知道', '他不在这里', '人生旅程', '你在哪里', '九十九只', '被接去', '刚刚开始', '钥匙', '为什么是无', '外面', '坐一会儿', '理论上'],
  en: ['shelf', 'Evidence', 'Ithaca', 'All I know', 'He is not here', 'Midway', 'Where are you', 'Ninety-nine', 'taken away', 'only just beginning', 'key', 'nothing rather', 'looking outside', 'sit here', 'In theory'],
};

for (const lang of ['zh', 'en']) {
  const path = lang === 'zh' ? '/404.html' : '/en/404/';
  const html = read(lang === 'zh' ? '404.html' : 'en/404/index.html');
  const nodes = [...descendants(parse(html))];
  const variants = nodes.filter(n => attribute(n, 'data-variant') !== undefined);

  test(lang + ' stable IDs, static fallback, actions and index controls', () => {
    assert.deepEqual(variants.map(n => attribute(n, 'data-variant')), ids);
    assert.deepEqual(variants.filter(n => attribute(n, 'hidden') === undefined), [variants[4]]);
    variants.forEach((variant, index) => {
      const children = [...descendants(variant)];
      assert.ok(content(children.find(n => n.tagName === 'h1')).includes(titles[lang][index]));
      const action = children.find(n => attribute(n, 'class')?.split(' ').includes('home-link'));
      assert.equal(attribute(action, 'href'), index === 14 ? '/' + lang + '/archive/' : '/' + lang + '/');
    });
    const sheep = [...descendants(variants[7])].filter(node => node.tagName === 'circle');
    const flock = sheep.filter(node => attribute(node, 'class')?.split(' ').includes('group-dot'));
    assert.equal(sheep.length, 100);
    assert.equal(flock.length, 99);
    assert.equal(new Set(sheep.map(dot => [attribute(dot, 'cx'), attribute(dot, 'cy')].join(','))).size, 100);
    assert.ok(nodes.some(n => attribute(n, 'name') === 'robots' && attribute(n, 'content') === 'noindex,follow'));
    assert.doesNotMatch(html, /迷失的是页面，不是你|The page is lost\. You are not|有一只羊走失了，牧人就去寻找|One sheep was lost, and the shepherd/);
    assert.doesNotMatch(read('sitemap-0.xml'), /\/404(?:\.html|\/)?</);
    if (lang === 'en') assert.equal(read('en/404.html'), html);
  });

  test(lang + ' preview selection and uniform random intervals on missing paths', () => {
    const script = nodes.find(n => n.tagName === 'script' && content(n).includes('article.dataset.variant'));
    function select(pathname, search, random) {
      const articles = ids.map(variant => ({ dataset: { variant } }));
      runInNewContext(content(script), {
        document: { querySelectorAll: () => articles },
        location: { pathname, search }, URLSearchParams,
        Math: { random: () => random, floor: Math.floor },
      });
      return articles.filter(a => !a.hidden).map(a => a.dataset.variant);
    }
    for (const id of ids) {
      assert.deepEqual(select(path, '?variant=' + id, 0), [id]);
      assert.deepEqual(select('/' + lang + '/missing', '?variant=5', (Number(id) - .5) / ids.length), [id]);
    }
    for (const invalid of ['', '0', '16', '-1', '1.5', 'text'])
      assert.deepEqual(select(path, '?variant=' + invalid, .9999), ['15']);
  });
}
