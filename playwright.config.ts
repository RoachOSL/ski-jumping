import { defineConfig } from '@playwright/test'

const ADDRESS = 'http://localhost:4175'

export default defineConfig({
  testDir: './e2e',
  outputDir: './test-results/e2e',
  forbidOnly: Boolean(process.env.CI),
  workers: 1,
  timeout: 90_000,
  reporter: 'list',
  use: {
    baseURL: ADDRESS,
    channel: 'msedge',
    locale: 'en-US',
    viewport: { width: 1280, height: 720 },
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    launchOptions: { args: ['--use-angle=swiftshader'] },
  },
  webServer: {
    command: 'npm run build && npm run preview -- --port 4175 --strictPort',
    url: ADDRESS,
    reuseExistingServer: false,
    timeout: 60_000,
  },
})
