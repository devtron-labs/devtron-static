import { defineConfig } from 'astro/config';
import { loadEnv } from 'vite';

const env = { ...loadEnv(process.env.NODE_ENV ?? 'production', process.cwd(), 'PUBLIC_'), ...process.env };
if (process.argv.includes('build') && env.PUBLIC_SITE_ENV === 'production') {
  const missing = ['DEMO', 'CONTACT', 'CAREERS'].filter((f) => !env[`PUBLIC_HUBSPOT_FORM_${f}`]);
  if (missing.length && !env.PUBLIC_FORM_ENDPOINT)
    throw new Error(
      `These forms have nowhere to send leads: ${missing.join(', ')}. Set their HubSpot form IDs or PUBLIC_FORM_ENDPOINT before a production build.`,
    );
}

export default defineConfig({
  site: 'https://devtron.ai',
  trailingSlash: 'never',
  build: { format: 'file', inlineStylesheets: 'never' },
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  devToolbar: { enabled: false },
  vite: { build: { chunkSizeWarningLimit: 700 } },
});
