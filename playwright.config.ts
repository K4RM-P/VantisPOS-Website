import { defineConfig } from '@playwright/test'
// Runs against the production build: npm run build first.
export default defineConfig({
  testDir: 'tests/e2e', fullyParallel: true, workers: 4, timeout: 45_000, reporter: 'line',
  use: { baseURL: 'http://localhost:4399' },
  webServer: { // astro preview can detach itself, so keep the command alive.
    command: 'npx astro preview --port 4399 && sleep 3600', url: 'http://localhost:4399', reuseExistingServer: true },
  projects: [
    { name: 'mobile', use: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } },
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
  ],
})
