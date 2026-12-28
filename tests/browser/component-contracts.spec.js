import {test,expect} from '@playwright/test';

test('theme export rejects browser-invalid shadow blur and recovers with a valid negative spread',async({page})=>{
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto('/#effects');
  expect(await page.evaluate(()=>CSS.supports('box-shadow','0 2px -6px rgba(0,0,0,.2)'))).toBe(false);
  for (const field of ['hoverShadow','focusShadow']) {
    const panel=page.locator('#theme-hover-and-focus-effects');
    if ((await panel.getAttribute('open'))===null) await panel.locator('summary').click();
    await page.locator(`#${field}`).selectOption('custom');
    await page.locator(`#${field}-custom`).fill('0 2px -6px rgba(0,0,0,.2)');
    const failed=page.waitForResponse(response=>response.url().includes('/theme') && response.request().method()==='POST');
    await page.getByRole('button',{name:'Update theme',exact:true}).click();
    expect((await failed).status()).toBe(422);
    await expect(page.locator(`#${field}-custom`)).toHaveAttribute('aria-invalid','true');
    await expect(page.locator(`#${field}-custom`)).toHaveValue('0 2px -6px rgba(0,0,0,.2)');
    await expect(page.locator('a[download="agentic-theme.css"]')).toHaveCount(0);
    await page.locator(`#${field}-custom`).fill('0 2px 6px -4px rgba(0,0,0,.2)');
    const recovered=page.waitForResponse(response=>response.url().includes('/theme') && response.request().method()==='POST');
    await page.getByRole('button',{name:'Update theme',exact:true}).click();
    expect((await recovered).status()).toBe(200);
    await expect(page.locator('a[download="agentic-theme.css"]')).toHaveAttribute('href',/data:text\/css/);
    await expect(page.locator('#theme-css-output')).toContainText('0 2px 6px -4px rgba(0,0,0,.2)');
  }
  expect(errors).toEqual([]);
});
