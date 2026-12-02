import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { essayFeedItems } from '../../lib/essay-feed';

export async function GET(context: APIContext) {
  return rss({
    title: 'Reason for Him',
    description: 'Why Christ? A blog on apologetics, theology, and biblical studies',
    site: context.site!,
    customData: '<language>en</language>',
    items: await essayFeedItems('en', context.site!),
  });
}
