import { defineConfig, devices } from '@playwright/test';

// E2E_PORT: run on another port when 4173 is taken (another checkout's server would otherwise be reused).
const port = Number(process.env.E2E_PORT) || 4173;

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  retries: 0,
  reporter: [['list']],
  use: { baseURL: `http://localhost:${port}`, trace: 'retain-on-failure' },
  webServer: { command: `node scripts/serve.js ${port}`, url: `http://localhost:${port}`, reuseExistingServer: true, env: { FAKE_GOOGLE: '1' } }, // sign-in through a local stand-in for Google (scripts/serve.js)
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } } },
    { name: 'phone', use: { ...devices['Pixel 7'] } },
  ],
});
