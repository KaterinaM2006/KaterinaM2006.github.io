import { existsSync } from 'node:fs';
import { join } from 'node:path';
import type { ImageMetadata } from 'astro';
import { getCollection } from 'astro:content';
import { profile } from '../data/profile';

const photoFiles = import.meta.glob<{ default: ImageMetadata }>(
  '../assets/photos/*.{jpg,jpeg,png,webp,avif}',
  { eager: true },
);
const figureFiles = import.meta.glob<{ default: ImageMetadata }>(
  '../assets/research/*.{jpg,jpeg,png,webp,avif,svg}',
  { eager: true },
);

/** The photographs listed in profile.ts whose files exist. */
export const photos = profile.photos.flatMap(({ file, alt, mosaic }) => {
  const found = photoFiles[`../assets/photos/${file}`];
  return found ? [{ image: found.default, alt, mosaic }] : [];
});

export function researchFigure(file?: string): ImageMetadata | undefined {
  return file ? figureFiles[`../assets/research/${file}`]?.default : undefined;
}

/** The CV path, or null if the file is not in public/. */
export const cvUrl = existsSync(join(process.cwd(), 'public', profile.cv)) ? profile.cv : null;

export async function publishedNotes() {
  const notes = await getCollection('notes', ({ data }) => !data.draft);
  return notes.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}
