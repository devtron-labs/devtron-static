import { defineConfig } from '@playwright/test';

const port = Number(process.env.PORT ?? 4330);

// The 3D scene is drawn in software here, so a page takes seconds, not milliseconds. Few workers keep that stable.
export default defineConfig({
  testDir: 'tests',
  timeout: 90_000,
  workers: Number(process.env.WORKERS ?? 2),
  retries: process.env.CI ? 1 : 0,
  reporter: [['list']],
  use: {
    baseURL: `http://localhost:${port}`,
    launchOptions: {
      executablePath: process.env.CHROMIUM_PATH || undefined,
      args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'],
    },
  },
  webServer: {
    command: `node scripts/serve.mjs ${port}`,
    url: `http://localhost:${port}/robots.txt`,
    reuseExistingServer: !process.env.CI,
  },
});
