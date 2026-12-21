import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
import { SECTION_IDS } from './lib/editorial';
import { coverImagePattern } from './lib/cover-path.mjs';

// 公共的文章 schema：中英文文章共用同一套字段
const postSchema = z.object({
  // CMS 的英文文件名输入；不用 Astro 保留的 slug 字段，以免覆盖现有路由。
  urlName: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).optional(),
  attribution: z.object({
    author: z.string().trim().nullish(),
    translator: z.string().trim().nullish(),
    sourceUrl: z.union([z.literal(''), z.url({ protocol: /^https?$/ })]).nullish(),
  }).nullish(),
  title: z.string(),
  description: z.string(),
  contentFormat: z.enum(['prose', 'poetry']).default('prose'),
  coverImage: z.preprocess(value => value == null || value === '' ? undefined : value, z.string().regex(coverImagePattern).optional()),
  coverAlt: z.preprocess(value => value == null ? undefined : value, z.string().trim().optional()),
  // 发布日期，写成 2026-07-31 这样的格式即可，Astro 会自动解析
  pubDate: z.coerce.date(),
  updatedDate: z.preprocess(value => value == null || value === '' ? undefined : value, z.coerce.date().optional()),
  // 文章分类，方便你以后按"护教""释经""神学"等做归档
  tags: z.array(z.string()).default([]),
  // 首页主要栏目；不填时现有文章使用 editorial.ts 中的分类。
  section: z.enum(SECTION_IDS).optional(),
  // 草稿开关：设为 true 的文章不会出现在列表页和构建产物里
  draft: z.boolean().default(false),
  // 历史文章迁移时可在源码中明确排除邮件和社交分发。
  syndicate: z.boolean().optional(),
  // 系列：同名系列的文章会在文末互相列出，并按 order 排出上一篇、下一篇。
  // Pages CMS 有时把留空的系列存成 {}，视同未填写。
  series: z.preprocess(
    value => value && typeof value === 'object' && !Array.isArray(value) && Object.keys(value).length === 0 ? null : value,
    z.object({
      name: z.string().trim().min(1),
      order: z.coerce.number().int().positive(),
    }).nullish(),
  ),
  // ↓↓↓ 双语配对的关键字段 ↓↓↓
  // 如果这篇文章"确实"是另一篇的翻译，两边填同一个 translationId，
  // hreflang 标签就会自动在两个页面之间互相声明。
  // 如果这篇文章没有对应译文（比如你写的是独立的中文选题），留空即可，不必强行配对。
  translationId: z.string().optional(),
});

const zh = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/zh' }),
  schema: postSchema,
});

const en = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/en' }),
  schema: postSchema,
});

export const collections = { zh, en };
