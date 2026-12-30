import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { load } from 'js-yaml';

/** A YAML list whose entries keep the order they have in the file. */
const orderedFile = (path: string) =>
  file(path, {
    parser: (text) =>
      (load(text) as Record<string, unknown>[]).map((entry, order) => ({ ...entry, order })),
  });
const order = z.number();

const research = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/research' }),
  schema: z.object({
    title: z.string(),
    authors: z.array(z.string()),
    date: z.coerce.date(),
    venue: z.string(),
    venueDetail: z.string().optional(),
    type: z.string(),
    status: z.string().optional(),
    figure: z.string().optional(),
    figureAlt: z.string().optional(),
    figureCaption: z.string().optional(),
    links: z.array(z.object({ label: z.string(), url: z.url() })).default([]),
  }),
});

const notes = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/notes' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    summary: z.string().optional(),
    draft: z.boolean().default(false),
  }),
});

const about = defineCollection({
  loader: orderedFile('src/data/about.yaml'),
  schema: z.object({ order, text: z.string(), whenConfirmed: z.string().optional() }),
});

const experience = defineCollection({
  loader: orderedFile('src/data/experience.yaml'),
  schema: z.object({
    order,
    organisation: z.string(),
    role: z.string(),
    dates: z.string(),
    status: z.enum(['current', 'upcoming', 'unconfirmed', 'past']),
    supervisor: z.string().optional(),
    whenConfirmed: z.string().optional(),
    description: z.string().optional(),
  }),
});

const news = defineCollection({
  loader: orderedFile('src/data/news.yaml'),
  schema: z.object({
    order,
    sort: z.coerce.date(),
    date: z.string(),
    upcoming: z.boolean().default(false),
    text: z.string(),
    whenConfirmed: z.string().optional(),
  }),
});

const honours = defineCollection({
  loader: orderedFile('src/data/honours.yaml'),
  schema: z.object({
    order,
    year: z.string(),
    award: z.string(),
    competition: z.string(),
    place: z.string().optional(),
  }),
});

export const collections = { research, notes, about, experience, news, honours };
