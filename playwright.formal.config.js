import {defineConfig} from '@playwright/test';
import base from './playwright.config.js';

export default defineConfig({
  ...base,
  outputDir:process.env.A11Y_OUTPUT_DIR || 'test-results/formal',
  reporter:[['list'],['html',{open:'never',outputFolder:process.env.A11Y_REPORT_DIR || 'playwright-report/formal'}]],
  projects:base.projects.map(project=>({...project,testMatch:['studio-formal.spec.js','library-formal.spec.js','component-contracts.spec.js']})),
});
