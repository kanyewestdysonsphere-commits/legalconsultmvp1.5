import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

// One Markdown file per item (frontmatter only).

const lawyers = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/lawyers' }),
  schema: z.object({
    order: z.number(),
    name: z.string(),
    slug: z.string(),
    role: z.string(),
    photo: z.string(),
    photo_alt: z.string(),
  }),
});

const insights = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/insights' }),
  schema: z.object({
    order: z.number(),
    title: z.string(),
    slug: z.string(),
    category: z.string(),
    read_time: z.string(),
    excerpt: z.string(),
    cover: z.string(),
    cover_alt: z.string(),
    author: z.string(),
    date: z.string(),
    featured: z.boolean(),
    lead: z.string(),
    /** Lawyer slug. */
    author_profile: z.string(),
    section_1_title: z.string(),
    section_1_text: z.string(),
    section_2_title: z.string(),
    section_2_text: z.string(),
    section_3_title: z.string(),
    section_3_text: z.string(),
    section_4_title: z.string(),
    section_4_text: z.string(),
    section_5_title: z.string(),
    section_5_text: z.string(),
    pull_quote: z.string(),
  }),
});

export const collections = { lawyers, insights };
