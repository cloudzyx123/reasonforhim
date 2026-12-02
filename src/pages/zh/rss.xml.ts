import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { essayFeedItems } from '../../lib/essay-feed';

export async function GET(context: APIContext) {
  return rss({
    title: '为何是祂',
    description: '福音、护教、释经与神学文章',
    site: context.site!,
    customData: '<language>zh-CN</language>',
    items: await essayFeedItems('zh', context.site!),
  });
}
