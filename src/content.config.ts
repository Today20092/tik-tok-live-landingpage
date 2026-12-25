import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

const linkIcons = [
  'Book',
  'BookOpen',
  'Compass',
  'HandCoins',
  'HeartHandshake',
  'Kofi',
  'Mail',
  'PackageOpen',
  'Play',
  'Scroll',
  'Youtube',
] as const;

const linksCollection = defineCollection({
  loader: async () => {
    const fs = await import('node:fs/promises');
    const text = await fs.readFile('src/content/links/links.json', 'utf-8');
    const data = JSON.parse(text);
    return data.map((item: Record<string, unknown>, index: number) => ({
      // Padded, because collections sort by id as text.
      id: `link-${String(index).padStart(3, '0')}`,
      ...item,
    }));
  },
  schema: z.object({
    id: z.string(),
    icon: z.enum(linkIcons),
    title: z.string(),
    description: z.string(),
    url: z.string().url(),
    youtube: z.string().optional(),
    variant: z
      .enum(['default', 'featured', 'stream-pick', 'support', 'clip'])
      .optional(),
  }),
});

export const collections = {
  articles: defineCollection({
    loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/articles' }),
    schema: z.object({
      title: z.string().min(1),
      description: z.string().min(1),
      date: z.coerce.date(),
      category: z.string().default('Articles'),
      draft: z.boolean().default(true),
      cover: z.object({ src: z.string(), alt: z.string().min(1) }).optional(),
      // Article ids for "Read next"; omitted means same category, then newest.
      related: z.array(z.string()).optional(),
      // Links listed under "Resources mentioned" after the article.
      resources: z
        .array(z.object({ label: z.string().min(1), url: z.url() }))
        .optional(),
    }),
  }),
  links: linksCollection,
};
