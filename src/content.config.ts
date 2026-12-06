import { defineCollection } from 'astro:content'
import { glob } from 'astro/loaders'
import { z } from 'astro/zod'

const posts = defineCollection({
  loader: glob({
    base: './pages/posts',
    pattern: '**/!(index).md',
  }),
  schema: z.object({
    title: z.string(),
    postId: z.union([z.string(), z.number()]).transform(val => String(val).trim()),
    date: z.coerce.date(),
    lang: z.string().optional(),
    duration: z.string().optional(),
    type: z.string().optional(),
    draft: z.boolean().optional(),
    ai: z.boolean().optional(),
    summary: z.string().optional(),
    art: z.string().optional(),
    image: z.string().optional(),
  }),
})

export const collections = { posts }
