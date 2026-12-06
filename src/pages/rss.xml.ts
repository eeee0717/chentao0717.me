import rss from '@astrojs/rss'
import type { APIContext } from 'astro'
import { getPublishedPosts } from '@/lib/posts'

export async function GET(context: APIContext) {
  const posts = await getPublishedPosts()

  return rss({
    title: '槑囿脑袋',
    description: '槑囿脑袋的个人网站，记录全栈工程、开源项目、收藏与生活摄影。',
    site: context.site ?? 'https://chentao0717.cn',
    items: posts.map(post => ({
      title: post.data.title,
      pubDate: post.data.date,
      description: post.data.summary ?? post.data.title,
      link: `/posts/${post.data.postId}/`,
    })),
    customData: '<language>zh-CN</language>',
  })
}
