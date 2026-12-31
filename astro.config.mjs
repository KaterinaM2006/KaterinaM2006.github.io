// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  // The public address of the site. Change this if you use a custom domain or Vercel.
  site: 'https://katerinamartinou.com',
  integrations: [sitemap()],
  build: { inlineStylesheets: 'always' },
});
