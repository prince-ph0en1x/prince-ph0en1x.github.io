import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import mdx from '@astrojs/mdx';
import { unified } from '@astrojs/markdown-remark';
import remarkMath from 'remark-math';
import remarkGemoji from 'remark-gemoji';
import rehypeKatex from 'rehype-katex';
import tailwindcss from '@tailwindcss/vite';
import { rehypeContent } from './src/lib/rehype.mjs';

export default defineConfig({
  site: 'https://aritrasarkar.com',
  output: 'static',
  trailingSlash: 'always',
  compressHTML: true,
  // The one blog post now closes the About Me page.
  redirects: { '/about/qq/': '/me/#welcome', '/blog/': '/me/#welcome', '/blog/archive/': '/me/#welcome' },
  integrations: [react(), mdx()],
  markdown: {
    shikiConfig: { themes: { light: 'github-light', dark: 'github-dark' }, defaultColor: false },
    // unified() is needed: Astro's default processor does not run remark/rehype plugins.
    processor: unified({
      smartypants: true,
      remarkPlugins: [remarkMath, remarkGemoji],
      rehypePlugins: [rehypeContent, rehypeKatex],
    }),
  },
  vite: { plugins: [tailwindcss()] },
});
