import { defineConfig } from '@playwright/test'
// Runs against the production build: npm run build first.
// Set E2E_PORT when another copy of the site already uses 4399, or the tests will check that copy.
const port = process.env.E2E_PORT || '4399'
export default defineConfig({
  testDir: 'tests/e2e', fullyParallel: true, workers: 4, timeout: 45_000, reporter: 'line',
  use: { baseURL: `http://localhost:${port}` },
  webServer: { // astro preview can detach itself, so keep the command alive.
    command: `npx astro preview --port ${port} && sleep 3600`, url: `http://localhost:${port}`, reuseExistingServer: true },
  projects: [
    { name: 'mobile', use: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } },
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
  ],
})
