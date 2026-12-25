import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const fixtureUrl=`http://127.0.0.1:${process.env.A11Y_FIXTURE_PORT || 4382}/semantics`;
async function assertDomRelationships(page) {
  const issues=await page.evaluate(()=>{
    const issues=[],ids=new Map();
    for(const element of document.querySelectorAll('[id]')) {
      if(ids.has(element.id)) issues.push(`Duplicate id: ${element.id}`);
      ids.set(element.id,element);
    }
    for(const element of document.querySelectorAll('[aria-labelledby],[aria-describedby],[aria-controls]')) {
      for(const attribute of ['aria-labelledby','aria-describedby','aria-controls']) {
        for(const id of (element.getAttribute(attribute)||'').split(/\s+/).filter(Boolean)) if(!ids.has(id)) issues.push(`Missing ${attribute} target: ${id}`);
      }
    }
    for(const label of document.querySelectorAll('label[for]')) if(!label.control) issues.push(`Unassociated label: ${label.htmlFor}`);
    for(const element of document.querySelectorAll('[tabindex]')) if(element.tabIndex>0) issues.push(`Positive tabindex: ${element.outerHTML}`);
    if(document.querySelectorAll('main').length!==1) issues.push('Expected one main element');
    if(document.querySelectorAll('h1').length!==1) issues.push('Expected one page heading');
    return issues;
  });
  expect(issues).toEqual([]);
}
async function assertShell(page) {
  await expect(page.getByRole('banner')).toHaveCount(1);
  await expect(page.getByRole('main')).toHaveCount(1);
  await expect(page.getByRole('contentinfo')).toHaveCount(1);
  await expect(page.getByRole('navigation',{name:'On this page'})).toHaveCount(1);
  await expect(page.getByRole('region',{name:'Agent implementation message',exact:true})).toHaveCount(1);
  await assertDomRelationships(page);
}
async function scan(page) {
  const result=await new AxeBuilder({page}).analyze();
  expect(result.violations.map(({id,nodes})=>({id,targets:nodes.map(n=>n.target)}))).toEqual([]);
}

test('Studio exposes document landmarks, named scroll regions and current category state',async({page})=>{
  await page.goto('/');
  await assertShell(page);
  await page.getByText('Show foundation CSS',{exact:true}).click();
  await expect(page.getByRole('region',{name:'Generated CSS custom properties',exact:true})).toBeVisible();
  const original=page.getByRole('radio',{name:'Color',exact:true});
  for(const name of ['Spacing','Typography','Effects','Layout','Layers','Motion','Color']) {
    await page.getByRole('radio',{name,exact:true}).check();
    await expect(page.getByRole('radio',{name,exact:true})).toBeChecked();
    expect(await page.locator('[name=foundation-category]:checked').count()).toBe(1);
    await assertDomRelationships(page);
  }
  await page.getByRole('radio',{name:'Spacing',exact:true}).check();
  await expect(original).not.toBeChecked();
  // The attribute records the initial default; :checked/property is live state.
  await expect(original).toHaveAttribute('checked','');
  await expect(page.getByRole('form',{name:'Theme settings',exact:true})).toBeVisible();
  await page.locator('#gap').selectOption('custom');
  await page.locator('#gap-custom').fill('99');
  await expect(page.locator('#gap-custom')).toHaveAttribute('aria-invalid','true');
  await assertDomRelationships(page);
  await scan(page);
});

test('theme error pages preserve names, relationships and native form data',async({page})=>{
  await page.goto('/');
  await page.getByRole('radio',{name:'Spacing',exact:true}).check();
  await page.locator('#theme-spacing > summary').click();
  const form=page.getByRole('form',{name:'Theme settings',exact:true});
  await page.locator('#spacing-1').selectOption('0');
  expect(await form.evaluate(el=>new FormData(el).get('spacing-1'))).toBe('0');
  await form.getByRole('button',{name:'Update theme',exact:true}).click();
  await expect(page).toHaveTitle(/Check theme/);
  await expect(page.locator('[data-error-summary]')).toBeFocused();
  await assertShell(page);
  await expect(page.getByRole('form',{name:'Theme settings',exact:true})).toBeVisible();
  await page.getByText('Show theme CSS',{exact:true}).click();
  await expect(page.getByRole('region',{name:'Generated theme CSS',exact:true})).toBeVisible();
  await scan(page);
});

test.describe('JavaScript-disabled semantic structure',()=>{
  test.use({javaScriptEnabled:false});
  test('native forms and fragment destinations remain valid after rejection and recovery',async({page})=>{
    await page.goto('/');
    await assertShell(page);
    const form=page.getByRole('form',{name:'Foundation settings',exact:true});
    await expect(form).toBeVisible();
    await expect(page.getByRole('form',{name:'Theme settings',exact:true})).toBeVisible();
    await page.locator('#configuration details').filter({has:page.locator('#gap')}).locator('summary').click();
    await page.locator('#gap').selectOption('custom');
    await page.locator('#gap-custom').fill('99');
    expect(await form.evaluate(el=>new FormData(el).get('gap-custom'))).toBe('99');
    await form.getByRole('button',{name:'Update values',exact:true}).click();
    await expect(page).toHaveTitle(/Check foundation/);
    await assertShell(page);
    const broken=await page.locator('nav a[href^="#"]').evaluateAll(links=>links.filter(link=>!document.getElementById(link.hash.slice(1))).map(link=>link.hash));
    expect(broken).toEqual([]);
    await expect(page.locator('#exports')).toContainText(/correct|unavailable/i);
    await expect(page.locator('#exports a[download]')).toHaveCount(0);
    await page.locator('#gap-custom').fill('18');
    await page.getByRole('button',{name:'Update values',exact:true}).click();
    await expect(page).toHaveTitle(/Foundation updated/);
    await assertShell(page);
    await page.locator('#preview summary:visible').filter({hasText:'Show foundation CSS'}).click();
    await expect(page.getByRole('region',{name:'Generated foundation CSS',exact:true})).toBeVisible();
    await expect(page.locator('#exports a[download]')).toHaveCount(2);
  });
});

test('layout primitives honor ordinary hidden without revealing focusable descendants',async({page})=>{
  await page.goto(fixtureUrl);
  await expect(page.getByRole('form',{name:'Semantic profile',exact:true})).toBeVisible();
  for(const width of [320,1280]) {
    await page.setViewportSize({width,height:800});
    for(let i=0;i<4;i++) {
      const wrapper=page.locator(`#hidden-${i}`),button=wrapper.locator('button');
      await expect(wrapper).toHaveAttribute('hidden','');
      await expect(wrapper).toBeHidden();
      expect(await wrapper.evaluate(el=>el.getClientRects().length)).toBe(0);
      await expect(page.getByRole('button',{name:`Hidden action ${i}`,exact:true})).toHaveCount(0);
      await button.focus();
      await expect(button).not.toBeFocused();
    }
  }
  await expect(page.getByRole('button',{name:'Hidden Vue action'})).toHaveCount(0);
  await page.getByRole('button',{name:'Archive project',exact:true}).waitFor();
  await expect(page.locator('#referenced-hidden-name')).toBeHidden();
  const native=await page.locator('#until-found-native').evaluate(el=>({supported:el.hidden==='until-found',display:getComputedStyle(el).display,visibility:getComputedStyle(el).contentVisibility}));
  const box=await page.locator('#until-found-box').evaluate(el=>({display:getComputedStyle(el).display,visibility:getComputedStyle(el).contentVisibility}));
  if(native.supported && native.display!=='none') {expect(box.display).not.toBe('none');expect(box.visibility).toBe(native.visibility);}
  await assertDomRelationships(page);
});

test('inert and aria-hidden preserve their distinct native effects',async({page,browserName})=>{
  await page.goto(fixtureUrl);
  const inert=page.locator('#inert-stack');
  await expect(inert).toBeVisible();
  await expect(inert).toHaveAttribute('inert','');
  const button=inert.locator('button');await button.focus();await expect(button).not.toBeFocused();
  // Role locators compute DOM semantics and currently include inert descendants.
  // Native input behavior and the engine AX tree are separate evidence.
  await expect(button.click({trial:true,timeout:500})).rejects.toThrow();
  const vueButton=page.locator('#vue-root [inert] button');
  await expect(vueButton).toHaveText('Inert Vue action');
  await vueButton.focus();await expect(vueButton).not.toBeFocused();
  await expect(page.getByText('Decorative sample text',{exact:true})).toBeVisible();
  const snapshot=await page.getByRole('main').ariaSnapshot();
  expect(snapshot).not.toContain('Decorative sample text');
  expect(snapshot).not.toContain('Hidden action');
  if(browserName==='chromium') {
    const session=await page.context().newCDPSession(page);
    const {nodes}=await session.send('Accessibility.getFullAXTree');
    const exposedNames=nodes.filter(node=>!node.ignored).map(node=>node.name?.value||'');
    expect(exposedNames).not.toContain('Inert action');
    expect(exposedNames).not.toContain('Inert Vue action');
    expect(exposedNames).not.toContain('Decorative sample text');
    await session.detach();
  }
  await page.getByRole('button',{name:'Enable protected actions'}).click();
  await expect(inert).not.toHaveAttribute('inert');
  await button.focus();await expect(button).toBeFocused();
  await button.click();
  await expect(page.locator('#semantic-result')).toHaveText('Protected action activated');
  await scan(page);
});

test('Box logical padding follows CSS writing axes and source order stays meaningful',async({page})=>{
  await page.goto(fixtureUrl);
  await expect(page.locator('#logical-vertical-rl')).toBeVisible();
  for(const id of ['logical-horizontal-tb','logical-vertical-rl']) {
    for(const dir of ['ltr','rtl']) {
      const box=page.locator(`#${id}`);await box.evaluate((el,dir)=>{el.dir=dir;},dir);
      const style=await box.evaluate(el=>({inline:getComputedStyle(el).paddingInlineStart,block:getComputedStyle(el).paddingBlockStart,authored:el.style.paddingInline}));
      expect(style).toEqual({inline:'4px',block:'16px',authored:''});
    }
  }
  for(const width of [320,1280]) {
    await page.setViewportSize({width,height:800});
    expect(await page.locator('#semantic-order > li').allTextContents()).toEqual(['First step','Second step']);
    expect(await page.locator('#semantic-order').evaluate(el=>getComputedStyle(el).flexDirection)).toBe(width<900?'column':'row');
  }
});

test('React and Vue preserve live field state and native submission semantics',async({page})=>{
  await page.goto(fixtureUrl);
  const form=page.getByRole('form',{name:'Semantic profile',exact:true}),input=page.getByRole('textbox',{name:'Display name',exact:true});
  await expect(input).toHaveAccessibleDescription('Use a recognizable name.');
  await input.fill('Changed name');
  await expect(input).toHaveValue('Changed name');
  await expect(input).toHaveAttribute('value','Initial name');
  const alerts=page.getByRole('checkbox',{name:'Email alerts'});await alerts.uncheck();
  await expect(alerts).not.toBeChecked();await expect(alerts).toHaveAttribute('checked','');
  await expect(page.getByRole('textbox',{name:'Disabled note'})).toBeDisabled();
  expect(await form.evaluate(el=>Object.fromEntries(new FormData(el)))).toEqual({displayName:'Changed name'});
  await form.getByRole('button',{name:'Save semantic profile'}).click();
  await expect(page.locator('#semantic-result')).toHaveText('Changed name; alerts off');
  await expect(input).toHaveValue('Changed name');
  const vue=page.getByRole('form',{name:'Vue semantic profile',exact:true});
  await expect(vue.getByRole('textbox',{name:'Nickname'})).toHaveAccessibleDescription('Use a short name.');
  await vue.getByRole('textbox',{name:'Nickname'}).fill('Updated Vue');
  await vue.getByRole('button',{name:'Save Vue profile'}).click();
  await expect(page.locator('#vue-semantic-result')).toHaveText('Updated Vue');
  await expect(vue.getByRole('textbox',{name:'Nickname'})).toHaveValue('Updated Vue');
  await vue.getByRole('checkbox',{name:'Preview enabled'}).check();
  await expect(vue.getByRole('checkbox',{name:'Preview enabled'})).toBeChecked();
  await assertDomRelationships(page);
});
