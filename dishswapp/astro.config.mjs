import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import markdoc from '@astrojs/markdoc';
import node from '@astrojs/node';
import keystatic from '@keystatic/astro';
import clerk from '@clerk/astro'

import vercel from '@astrojs/vercel';

// https://astro.build/config
export default defineConfig({
  site: 'https://dishswapp.pgmja.com',
  output: 'server',
  adapter: vercel(),
  integrations: [react(), clerk(), markdoc(), keystatic()],
});