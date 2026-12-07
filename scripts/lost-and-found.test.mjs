import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { parse } from 'parse5';

const read = path => readFileSync(new URL('../dist/' + path, import.meta.url), 'utf8');
const attribute = (node, name) => node.attrs?.find(attr => attr.name === name)?.value;
function* descendants(node) {
  yield node;
  for (const child of node.childNodes ?? []) yield* descendants(child);
}
const content = node => [...descendants(node)].map(child => child.value ?? '').join('');
const has = name => node => attribute(node, 'class')?.split(' ').includes(name);
// The visiting order: 404 variant ids, as the exhibition walks them. Visible numbers are positions in it.
const tour = [1, 2, 4, 12, 15, 3, 6, 14, 11, 13, 10, 7, 8, 9, 5];
const anchor = position => 'exhibit-' + String(position).padStart(2, '0');

for (const lang of ['zh', 'en']) {
  const nodes = [...descendants(parse(read(lang + '/lost-and-found/index.html')))];
  const exhibits = nodes.filter(n => has('exhibit')(n) || has('finale-exhibit')(n));

  test(lang + ' exhibition walks all fifteen in order: prologue, four rooms, the empty tomb as epilogue', () => {
    assert.deepEqual(exhibits.map(n => attribute(n, 'id')), tour.map((_, i) => anchor(i + 1)));
    const sections = nodes.filter(n => has('room')(n) || has('epilogue')(n)).map(n => attribute(n, 'id'));
    assert.deepEqual(sections, ['prologue', 'room-1', 'room-2', 'room-3', 'room-4', 'epilogue']);
    const finale = exhibits.at(-1);
    assert.match(content(finale), lang === 'zh' ? /No\. 15[\s\S]*MATTHEW 28/ : /No\. 15[\s\S]*MATTHEW 28/);
    // The epilogue's tomb drops the two 4s.
    assert.ok(![...descendants(finale)].some(has('tomb-four')));
  });

  test(lang + ' each exhibit opens its own original in tour mode, and the index follows the visit', () => {
    exhibits.forEach((exhibit, i) => {
      const links = [...descendants(exhibit)].filter(n => n.tagName === 'a').map(n => attribute(n, 'href'));
      assert.deepEqual([...new Set(links)], [`/${lang}/404/?variant=${tour[i]}&from=lost-and-found`]);
    });
    const index = nodes.find(n => n.tagName === 'nav' && has('index')(n));
    const items = [...descendants(index)].filter(n => n.tagName === 'li').map(li => attribute([...descendants(li)].find(n => n.tagName === 'a'), 'href'));
    assert.deepEqual(items, tour.map((_, i) => '#' + anchor(i + 1)));
    assert.equal([...descendants(index)].filter(has('index-room')).length, 6);
    const wander = nodes.find(has('lost-link'));
    assert.equal(attribute(wander, 'href'), `/${lang}/404/?from=lost-and-found`);
  });

  test(lang + ' exhibition headings and titles', () => {
    const h1 = nodes.filter(n => n.tagName === 'h1');
    assert.equal(h1.length, 1);
    assert.equal(content(h1[0]).trim(), lang === 'zh' ? '404：失落与寻见' : '404: Lost and Found');
    assert.equal(nodes.filter(n => n.tagName === 'h3').length, 14);
    const robots = nodes.find(n => n.tagName === 'meta' && attribute(n, 'name') === 'robots');
    assert.ok(!robots || !/noindex/.test(attribute(robots, 'content')));
  });

  test(lang + ' 404 page points to the exhibition, at the variant shown without JavaScript', () => {
    const html = read(lang === 'zh' ? '404.html' : 'en/404/index.html');
    const link = [...descendants(parse(html))].find(n => attribute(n, 'data-exhibition-link') !== undefined);
    assert.equal(attribute(link, 'href'), '/' + lang + '/lost-and-found/#exhibit-15');
    assert.equal(content(link), lang === 'zh' ? '参观 404 展览' : 'Visit the 404 exhibition');
    assert.equal(attribute(link, 'class'), 'exhibition-link');
  });

  test(lang + ' exhibition shares its own card', () => {
    const meta = property => attribute(nodes.find(n => n.tagName === 'meta' && attribute(n, 'property') === property), 'content');
    assert.equal(meta('og:image'), 'https://reasonforhim.com/share/lost-and-found.jpg');
    assert.match(meta('og:image:alt'), lang === 'zh' ? /失落与寻见/ : /Lost and Found/);
    assert.ok(existsSync(new URL('../dist/share/lost-and-found.jpg', import.meta.url)));
  });

  test(lang + ' footer links to the exhibition', () => {
    const home = [...descendants(parse(read(lang + '/index.html')))];
    const footer = home.find(n => n.tagName === 'footer');
    const link = [...descendants(footer)].find(n => attribute(n, 'href') === '/' + lang + '/lost-and-found/');
    assert.equal(content(link), lang === 'zh' ? '404：失落与寻见' : '404: Lost and Found');
  });
}

test('exhibition is listed in the sitemap and the 404 previews stay out of it', () => {
  const sitemap = read('sitemap-0.xml');
  for (const lang of ['zh', 'en']) assert.ok(sitemap.includes('https://reasonforhim.com/' + lang + '/lost-and-found/'));
  assert.ok(!/\/404\/?</.test(sitemap));
  assert.ok(existsSync(new URL('../dist/zh/404/index.html', import.meta.url)));
});
