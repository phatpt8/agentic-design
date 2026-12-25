import { defineConfig, devices } from '@playwright/test';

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
    trace: 'retain-on-failure'
  },
  // Optional Firefox app-data isolation for macOS hosts with protected personal data.
  projects: [
    {name:'desktop-chromium',testMatch:['accessibility.spec.js','semantics.spec.js'],use:{...devices['Desktop Chrome'],...(process.env.PLAYWRIGHT_CHANNEL ? {channel:process.env.PLAYWRIGHT_CHANNEL} : {})}},
    {name:'desktop-firefox',testMatch:['accessibility.spec.js','semantics.spec.js'],use:{...devices['Desktop Firefox'],...(process.env.A11Y_FIREFOX_APP_DATA ? {launchOptions:{env:{...process.env,CFFIXED_USER_HOME:process.env.A11Y_FIREFOX_APP_DATA}}} : {})}},
    {name:'desktop-webkit',testMatch:['accessibility.spec.js','semantics.spec.js'],use:{...devices['Desktop Safari']}},
    {name:'touch-chromium-portrait',testMatch:'mobile.spec.js',use:{...devices['Pixel 7']}},
    {name:'touch-chromium-landscape',testMatch:'mobile.spec.js',use:{...devices['Pixel 7 landscape']}},
    {name:'touch-webkit-portrait',testMatch:'mobile.spec.js',use:{...devices['iPhone 13']}},
    {name:'touch-webkit-landscape',testMatch:'mobile.spec.js',use:{...devices['iPhone 13 landscape']}}
  ],
  webServer: [
    {command:'node scripts/studio-server.js', env:{STUDIO_PORT:studioPort}, url:`http://127.0.0.1:${studioPort}`, reuseExistingServer:false},
    {command:'node tests/serve-fixtures.js', env:{A11Y_FIXTURE_PORT:fixturePort}, url:`http://127.0.0.1:${fixturePort}`, reuseExistingServer:false}
  ]
});
