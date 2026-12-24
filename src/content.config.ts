import { defineCollection } from 'astro:content'
import { glob } from 'astro/loaders'
import { z } from 'astro/zod'

const posts = defineCollection({
  loader: glob({
    base: './content/posts',
    pattern: '**/*.{md,mdx}',
  }),
  schema: z.object({
    title: z.string(),
    postId: z.union([z.string(), z.number()]).transform(val => String(val).trim()),
    date: z.coerce.date(),
    lang: z.string().default('zh'),
    duration: z.string().optional(),
    draft: z.boolean().optional(),
    ai: z.boolean().optional(),
    authorship: z.enum(['human', 'assisted', 'ai-led', 'ai']).default('human'),
    summary: z.string().optional(),
  }),
})

const privatePosts = defineCollection({
  loader: glob({
    base: './content',
    pattern: ['private/**/*.{md,mdx}', '!private/**/README.md'],
  }),
  schema: z.object({
    title: z.string(),
    slug: z.string().optional(),
    date: z.coerce.date().optional(),
    lang: z.string().default('zh'),
    duration: z.string().optional(),
    draft: z.boolean().optional(),
    ai: z.boolean().optional(),
    authorship: z.enum(['human', 'assisted', 'ai-led', 'ai']).default('human'),
    summary: z.string().optional(),
  }),
})

export const collections = { posts, privatePosts }
