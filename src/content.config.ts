import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const artists = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/artists' }),
  schema: z.object({
    name: z.string(),
    nameEn: z.string(),
    born: z.number(),
    died: z.number(),
    place: z.string(),
    status: z.enum(['open', 'coming']),
    summary: z.string(),
    chapters: z.array(z.object({ id: z.string(), title: z.string() })),
  }),
});

const works = defineCollection({
  loader: glob({ pattern: '*/*.json', base: './src/content/works' }),
  schema: z.object({
    artist: reference('artists'),
    chapter: z.string(),
    order: z.number(),
    title: z.string(),
    titleEn: z.string(),
    year: z.string(),
    medium: z.string(),
    sizeCm: z.object({ height: z.number(), width: z.number() }),
    museum: z.string(),
    city: z.string(),
    note: z.string().optional(),
    rights: z.object({
      // free: 自由に使える / noncommercial: 非営利のみ / commons: 所蔵館は自由利用を認めておらず、Commonsの表記による
      level: z.enum(['free', 'noncommercial', 'commons']),
      terms: z.string(),
      credit: z.string(),
      // 所蔵館の公式ページや公式データで利用条件を確認したか
      confirmed: z.boolean(),
    }),
    source: z.discriminatedUnion('type', [
      z.object({ type: z.literal('commons'), file: z.string(), sha1: z.string(), from: z.string() }),
      z.object({ type: z.literal('met'), objectId: z.number() }),
      z.object({ type: z.literal('nga'), objectId: z.number(), uuid: z.string() }),
    ]),
  }),
});

export const collections = { artists, works };
