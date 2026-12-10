// 相邻引用块自动合并。
//
// Markdown 里，两段 `>` 之间只要隔了一个完全空白的行，就会被解析成两个独立的
// 引用块：引文与出处、被「……」隔开的同一段引文，会在页面上断成两个框。
// 从 Word、Quaily 或其他编辑器粘贴来的稿件常常就是这种写法。
//
// 本插件在渲染时把「紧挨着、中间只隔空行」的引用块合并为一个，原有段落保持分段。
// 确实需要两个独立引用框时，在两段之间单独写一行 HTML 注释即可：
//
//   > 第一段引文
//
//   <!-- 分开引用 -->
//
//   > 第二段引文

export const SPLIT_MARKER = '分开引用';

// Sätteri mdast 插件：把紧挨着的引用块并入同一串中的第一个。
export const mergeBlockquotesPlugin = {
  name: 'merge-adjacent-blockquotes',
  blockquote(node, ctx) {
    const parent = ctx.parent(node);
    const index = ctx.indexOf(node);
    if (!parent || !index || parent.children[index - 1]?.type !== 'blockquote') return;
    let head = index - 1;
    while (head > 0 && parent.children[head - 1]?.type === 'blockquote') head--;
    ctx.appendChild(parent.children[head], node.children);
    ctx.removeNode(node);
  },
};

// Sätteri hast 插件：引用块中以「——」或「—」开头的段落视为出处，加 quote-source 类以便右对齐。
export const quoteSourcePlugin = {
  name: 'blockquote-source-line',
  element: {
    filter: ['p'],
    visit(node, ctx) {
      if (ctx.parent(node)?.tagName !== 'blockquote') return;
      if (/^\s*(——|—\s|―)/.test(ctx.textContent(node))) ctx.setProperty(node, 'className', ['quote-source']);
    },
  },
};

// 源文件检查用：找出正文中「只隔空行」的相邻引用块，返回第二个块的起始行号（从 1 起）。
// 代码块（``` 或 ~~~）内部的内容不计。
export function findSplitBlockquotes(body) {
  const lines = body.split(/\r?\n/);
  const hits = [];
  let fence = null;
  let lastQuoteEnd = -1;   // 上一个引用块最后一行的行号（0 起）
  let onlyBlankSince = false;
  lines.forEach((line, index) => {
    const fenceMatch = line.match(/^\s{0,3}(`{3,}|~{3,})/);
    if (fence) {
      if (fenceMatch && fenceMatch[1][0] === fence[0] && fenceMatch[1].length >= fence.length) fence = null;
      return;
    }
    if (fenceMatch) { fence = fenceMatch[1]; lastQuoteEnd = -1; return; }
    if (/^\s{0,3}>/.test(line)) {
      if (lastQuoteEnd >= 0 && onlyBlankSince && index > lastQuoteEnd + 1) hits.push(index + 1);
      lastQuoteEnd = index;
      onlyBlankSince = true;
      return;
    }
    if (line.trim() !== '') { lastQuoteEnd = -1; onlyBlankSince = false; }
  });
  return hits;
}

// 把源文件中只隔空行的相邻引用块改写为一个引用块（空行改为单独的 `>`）。
export function joinSplitBlockquotes(body) {
  const lines = body.split(/\r?\n/);
  const eol = body.includes('\r\n') ? '\r\n' : '\n';
  for (const lineNumber of findSplitBlockquotes(body)) {
    let i = lineNumber - 2;
    while (i >= 0 && lines[i].trim() === '') { lines[i] = '>'; i--; }
  }
  return lines.join(eol);
}
