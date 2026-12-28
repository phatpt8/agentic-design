import {chromium, firefox, webkit, expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {readFile} from 'node:fs/promises';

const url = process.argv[2];
if (!url) throw new Error('Provide the deployed Studio URL.');
const browserName = process.env.STUDIO_BROWSER || 'chromium';
const engines = {chromium,firefox,webkit};
if (!Object.hasOwn(engines,browserName)) throw new Error('STUDIO_BROWSER must be chromium, firefox, or webkit.');
const browser = await engines[browserName].launch({headless:true,
  ...(browserName==='firefox' && process.env.A11Y_FIREFOX_APP_DATA
    ? {env:{...process.env,CFFIXED_USER_HOME:process.env.A11Y_FIREFOX_APP_DATA}} : {}),
});
try {
  const context = await browser.newContext({viewport:{width:320,height:800}, acceptDownloads:true});
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(url, {waitUntil:'networkidle'});
  await expect(page.locator('#interactive-studio')).toBeVisible();
  await page.locator('#accent-custom').fill('#234567');
  const [foundationDownload] = await Promise.all([page.waitForEvent('download'), page.locator('#export-json').click()]);
  const foundation = JSON.parse(await readFile(await foundationDownload.path(), 'utf8'));
  expect(foundation.accent).toBe('#234567');
  await page.getByRole('radio',{name:'Spacing',exact:true}).check();
  const spacing = page.locator('#theme-spacing');
  await spacing.locator('summary').click();
  await page.locator('#spacing-0').selectOption('0');
  await page.getByRole('button',{name:'Update theme'}).click();
  await expect(page.locator('#theme [role=status]')).toContainText('Theme values updated');
  const [themeDownload] = await Promise.all([page.waitForEvent('download'), page.locator('a[download="agentic-theme.json"]').click()]);
  const theme = JSON.parse(await readFile(await themeDownload.path(), 'utf8'));
  expect(theme.spacing[0]).toBe(0);
  await page.locator('#spacing-0').selectOption('8');
  await page.getByRole('button',{name:'Update theme'}).click();
  await expect(page.locator('#theme [role=status]')).toContainText('must increase');
  await expect(page.locator('a[download="agentic-theme.json"]')).not.toHaveAttribute('href');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect((await new AxeBuilder({page}).analyze()).violations.map(v=>v.id)).toEqual([]);
  expect(errors).toEqual([]);
  await page.close();
  const nojsContext = await browser.newContext({javaScriptEnabled:false, viewport:{width:320,height:800}, acceptDownloads:true});
  const nojs = await nojsContext.newPage();
  await nojs.goto(url, {waitUntil:'load'});
  expect(await nojs.locator('#configuration').first().innerText()).toContain('Custom configuration requires JavaScript on this static site.');
  await expect(nojs.getByRole('link',{name:'Component library',exact:true})).toBeVisible();
  await nojs.getByRole('link',{name:'Component library',exact:true}).click();
  await nojs.getByText('Browse components by category',{exact:true}).click();
  await nojs.getByRole('link',{name:'Field Group',exact:true}).click();
  await expect(nojs.getByRole('heading',{name:'Field Group',exact:true})).toBeVisible();
  await nojs.goBack();
  await nojs.goBack();
  await expect(nojs.locator('#theme form')).toBeHidden();
  const [defaultDownload] = await Promise.all([nojs.waitForEvent('download'), nojs.locator('a[download="foundation.tokens.json"]').click()]);
  expect(JSON.parse(await readFile(await defaultDownload.path(), 'utf8')).accent).toBe('#596e53');
  await nojs.close();
  console.log(`Studio configuration, exports, accessibility and no-JavaScript defaults verified (${browserName}): ${url}`);
} finally { await browser.close(); }
