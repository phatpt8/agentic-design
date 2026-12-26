import {defineConfig} from '@playwright/test';
import base from './playwright.config.js';

const port = process.env.A11Y_SETTINGS_PORT || '4393';
export default defineConfig({
  testDir:'./tests/browser',
  fullyParallel:true,
  workers:2,
  retries:0,
  timeout:30000,
  outputDir:process.env.A11Y_OUTPUT_DIR || 'test-results/settings-form',
  reporter:[['list'],['html',{open:'never',outputFolder:process.env.A11Y_REPORT_DIR || 'playwright-report/settings-form'}]],
  use:{...base.use,baseURL:`http://127.0.0.1:${port}`},
  projects:base.projects.map(project => ({...project,testMatch:'settings-form.spec.js'})),
  webServer:{command:'node scripts/settings-form-server.js',env:{SETTINGS_PORT:port},url:`http://127.0.0.1:${port}`,reuseExistingServer:false},
});
