// 诗题下的副标题、题献、署名行自动识别。
//
// 副标题若只按普通段落间距排，会像单独的一节诗。识别条件（三条同时满足）：
//   1. 紧跟在标题之后；
//   2. 只有一行，且不超过 40 个字符；
//   3. 下一段是分行的诗节。
//
// 构建时给这类段落加上 poem-subtitle 类；间距只在诗歌模式下生效（见 ArticleLayout.astro）。
// 作者照常输入即可，不必写 HTML。

const MAX_LENGTH = 40;

export const poemSubtitlePlugin = {
  name: 'poem-subtitle-line',
  element: {
    filter: ['p'],
    visit(node, ctx) {
      const parent = ctx.parent(node);
      const index = ctx.indexOf(node);
      if (!parent || index === undefined) return;
      const elements = list => list.filter(child => child.type === 'element');
      const previous = elements(parent.children.slice(0, index)).at(-1);
      const next = elements(parent.children.slice(index + 1))[0];
      if (!/^h[1-6]$/.test(previous?.tagName ?? '') || next?.tagName !== 'p') return;
      const isBroken = p => p.children.some(child => child.tagName === 'br') || ctx.textContent(p).trim().includes('\n');
      const text = ctx.textContent(node).trim();
      if (!text || [...text].length > MAX_LENGTH || isBroken(node) || !isBroken(next)) return;
      const existing = node.properties?.className ?? [];
      ctx.setProperty(node, 'className', [...(Array.isArray(existing) ? existing : [existing]), 'poem-subtitle']);
    },
  },
};
