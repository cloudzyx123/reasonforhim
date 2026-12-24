// 中文文章里的斜体分三种，只有强调才加着重号（样式见 ArticleLayout.astro）：
//   1. 不含汉字的斜体（书名、外文词）：加 latin-em，保持西文斜体。
//   2. 整段斜体（图注、署名、附记）：段落加 italic-line，排成淡色小字。
//   3. 其余句中中文斜体：强调，沿用着重号。
// 作者照常用 *斜体* 即可。

const addClass = (node, ctx, name) => {
  const existing = node.properties?.className ?? [];
  ctx.setProperty(node, 'className', [...(Array.isArray(existing) ? existing : [existing]), name]);
};

export const italicsPlugin = {
  name: 'italic-kinds',
  element: [
    {
      filter: ['em'],
      visit(node, ctx) {
        if (!/\p{Script=Han}/u.test(ctx.textContent(node))) addClass(node, ctx, 'latin-em');
      },
    },
    {
      filter: ['p'],
      visit(node, ctx) {
        const content = node.children.filter(child => !(child.type === 'text' && !child.value.trim()));
        if (content.length === 1 && content[0].tagName === 'em') addClass(node, ctx, 'italic-line');
      },
    },
  ],
};
