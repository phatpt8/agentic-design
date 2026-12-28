import {test,expect} from '@playwright/test';

test('an older copy failure cannot replace selection or publish after a newer target succeeds',async({page})=>{
  await page.addInitScript(()=>{
    window.pendingLibraryCopies=[];
    Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:()=>
      new Promise((resolve,reject)=>window.pendingLibraryCopies.push({resolve,reject}))}});
  });
  await page.goto('/components/content-section/');
  const copies=page.locator('.copy-component-code');
  const firstStatus=copies.nth(0).locator('xpath=following-sibling::span');
  const secondStatus=copies.nth(1).locator('xpath=following-sibling::span');
  await copies.nth(0).click();
  await copies.nth(1).click();
  await page.evaluate(()=>window.pendingLibraryCopies[1].resolve());
  await expect(secondStatus).toHaveText('Copied.');
  const selection=await page.evaluate(()=>window.getSelection().toString());
  await page.evaluate(()=>window.pendingLibraryCopies[0].reject(new Error('An older request was denied')));
  // Wait for the settled promise's callback and any status publication task.
  await page.evaluate(()=>new Promise(resolve=>setTimeout(resolve,0)));
  await expect(firstStatus).toHaveText('');
  expect(await page.evaluate(()=>window.getSelection().toString())).toBe(selection);
  await expect(secondStatus).toHaveText('Copied.');
});

test('submit validates category again when a programmatic update has not dispatched change',async({page})=>{
  await page.goto('/components/');
  await page.locator('#component-category').selectOption('actions-input');
  await page.locator('#component-choice').selectOption('./inputs-field-group/');
  await expect(page.getByRole('button',{name:'Show component'})).toBeEnabled();
  await page.evaluate(()=>{
    document.querySelector('#component-category').value='display-content';
    document.querySelector('#component-picker').dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));
  });
  await expect(page.locator('#component-choice')).toHaveValue('');
  await expect(page.getByRole('button',{name:'Show component'})).toBeDisabled();
  await expect(page).toHaveURL(/\/components\/$/);
});
