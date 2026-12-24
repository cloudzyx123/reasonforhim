// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { satteri } from '@astrojs/markdown-satteri';
import { mergeBlockquotesPlugin, quoteSourcePlugin } from './src/lib/blockquotes.mjs';
import { editorNotePlugin } from './src/lib/editor-note.mjs';
import { poemSubtitlePlugin } from './src/lib/poem-subtitle.mjs';
import { italicsPlugin } from './src/lib/italics.mjs';
import { copyFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// Workers serves the nearest 404.html for a missing path, so each language folder
// carries its own copy. The Chinese page is also copied to /zh/404/ so that
// /zh/404/?variant=N previews the same way /en/404/?variant=N does.
const englishNotFound = {
  name: 'english-not-found',
  hooks: {
    'astro:build:done': ({ dir }) => {
      const at = path => fileURLToPath(new URL(path, dir));
      copyFileSync(at('./en/404/index.html'), at('./en/404.html'));
      mkdirSync(at('./zh/404/'), { recursive: true });
      copyFileSync(at('./404.html'), at('./zh/404/index.html'));
      copyFileSync(at('./404.html'), at('./zh/404.html'));
    },
  },
};

// https://astro.build/config
export default defineConfig({
  // 把这里换成你自己买好的域名，例如 'https://your-domain.com'
  // hreflang / sitemap / RSS 里的绝对链接都依赖这个值
  site: 'https://reasonforhim.com',
    integrations: [sitemap({
      filter: (page) => !page.includes('/subscribe/confirmed/') && !page.includes('/subscribe/check-email/') && !page.endsWith('/404/') && !page.endsWith('/analytics-preferences/'),
    }), englishNotFound],

  // 相邻引用块（中间只隔空行）合并为一个，避免引文与出处被拆成两个框；
  // 段首粗体写“编者按”等标签的段落排成按语样式（见 src/lib/editor-note.mjs）
  markdown: {
    processor: satteri({ mdastPlugins: [mergeBlockquotesPlugin], hastPlugins: [quoteSourcePlugin, editorNotePlugin, poemSubtitlePlugin, italicsPlugin] }),
  },

  i18n: {
    locales: ['zh', 'en'],
    defaultLocale: 'zh',
    routing: {
      prefixDefaultLocale: true, // 中文也带 /zh/ 前缀，两种语言路径结构完全对称
    },
  },

  // 访问裸域名根路径时，跳转到中文首页（读者可以再用页面里的语言切换）
  redirects: {
    '/': '/zh/',
  },
});
