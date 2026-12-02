import { getCollection } from 'astro:content';
import { publicDir } from 'astro:config/server';
import { stat } from 'node:fs/promises';
import { extname } from 'node:path';
import { listCoverResolver } from './list-covers';

export async function essayFeedItems(lang: 'en' | 'zh', site: URL) {
  const posts = (await getCollection(lang, (entry) => !entry.data.draft))
    .sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
  const resolveCover = listCoverResolver(publicDir, lang);
  return Promise.all(posts.map(async post => {
    const cover = await resolveCover(post, 'home');
    const extension = cover && extname(cover.src).slice(1).toLowerCase();
    return {
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.pubDate,
      link: `/${lang}/${post.id}/`,
      enclosure: cover && extension ? {
        url: new URL(cover.src, site).href,
        length: (await stat(new URL(`.${cover.src}`, publicDir))).size,
        type: `image/${extension === 'jpg' ? 'jpeg' : extension}`,
      } : undefined,
    };
  }));
}
