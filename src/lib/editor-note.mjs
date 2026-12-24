// 按语自动识别。
//
// 编者按、译者按等不是作者正文，排版上须与正文分开。约定写法：段首用粗体写出按语标签，
// 后接全角空格或句点，再写按语内容。例如：
//
//   **编者按**　本文选自……
//   **Editor’s note.** This is the last chapter of……
//
// 构建时，本插件给这类段落加上 editor-note 类，由文章版式统一排成按语样式
// （无衬线、略小、灰色，并以细线与正文隔开）。作者在 CMS 里照常输入即可，不必写 HTML。

export const EDITOR_NOTE_LABEL = /^(?:编者按|编按|译者按|译按|按语|编者注|译文说明|编者说明|editor[’']?s note|translator[’']?s note|a note from the editor|note on the translation)\s*[.:：。]?$/i;

export const editorNotePlugin = {
  name: 'editor-note-paragraph',
  element: {
    filter: ['p'],
    visit(node, ctx) {
      // 引文里的、脚注（li）里的“Editor’s note:”只是注文，不排成按语。
      if (['blockquote', 'li'].includes(ctx.parent(node)?.tagName)) return;
      const first = node.children.find(child => !(child.type === 'text' && !child.value.trim()));
      if (first?.type !== 'element' || first.tagName !== 'strong') return;
      if (!EDITOR_NOTE_LABEL.test(ctx.textContent(first).trim())) return;
      const existing = node.properties?.className ?? [];
      ctx.setProperty(node, 'className', [...(Array.isArray(existing) ? existing : [existing]), 'editor-note']);
    },
  },
};
