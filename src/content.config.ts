import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const card = z.object({ title: z.string(), url: z.string(), image: z.string().default(''), /** an animation from scripts/faves.ts, shown instead of the image */ scene: z.string().optional(), text: z.string().default('') });

const page = z.object({
  title: z.string(),
  subtitle: z.string().optional(),
  description: z.string().optional(),
  /** The public URL. Filenames can change freely; this must not. */
  permalink: z.string().regex(/^\/.*\/$/),
  comments: z.boolean().default(false),
  wide: z.boolean().default(false),
  noindex: z.boolean().default(false),
  feature: z.enum(['musings']).optional(),
  hero: z.object({ image: z.string().optional(), video: z.string().optional(), poster: z.string().optional(), alt: z.string(), caption: z.string().optional(), captionUrl: z.string().optional() }).optional(),
  index: z.array(z.object({ label: z.string(), href: z.string() })).optional(),
  cards: z.array(card).optional(),
  gallery: z.array(z.object({ src: z.string(), thumb: z.string(), caption: z.string().default(''), w: z.number(), h: z.number(), /** artworks: give a title, even an empty one, to show a label; empty parts appear as blanks */ title: z.string().optional(), medium: z.string().optional(), /** photographs: give a place, even an empty one, to show place and year */ place: z.string().optional(), year: z.coerce.string().optional(), alt: z.string().optional() })).optional(),
  galleryLook: z.enum(['masonry', 'large']).default('masonry'),
  encrypted: z.string().optional(),
});

const section = (name: string) =>
  defineCollection({ loader: glob({ pattern: '**/*.{md,mdx}', base: `./src/content/${name}` }), schema: page });

export const collections = {
  research: section('research'),
  musings: section('musings'),
  creo: section('creo'),
  faves: section('faves'),
  site: section('site'),
};
