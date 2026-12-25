import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: 'tests/flow', timeout: 55_000, fullyParallel: true, workers: 4, reporter: 'list', outputDir: 'test-results/flow',
  use: { baseURL: process.env.URL ?? 'http://localhost:5188', channel: 'chrome', actionTimeout: 7000, viewport: { width: 1280, height: 720 }, launchOptions: { args: [...(process.platform === 'darwin' ? ['--use-angle=metal'] : []), '--enable-gpu', '--mute-audio'] } },
  webServer: process.env.URL ? undefined : { command: 'npm run dev -- --port 5188 --strictPort', url: 'http://localhost:5188', reuseExistingServer: true },
});
