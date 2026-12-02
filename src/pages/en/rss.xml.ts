import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
import { publicDir } from 'astro:config/server';
import { stat } from 'node:fs/promises';
import { extname } from 'node:path';
import { listCoverResolver } from '../../lib/list-covers';
import type { APIContext } from 'astro';

export async function GET(context: APIContext) {
  const posts = (await getCollection('en', (entry) => !entry.data.draft))
    .sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
  const resolveCover = listCoverResolver(publicDir, 'en');
  const items = await Promise.all(posts.map(async post => {
    const cover = await resolveCover(post, 'home');
    const extension = cover && extname(cover.src).slice(1).toLowerCase();
    return {
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.pubDate,
      link: `/en/${post.id}/`,
      enclosure: cover && extension ? {
        url: new URL(cover.src, context.site).href,
        length: (await stat(new URL(`.${cover.src}`, publicDir))).size,
        type: `image/${extension === 'jpg' ? 'jpeg' : extension}`,
      } : undefined,
    };
  }));
  return rss({
    title: 'Reason for Him',
    description: 'Why Christ? A blog on apologetics, theology, and biblical studies',
    site: context.site!,
    customData: '<language>en</language>',
    items,
  });
}
