import {test,expect} from '@playwright/test';

const copy='[data-copy-target="token-output"]';
const status=`${copy} + .copy-status`;
async function clipboard(page) {
  await page.addInitScript(()=>{
    window.__studioCopies=[];
    Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:text=>new Promise((resolve,reject)=>{
      window.__studioCopies.push({text,resolve,reject});
    })}});
  });
}
async function settle(page,index,success) {
  await page.evaluate(async({index,success})=>{
    const pending=window.__studioCopies[index];
    if(success) pending.resolve();else pending.reject(new Error('Test clipboard rejection'));
    await Promise.resolve();
  },{index,success});
}

test('invalid drafts suppress a pending copy success and keep every foundation export blocked',async({page})=>{
  await clipboard(page);await page.goto('/#spacing');
  await page.getByText('Show foundation CSS',{exact:true}).click();
  const before=await page.locator('#token-output').textContent();
  await page.locator(copy).click();
  await page.locator('#gap').selectOption('custom');
  await page.locator('#gap-custom').fill('100');
  await settle(page,0,true);
  await expect(page.locator(status)).toHaveText('');
  await expect(page.locator('#gap-custom')).toHaveAttribute('aria-invalid','true');
  for(const control of ['#export-json','#export-css',copy])await expect(page.locator(control)).toBeDisabled();
  await expect(page.locator('#token-output')).toHaveText(before);
  await page.getByRole('radio',{name:'Color',exact:true}).check();
  for(const control of ['#export-json','#export-css',copy])await expect(page.locator(control)).toBeDisabled();
  await page.locator('#reset').click();
  for(const control of ['#export-json','#export-css',copy])await expect(page.locator(control)).toBeEnabled();
});

test('a rejected old copy never selects changed output or steals focus from the edit',async({page})=>{
  await clipboard(page);await page.goto('/');
  await page.getByText('Show foundation CSS',{exact:true}).click();
  await page.locator(copy).click();
  await page.locator('#accent-custom').fill('#1976d2');
  await settle(page,0,false);
  await expect(page.locator(status)).toHaveText('');
  await expect(page.locator('#accent-custom')).toBeFocused();
  await expect(page.locator('#token-output')).toContainText('#1976d2');
  expect(await page.evaluate(()=>getSelection().toString())).toBe('');
});

test('a late first copy rejection cannot replace a newer copy success',async({page})=>{
  await clipboard(page);await page.goto('/');
  await page.getByText('Show foundation CSS',{exact:true}).click();
  await page.locator(copy).click();await page.locator(copy).click();
  await settle(page,1,true);
  await expect(page.locator(status)).toHaveText('Copied.');
  await settle(page,0,false);
  await expect(page.locator(status)).toHaveText('Copied.');
  expect(await page.evaluate(()=>getSelection().toString())).toBe('');
});

test('a pending color copy cannot report an old hex value as the current one',async({page})=>{
  await clipboard(page);await page.goto('/');
  await page.locator('[data-copy-color="accent"]').click();
  await page.locator('#accent-custom').fill('#1976d2');
  await settle(page,0,true);
  await expect(page.locator('#accent-copy-status')).toHaveText('');
  await expect(page.locator('#accent-custom')).toHaveValue('#1976d2');
});

test('reset clears completed copy feedback when it replaces the copied foundation values',async({page})=>{
  await clipboard(page);await page.goto('/');
  await page.locator('#accent-custom').fill('#1976d2');
  await page.getByText('Show foundation CSS',{exact:true}).click();
  await page.locator(copy).click();await settle(page,0,true);
  await expect(page.locator(status)).toHaveText('Copied.');
  await page.locator('#reset').click();
  await expect(page.locator(status)).toHaveText('');
  await expect(page.locator('#token-output')).toContainText('#596e53');
});

test('storage failure keeps the accepted preview usable and reports that it was not saved',async({page})=>{
  await page.addInitScript(()=>{Storage.prototype.setItem=function(){throw new DOMException('Test quota exceeded','QuotaExceededError');};});
  await page.goto('/');
  await page.locator('#accent-custom').fill('#1976d2');
  await expect(page.locator('#token-output')).toContainText('#1976d2');
  await expect(page.locator('.status')).toContainText('not saved');
  for(const control of ['#export-json','#export-css',copy])await expect(page.locator(control)).toBeEnabled();
});
