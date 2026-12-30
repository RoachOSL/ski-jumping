import { defineConfig } from '@playwright/test'

const ADDRESS = 'http://localhost:4175'
const IS_CI = Boolean(process.env.CI)
const SOFTWARE_RENDERER = '--use-angle=swiftshader'
const GRAPHICS_CARD = '--use-angle=d3d11'

export default defineConfig({
  testDir: './e2e',
  outputDir: './test-results/e2e',
  forbidOnly: IS_CI,
  fullyParallel: true,
  workers: IS_CI ? 1 : 2,
  timeout: 90_000,
  reporter: 'list',
  use: {
    baseURL: ADDRESS,
    channel: 'msedge',
    locale: 'en-US',
    viewport: { width: 1280, height: 720 },
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    launchOptions: { args: [IS_CI ? SOFTWARE_RENDERER : GRAPHICS_CARD] },
  },
  webServer: {
    command: 'npm run build && npm run preview -- --port 4175 --strictPort',
    url: ADDRESS,
    reuseExistingServer: false,
    timeout: 60_000,
  },
})
