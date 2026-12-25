import { defineConfig } from '@playwright/test';

const studioPort=process.env.A11Y_STUDIO_PORT || '4381';
const fixturePort=process.env.A11Y_FIXTURE_PORT || '4382';

export default defineConfig({
  outputDir:process.env.A11Y_OUTPUT_DIR || 'test-results',
  testDir: './tests/browser',
  fullyParallel: true,
  workers: 2,
  retries: 0,
  reporter: [['list'], ['html', {open:'never',outputFolder:process.env.A11Y_REPORT_DIR || 'playwright-report'}]],
  use: {
    baseURL: `http://127.0.0.1:${studioPort}`,
    browserName: 'chromium',
    ...(process.env.PLAYWRIGHT_CHANNEL ? {channel:process.env.PLAYWRIGHT_CHANNEL} : {}),
    trace: 'retain-on-failure'
  },
  webServer: [
    {command:'node scripts/studio-server.js', env:{STUDIO_PORT:studioPort}, url:`http://127.0.0.1:${studioPort}`, reuseExistingServer:false},
    {command:'node tests/serve-fixtures.js', env:{A11Y_FIXTURE_PORT:fixturePort}, url:`http://127.0.0.1:${fixturePort}`, reuseExistingServer:false}
  ]
});
