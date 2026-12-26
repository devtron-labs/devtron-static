import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// The file path is the address, so ids stay exactly as the file is named.
const from = (folder: string) =>
  glob({ base: `./src/content/${folder}`, pattern: '**/*.md', generateId: ({ entry }) => entry.replace(/\.md$/, '') });
const page = { title: z.string(), description: z.string(), heading: z.string() };
const film = {
  ...page,
  order: z.number(),
  cover: z.string(),
  vimeo: z.string().optional(),
  uploaded: z.string().optional(),
};

export const collections = {
  learn: defineCollection({
    loader: from('learn'),
    schema: z.object({ ...page, intro: z.string().optional(), cover: z.string().optional() }),
  }),
  legal: defineCollection({ loader: from('legal'), schema: z.object({ ...page, updated: z.string().optional() }) }),
  faq: defineCollection({
    loader: from('faq'),
    schema: z.object({
      ...page,
      label: z.string(),
      intro: z.string().optional(),
      questions: z.array(z.object({ q: z.string(), a: z.string() })),
    }),
  }),
  videos: defineCollection({ loader: from('videos'), schema: z.object({ ...film, duration: z.string() }) }),
  webinars: defineCollection({
    loader: from('webinars'),
    schema: z.object({
      ...film,
      speakers: z.array(
        z.object({
          name: z.string(),
          photo: z.string().optional(),
          role: z.string().optional(),
          bio: z.string().optional(),
        }),
      ),
    }),
  }),
  ebooks: defineCollection({
    loader: from('ebooks'),
    schema: z.object({ ...page, order: z.number(), cover: z.string(), topic: z.string().optional() }),
  }),
};
