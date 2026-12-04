import { defineConfig } from '@playwright/test';

const port = 4310;
export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.ts',
  fullyParallel: true,
  workers: 2,
  use: {
    baseURL: `http://127.0.0.1:${port}`,
    browserName: 'chromium',
    launchOptions: process.env.CHROMIUM_PATH ? {
      executablePath: process.env.CHROMIUM_PATH,
      args: ['--no-sandbox', '--disable-dev-shm-usage'],
    } : undefined,
  },
  webServer: {
    command: 'npm exec -- wrangler dev --config dist/server/wrangler.json --local --ip 127.0.0.1 --port 4310 --inspector-port 0',
    url: `http://127.0.0.1:${port}/api/saude`,
    env: { PORT: String(port), NEXT_TELEMETRY_DISABLED: '1' },
    reuseExistingServer: false,
  },
});
