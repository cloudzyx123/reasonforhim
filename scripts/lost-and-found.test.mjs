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
const ids = Array.from({ length: 15 }, (_, i) => i + 1);
const anchor = id => 'no-' + String(id).padStart(2, '0');

for (const lang of ['zh', 'en']) {
  const nodes = [...descendants(parse(read(lang + '/lost-and-found/index.html')))];
  const exhibits = nodes.filter(has('exhibit'));

  test(lang + ' exhibition shows every 404 variant exactly once, in four rooms and a prologue', () => {
    assert.deepEqual(exhibits.map(n => attribute(n, 'id')).sort(), ids.map(anchor).sort());
    const rooms = nodes.filter(has('room')).map(n => attribute(n, 'id'));
    assert.deepEqual(rooms, ['prologue', 'room-1', 'room-2', 'room-3', 'room-4']);
    // The empty tomb closes the last room.
    const last = nodes.filter(has('room')).at(-1);
    assert.equal(attribute([...descendants(last)].filter(has('exhibit')).at(-1), 'id'), 'no-05');
  });

  test(lang + ' each exhibit links to its own original 404 and the index reaches every exhibit', () => {
    for (const exhibit of exhibits) {
      const id = Number(attribute(exhibit, 'id').slice(3));
      const links = [...descendants(exhibit)].filter(n => n.tagName === 'a').map(n => attribute(n, 'href'));
      assert.deepEqual([...new Set(links)], ['/' + lang + '/404/?variant=' + id]);
    }
    const index = nodes.find(n => n.tagName === 'nav' && has('index')(n));
    assert.deepEqual([...descendants(index)].filter(n => n.tagName === 'a').map(n => attribute(n, 'href')), ids.map(id => '#' + anchor(id)));
  });

  test(lang + ' exhibition headings and titles', () => {
    const h1 = nodes.filter(n => n.tagName === 'h1');
    assert.equal(h1.length, 1);
    assert.equal(content(h1[0]).trim(), lang === 'zh' ? '404：失落与寻见' : '404: Lost and Found');
    assert.equal(nodes.filter(n => n.tagName === 'h3').length, 15);
    const robots = nodes.find(n => n.tagName === 'meta' && attribute(n, 'name') === 'robots');
    assert.ok(!robots || !/noindex/.test(attribute(robots, 'content')));
  });

  test(lang + ' 404 page points to the exhibition, at the variant shown without JavaScript', () => {
    const html = read(lang === 'zh' ? '404.html' : 'en/404/index.html');
    const link = [...descendants(parse(html))].find(n => attribute(n, 'data-exhibition-link') !== undefined);
    assert.equal(attribute(link, 'href'), '/' + lang + '/lost-and-found/#no-05');
  });

  test(lang + ' footer links to the exhibition', () => {
    const home = [...descendants(parse(read(lang + '/index.html')))];
    const footer = home.find(n => n.tagName === 'footer');
    assert.ok([...descendants(footer)].some(n => attribute(n, 'href') === '/' + lang + '/lost-and-found/'));
  });
}

test('exhibition is listed in the sitemap and the 404 previews stay out of it', () => {
  const sitemap = read('sitemap-0.xml');
  for (const lang of ['zh', 'en']) assert.ok(sitemap.includes('https://reasonforhim.com/' + lang + '/lost-and-found/'));
  assert.ok(!/\/404\/?</.test(sitemap));
  assert.ok(existsSync(new URL('../dist/zh/404/index.html', import.meta.url)));
});
