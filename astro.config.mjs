import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  output: 'static',
  site: 'https://legalconsult.md',
  trailingSlash: 'never',
  // Styles go into the page itself: no render-blocking stylesheet request.
  build: { format: 'file', inlineStylesheets: 'always' },
  // sitemap-index.xml for search engines; the 404 page is left out.
  integrations: [sitemap({ filter: (page) => !/\/404\/?$/.test(page) })],
  devToolbar: { enabled: false },
});
