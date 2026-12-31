import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

async function scan(page) {
  const results = await new AxeBuilder({page}).analyze();
  expect(results.violations.map(({id,nodes})=>({id,targets:nodes.map(n=>n.target)}))).toEqual([]);
}
async function reflow(page) {
  await page.setViewportSize({width:320,height:800});
  // Synchronous layout reads also work in script-disabled Firefox documents.
  await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth)).toBe(true);
}
// macOS WebKit follows Safari's default Option-Tab policy for all controls.
const tabKey = (browserName, reverse=false) => `${process.platform==='darwin' && browserName==='webkit' ? 'Alt+' : ''}${reverse ? 'Shift+' : ''}Tab`;
async function prepareClipboard(page,context,browserName) {
  if(browserName==='chromium') {
    await context.grantPermissions(['clipboard-read','clipboard-write']);
    return true;
  }
  await page.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async()=>{throw new DOMException('Denied for fallback test','NotAllowedError');}}}));
  return false;
}
async function selectCustom(page,key) {
  await page.locator(`#${key}`).selectOption('custom');
  return page.locator(`#${key}-custom`);
}

test('Studio skip link, category keys, descriptions and output are usable by keyboard',async({page,browserName})=>{
  const errors=[]; page.on('pageerror',error=>errors.push(error.message));
  await page.goto('/');
  await page.keyboard.press(tabKey(browserName));
  await expect(page.getByRole('link',{name:'Skip to main content'})).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#main')).toBeFocused();
  await page.getByRole('radio',{name:'Color',exact:true}).focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('radio',{name:'Spacing',exact:true})).toBeChecked();
  await expect(page.getByRole('radio',{name:'Spacing',exact:true})).toBeFocused();
  await expect(page.locator('#gap')).toHaveAccessibleName('Content spacing');
  await expect(page.locator('#gap')).toHaveAccessibleDescription(/Padding inside cards/);
  await page.getByRole('link',{name:'Typography',exact:true}).click();
  await expect(page.getByRole('heading',{name:'Typography',exact:true})).toBeFocused();
  await page.getByRole('link',{name:'Token output',exact:true}).click();
  await page.getByText('Show foundation CSS',{exact:true}).click();
  await expect(page.locator('pre[aria-label="Generated CSS custom properties"]')).toBeVisible();
  await scan(page);
  expect(errors).toEqual([]);
});

test('invalid drafts have linked feedback, survive category changes and block stale exports',async({page})=>{
  await page.goto('/#spacing');
  const input=await selectCustom(page,'gap');
  await input.fill('');
  await expect(input).toHaveAttribute('aria-invalid','true');
  await expect(input).toHaveAccessibleDescription(/Enter content spacing between 8 and 32px/);
  await expect(page.getByRole('button',{name:'Export tokens JSON'})).toBeDisabled();
  await expect(page.locator('.status')).toContainText('Invalid edits are not saved');
  await scan(page);
  await page.getByRole('radio',{name:'Motion',exact:true}).check();
  await expect(page.getByRole('button',{name:'Export CSS',exact:true})).toBeDisabled();
  await page.getByRole('button',{name:'Fix content spacing'}).click();
  await expect(page.locator('#gap-custom')).toBeFocused();
  await expect(page.locator('#gap-custom')).toHaveValue('');
  await page.locator('#gap-custom').fill('99');
  await expect(page.locator('#gap-custom')).toHaveAttribute('aria-invalid','true');
  await page.locator('#gap-custom').fill('18');
  await expect(page.locator('#gap-custom')).not.toHaveAttribute('aria-invalid');
  await expect(page.getByRole('button',{name:'Export CSS',exact:true})).toBeEnabled();
  await expect(page.locator('#token-output')).toContainText('--ad-space-base: 18px');
  const downloaded=page.waitForEvent('download');
  await page.getByRole('button',{name:'Export tokens JSON'}).click();
  expect((await downloaded).suggestedFilename()).toBe('foundation.tokens.json');
  await scan(page);
});

test('switching back to a preset clears hidden custom errors; reset keeps focus',async({page})=>{
  await page.goto('/#effects');
  await (await selectCustom(page,'elevation')).fill('1.5');
  await expect(page.locator('#elevation-custom')).toHaveAttribute('aria-invalid','true');
  await page.locator('#elevation').selectOption('2');
  await expect(page.getByRole('button',{name:'Export CSS',exact:true})).toBeEnabled();
  await page.getByRole('button',{name:'Reset defaults'}).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button',{name:'Reset defaults'})).toBeFocused();
  await expect(page.locator('.status')).toContainText('Defaults restored');
});

test('authored low-contrast pairs are explained without changing values',async({page})=>{
  await page.goto('/');
  await page.locator('#text-custom').fill('#ffffff');
  await expect(page.locator('#contrast-results')).toContainText('Text on surface: 1.00:1 — below');
  await expect(page.locator('#token-output')).toContainText('--ad-color-text: #ffffff');
  // Studio chrome stays readable even when the authored pair fails.
  await scan(page);
  await page.getByRole('button',{name:'Reset defaults'}).click();
  await expect(page.locator('#contrast-results')).not.toContainText('below');
});

test('Studio reflows with text spacing, enlarged text, forced colors and reduced motion',async({page})=>{
  await page.goto('/');
  await page.addStyleTag({content:'html{font-size:200%}*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-block-end:2em!important}'});
  await reflow(page);
  await page.getByRole('link',{name:'Skip to main content'}).focus();
  const ring=await page.getByRole('link',{name:'Skip to main content'}).evaluate(el=>({width:getComputedStyle(el).outlineWidth,style:getComputedStyle(el).outlineStyle}));
  expect(ring.style).not.toBe('none'); expect(parseFloat(ring.width)).toBeGreaterThanOrEqual(2);
  await page.emulateMedia({forcedColors:'active',reducedMotion:'reduce'});
  expect(await page.evaluate(()=>matchMedia('(forced-colors:active)').matches)).toBe(true);
  const style=await page.getByRole('button',{name:'Reset defaults'}).evaluate(el=>({border:getComputedStyle(el).borderTopStyle,motion:getComputedStyle(el).transitionDuration}));
  expect(style.border).not.toBe('none'); expect(style.motion).toBe('0s');
});

test('theme server errors identify fields, retain values, focus summary and recover',async({page})=>{
  await page.goto('/');
  await page.getByRole('radio',{name:'Spacing',exact:true}).check();
  await page.locator('#theme-spacing > summary').click();
  await page.locator('#spacing-1').selectOption('0');
  await page.getByRole('button',{name:'Update theme',exact:true}).click();
  await expect(page).toHaveTitle(/Check.*theme/i);
  const summary=page.locator('[data-error-summary]');
  await expect(summary).toBeFocused();
  await expect(summary).toContainText(/increase/i);
  await expect(page.locator('#spacing-1')).toHaveValue('0');
  await expect(page.locator('#spacing-1')).toHaveAttribute('aria-invalid','true');
  await expect(page.locator('#spacing-1')).toHaveAccessibleDescription(/increase/i);
  await summary.getByRole('link',{name:/Spacing 8 token/}).click();
  await expect(page.locator('#spacing-1')).toBeFocused();
  await scan(page);
  await page.locator('#spacing-1').selectOption('8');
  await page.getByRole('button',{name:'Update theme',exact:true}).click();
  await expect(page.getByRole('status').filter({hasText:'Theme values updated'})).toBeVisible();
  await expect(page.locator('[data-error-summary]')).toHaveCount(0);
});

test.describe('JavaScript-disabled Studio',()=>{
  test.use({javaScriptEnabled:false});
  test('foundation failures preserve an editable form, identify errors and recover',async({page})=>{
    await page.goto('/');
    const group=page.locator('#configuration details').filter({has:page.locator('#gap')});
    await group.locator('summary').click();
    await (await selectCustom(page,'gap')).fill('99');
    await page.getByRole('button',{name:'Update values',exact:true}).click();
    await expect(page).toHaveTitle(/Check.*foundation/i);
    await expect(page.locator('[data-error-summary]')).toContainText(/spacing/i);
    await expect(page.locator('#gap-custom')).toBeVisible();
    await expect(page.locator('#gap-custom')).toHaveValue('99');
    await expect(page.locator('#gap-custom')).toHaveAttribute('aria-invalid','true');
    await expect(page.locator('#gap-custom')).toHaveAccessibleDescription(/8.*32/);
    await page.locator('#gap-custom').fill('18');
    await page.getByRole('button',{name:'Update values',exact:true}).click();
    await expect(page.getByRole('status').filter({hasText:'Values updated'})).toBeVisible();
    await page.locator('#preview summary:visible').filter({hasText:'Show foundation CSS'}).click();
    await expect(page.locator('pre[aria-label="Generated foundation CSS"]')).toHaveAttribute('tabindex','0');
    await expect(page.locator('pre[aria-label="Generated foundation CSS"]')).toContainText('18px');
    await reflow(page);
  });
  test('theme errors are discoverable without scripts and all controls keep labels',async({page})=>{
    await page.goto('/');
    await page.locator('#theme-spacing > summary').click();
    await page.locator('#spacing-1').selectOption('0');
    await page.getByRole('button',{name:'Update theme',exact:true}).click();
    await expect(page.locator('[data-error-summary]')).toBeVisible();
    await expect(page.locator('#spacing-1')).toHaveAccessibleDescription(/increase/i);
    await expect(page.locator('#spacing-1')).toBeVisible();
    await reflow(page);
  });
});

test('React and Vue output preserve names, events, disabled behavior and forwarded focus refs',async({page,browserName})=>{
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.goto(`http://127.0.0.1:${process.env.A11Y_FIXTURE_PORT || 4382}`);
  await expect(page.getByRole('region',{name:'React foundation'})).toBeVisible();
  await expect(page.getByRole('region',{name:'Vue foundation'})).toBeVisible();
  await expect(page.getByRole('textbox',{name:'Display name'})).toHaveAccessibleDescription('Use the name your teammates recognize.');
  await page.getByRole('textbox',{name:'Display name'}).focus();
  await page.keyboard.press(tabKey(browserName)); await expect(page.getByRole('button',{name:'Focus save'})).toBeFocused();
  await page.keyboard.press(tabKey(browserName)); await expect(page.getByRole('button',{name:'Save profile'})).toBeFocused();
  await page.keyboard.press('Enter'); await expect(page.getByRole('status')).toHaveText('Profile saved.');
  await page.keyboard.press(tabKey(browserName)); await expect(page.getByRole('button',{name:'Enable preview'})).toBeFocused();
  await page.keyboard.press('Space'); await expect(page.getByRole('button',{name:'Enable preview'})).toHaveAttribute('aria-pressed','true');
  await page.getByRole('button',{name:'Focus save'}).click(); await expect(page.getByRole('button',{name:'Save profile'})).toBeFocused();
  await expect(page.getByRole('button',{name:'Unavailable action'})).toBeDisabled();
  await scan(page);
  await reflow(page);
  await page.evaluate(()=>{document.documentElement.dir='rtl';});
  await page.addStyleTag({content:'html{font-size:200%}*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}'});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.emulateMedia({forcedColors:'active'});
  await page.keyboard.press(tabKey(browserName));
  await page.keyboard.press(tabKey(browserName,true));
  await expect(page.getByRole('button',{name:'Save profile'})).toBeFocused();
  expect(await page.getByRole('button',{name:'Save profile'}).evaluate(el=>getComputedStyle(el).outlineStyle)).not.toBe('none');
  expect(errors).toEqual([]);
});

test('standalone layout example has an operable destination and no scan violations',async({page})=>{
  await page.goto(`http://127.0.0.1:${process.env.A11Y_FIXTURE_PORT || 4382}/example`);
  await page.getByRole('link',{name:'View next steps'}).click();
  await expect(page.getByRole('heading',{name:'Next steps'})).toBeFocused();
  await scan(page); await reflow(page);
});


test('expanded controls retain names, sufficient boundaries and narrow-screen reflow',async({page})=>{
  await page.goto('/');
  for (const category of ['Spacing','Layout','Layers','Effects']) {
    await page.getByRole('radio',{name:category,exact:true}).check();
    for (const summary of await page.locator('#theme > form > details:not([hidden]) > summary').all()) { if (!(await summary.locator('..').evaluate(el=>el.open))) await summary.click(); }
  }
  await page.getByRole('radio',{name:'Spacing',exact:true}).check();
  await scan(page);
  const colors=await page.locator('#spacing-0').evaluate(el=>({border:getComputedStyle(el).borderTopColor,background:getComputedStyle(el).backgroundColor}));
  function luminance(color){const c=color.match(/[\d.]+/g).slice(0,3).map(Number).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;});return c[0]*.2126+c[1]*.7152+c[2]*.0722;}
  const a=luminance(colors.border),b=luminance(colors.background);
  expect((Math.max(a,b)+.05)/(Math.min(a,b)+.05)).toBeGreaterThanOrEqual(3);
  await reflow(page);
  await page.addStyleTag({content:'html{font-size:200%}*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-block-end:2em!important}'});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});


test('color picker, hex editing and copy stay synchronized',async({page,context,browserName})=>{
  const realClipboard=await prepareClipboard(page,context,browserName);
  await page.goto('/#color');
  const hex=page.locator('#accent-custom');
  await hex.fill('#d72d52');
  await expect(page.locator('#accent-picker')).toHaveValue('#d72d52');
  await expect(page.locator('#token-output')).toContainText('--ad-color-primary: #d72d52');
  await page.getByRole('button',{name:'Copy Primary color hex value'}).click();
  if(realClipboard) {
    await expect(page.locator('#accent-copy-status')).toHaveText('Hex value copied.');
    expect(await page.evaluate(()=>navigator.clipboard.readText())).toBe('#d72d52');
  } else {
    await expect(page.locator('#accent-copy-status')).toContainText('Copy unavailable');
    await expect(hex).toBeFocused();
    expect(await hex.evaluate(el=>el.value.slice(el.selectionStart,el.selectionEnd))).toBe('#d72d52');
  }
  await hex.fill('#bad');
  await expect(hex).toHaveAttribute('aria-invalid','true');
  await expect(page.getByRole('button',{name:'Export CSS',exact:true})).toBeDisabled();
  await page.locator('#accent-picker').fill('#596e53');
  await expect(hex).toHaveValue('#596e53');
  await expect(page.getByRole('button',{name:'Export CSS',exact:true})).toBeEnabled();
  await scan(page);
});

test.describe('JavaScript-disabled color editing',()=>{
  test.use({javaScriptEnabled:false});
  test('color picker submits without JavaScript and provides selectable hex',async({page})=>{
  await page.goto('/');
  await page.getByText('Color',{exact:true}).last().click();
  await page.locator('#accent').fill('#d72d52');
  await page.getByRole('button',{name:'Update values'}).click();
  await expect(page).toHaveURL(/\/configure/);
  await page.getByText('Color',{exact:true}).last().click();
  await expect(page.locator('#accent-hex')).toHaveValue('#d72d52');
  await expect(page.locator('#accent-hex')).toHaveAttribute('readonly','');
  });
});


test('color hex drafts keep labels and error feedback without corrupting exports',async({page})=>{
  await page.goto('/');
  await expect(page.locator('#text-picker')).toHaveAccessibleName('Text color');
  const hex=page.getByRole('textbox',{name:'Text color hex value',exact:true});
  await hex.fill('#no');
  await expect(hex).toHaveAttribute('aria-invalid','true');
  await expect(hex).toHaveAccessibleDescription(/six digits/);
  await expect(page.getByRole('button',{name:'Export CSS',exact:true})).toBeDisabled();
  await page.getByRole('radio',{name:'Motion',exact:true}).check();
  await page.getByRole('button',{name:'Fix text color',exact:true}).click();
  await expect(hex).toBeFocused();
  await expect(hex).toHaveValue('#no');
  await hex.fill('#202a24');
  await expect(hex).not.toHaveAttribute('aria-invalid');
  await expect(page.getByRole('button',{name:'Export CSS',exact:true})).toBeEnabled();
  await expect(page.getByRole('button',{name:'Copy Text color hex value'})).toBeVisible();
  await scan(page);
});


test('non-color edits do not recreate or reannounce unchanged contrast results',async({page})=>{
  await page.goto('/#spacing');
  await page.locator('#contrast-results').evaluate(el=>{
    globalThis.contrastMutations=0;
    new MutationObserver(records=>{globalThis.contrastMutations+=records.length;}).observe(el,{childList:true,subtree:true,characterData:true});
  });
  await (await selectCustom(page,'gap')).fill('18');
  await expect(page.locator('#token-output')).toContainText('--ad-space-base: 18px');
  expect(await page.evaluate(()=>globalThis.contrastMutations)).toBe(0);
});


test('foundation categories keep theme controls in the main panel and output in the preview',async({page})=>{
  await page.goto('/');
  await expect(page.getByRole('heading',{name:'Default theme',exact:true})).toHaveCount(0);
  await expect(page.locator('#configuration #theme')).toHaveCount(1);
  await expect(page.locator('#preview #theme-output-title')).toHaveCount(1);
  await page.getByRole('radio',{name:'Spacing',exact:true}).check();
  await expect(page.locator('#theme-spacing')).toBeVisible();
  await expect(page.locator('#theme-breakpoints')).toBeHidden();
  await page.getByRole('radio',{name:'Layout',exact:true}).check();
  await expect(page.locator('#theme-breakpoints')).toBeVisible();
  await page.getByRole('radio',{name:'Layers',exact:true}).check();
  await expect(page.locator('#theme-layer-order')).toBeVisible();
  await page.getByRole('radio',{name:'Effects',exact:true}).check();
  await expect(page.locator('#theme-hover-and-focus-effects')).toBeVisible();
  await page.getByRole('radio',{name:'Color',exact:true}).check();
  await page.locator('#accent-custom').fill('#d72d52');
  expect(await page.locator('.swatch-primary').evaluate(el=>getComputedStyle(el).backgroundColor)).toBe('rgb(215, 45, 82)');
  await scan(page);
});

test('preview provides copyable CSS and a component-specific agent message',async({page,context,browserName})=>{
  const realClipboard=await prepareClipboard(page,context,browserName);
  await page.goto('/');
  await expect(page.locator('#preview-html button')).toBeDisabled();
  await expect(page.locator('#preview-js button')).toBeDisabled();
  await page.getByText('Show foundation CSS',{exact:true}).click();
  await page.getByRole('button',{name:'Copy foundation CSS'}).click();
  if(realClipboard) expect(await page.evaluate(()=>navigator.clipboard.readText())).toContain('--ad-color-primary: #596e53');
  else {
    await expect(page.getByRole('status').filter({hasText:'Copy unavailable'})).toBeVisible();
    expect(await page.evaluate(()=>getSelection().toString())).toContain('--ad-color-primary: #596e53');
  }
  await page.getByLabel('Component',{exact:true}).selectOption('grid');
  await expect(page.locator('#agent-message')).toContainText('docs/components/layout/grid.md');
  await page.getByRole('button',{name:'Copy agent message'}).click();
  if(realClipboard) expect(await page.evaluate(()=>navigator.clipboard.readText())).toContain('Implement the Grid component');
  else expect(await page.evaluate(()=>getSelection().toString())).toContain('Implement the Grid component');
  await scan(page);
});

for(const failure of ['denied','unavailable']) {
  test(`copy fallback remains usable when clipboard is ${failure}`,async({page})=>{
    await page.addInitScript(mode=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:mode==='unavailable' ? undefined : {writeText:async()=>{throw new DOMException('Denied','NotAllowedError');}}}),failure);
    await page.goto('/');
    const hex=page.locator('#accent-custom');
    await page.getByRole('button',{name:'Copy Primary color hex value'}).click();
    await expect(page.locator('#accent-copy-status')).toContainText('Copy unavailable');
    await expect(hex).toBeFocused();
    expect(await hex.evaluate(el=>el.value.slice(el.selectionStart,el.selectionEnd))).toBe('#596e53');
    await page.getByText('Show foundation CSS',{exact:true}).click();
    await page.getByRole('button',{name:'Copy foundation CSS'}).click();
    await expect(page.getByRole('status').filter({hasText:'Copy unavailable'})).toHaveCount(2);
    expect(await page.evaluate(()=>getSelection().toString())).toContain('--ad-color-primary: #596e53');
  });
}

test('CSS preview can be scrolled with the keyboard while retaining focus',async({page,browserName})=>{
  await page.goto('/');
  await page.getByText('Show foundation CSS',{exact:true}).click();
  const output=page.locator('pre[aria-label="Generated CSS custom properties"]');
  expect(await output.evaluate(el=>el.scrollHeight>el.clientHeight)).toBe(true);
  await output.focus();
  await page.keyboard.press('ArrowDown');
  await expect.poll(()=>output.evaluate(el=>el.scrollTop)).toBeGreaterThan(0);
  await expect(output).toBeFocused();
  await page.keyboard.press('ArrowUp');
  await expect.poll(()=>output.evaluate(el=>el.scrollTop)).toBe(0);
  await page.keyboard.press('PageDown');
  await expect.poll(()=>output.evaluate(el=>el.scrollTop)).toBeGreaterThan(0);
  await page.setViewportSize({width:320,height:800});
  expect(await output.evaluate(el=>el.scrollWidth>el.clientWidth)).toBe(true);
  await output.focus();
  await page.keyboard.press('ArrowRight');
  await expect.poll(()=>output.evaluate(el=>el.scrollLeft)).toBeGreaterThan(0);
  await page.keyboard.press(tabKey(browserName));
  await expect(page.getByRole('button',{name:'Copy foundation CSS'})).toBeFocused();
});

test('native React inputs retain uncontrolled values, form semantics, refs and reset',async({page})=>{
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.goto(`http://127.0.0.1:${process.env.A11Y_FIXTURE_PORT || 4382}/inputs`);
  const email=page.getByRole('textbox',{name:'Email address'}), checkbox=page.getByRole('checkbox',{name:'Product updates'});
  const radio=page.getByRole('radio',{name:'Post'}), select=page.getByRole('combobox',{name:'Report format'});
  await expect(page.getByRole('group',{name:'Delivery method'})).toBeVisible();
  await expect(page.getByRole('textbox',{name:'Unavailable note'})).toBeDisabled();
  await email.fill('invalid');expect(await email.evaluate(element=>element.validity.valid)).toBe(false);
  await email.fill('changed@example.com'); await checkbox.focus(); await page.keyboard.press('Space');
  await page.getByRole('radio',{name:'Email',exact:true}).focus();await page.keyboard.press('ArrowRight');await select.selectOption('html');
  await expect(radio).toBeChecked();
  await page.getByRole('button',{name:'Rerender'}).click();
  await expect(email).toHaveValue('changed@example.com');await expect(checkbox).not.toBeChecked();await expect(radio).toBeChecked();await expect(select).toHaveValue('html');
  const values=await page.locator('form').evaluate(form=>Object.fromEntries(new FormData(form)));
  expect(values).toEqual({email:'changed@example.com',delivery:'post',format:'html',message:'Initial note'});
  await page.getByRole('button',{name:'Focus email'}).click();await expect(email).toBeFocused();
  await page.getByRole('button',{name:'Reset',exact:true}).click();
  await expect(email).toHaveValue('first@example.com');await expect(checkbox).toBeChecked();await expect(page.getByRole('radio',{name:'Email',exact:true})).toBeChecked();await expect(select).toHaveValue('text');
  await scan(page);expect(errors).toEqual([]);
});

test('new form atoms preserve native labels, values, reset and safe button default',async({page})=>{
  await page.goto(`http://127.0.0.1:${process.env.A11Y_FIXTURE_PORT || 4382}/inputs`);
  const message=page.getByRole('textbox',{name:'Message'});
  const preview=page.getByRole('button',{name:'Preview'});
  await expect(preview).toHaveAttribute('type','button');
  await expect(message).toHaveValue('Initial note');
  await message.fill('Changed');
  await page.getByRole('button',{name:'Rerender'}).click();
  await expect(message).toHaveValue('Changed');
  await page.locator('form').evaluate(form=>{form.dataset.submissions='0';form.addEventListener('submit',()=>{form.dataset.submissions=String(Number(form.dataset.submissions)+1);});});
  await preview.focus(); await page.keyboard.press('Enter');
  await expect(page.locator('form')).toHaveAttribute('data-submissions','0');
  await expect(message).toHaveValue('Changed');
  await page.getByRole('button',{name:'Save',exact:true}).click();
  await expect(page.locator('form')).toHaveAttribute('data-submissions','1');
  expect(await page.locator('form').evaluate(form=>new FormData(form).get('message'))).toBe('Changed');
  await page.getByRole('button',{name:'Reset'}).click();
  await expect(message).toHaveValue('Initial note');
  await scan(page);
});

test.describe('native input example without JavaScript',()=>{
  test.use({javaScriptEnabled:false});
  test('labels, required validation, form data and reset use native browser behavior',async({page})=>{
    await page.goto(`http://127.0.0.1:${process.env.A11Y_FIXTURE_PORT || 4382}/inputs-example`);
    const email=page.getByRole('textbox',{name:'Email address (required)'});
    const message=page.getByRole('textbox',{name:'Message'});
    await message.fill('No JavaScript');
    expect(await page.locator('form').evaluate(form=>new FormData(form).get('message'))).toBe('No JavaScript');
    await expect(page.getByRole('group',{name:'Delivery method (required)'})).toBeVisible();
    expect(await page.locator('form').evaluate(form=>form.checkValidity())).toBe(false);
    await email.fill('person@example.com');await page.getByRole('checkbox',{name:'Send me product updates'}).check();await page.getByRole('radio',{name:'Post'}).check();await page.getByRole('combobox',{name:'Report format'}).selectOption('html');
    expect(await page.locator('form').evaluate(form=>form.checkValidity())).toBe(true);
    expect(await page.locator('form').evaluate(form=>Object.fromEntries(new FormData(form)))).toEqual({email:'person@example.com',updates:'yes',delivery:'post',format:'html',message:'No JavaScript'});
    await page.getByRole('button',{name:'Reset',exact:true}).click();await expect(email).toHaveValue('');await expect(page.getByRole('checkbox')).not.toBeChecked();
    expect(await page.locator('form').evaluate(form=>form.checkValidity())).toBe(false);
  });
});


test('Text and Link expose native semantics and keyboard navigation',async({page,browserName})=>{
  const base=`http://127.0.0.1:${process.env.A11Y_FIXTURE_PORT || 4382}`;
  await page.goto(`${base}/content`);
  await expect(page.locator('main p strong')).toHaveText('help');
  const link=page.getByRole('link',{name:'Open help page'});
  await expect(link).toHaveAttribute('href','/inputs-example');
  await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab'); await expect(link).toBeFocused();
  await scan(page);
  await page.keyboard.press('Enter'); await expect(page).toHaveURL(`${base}/inputs-example`);
});

test.describe('native content without JavaScript',()=>{
  test.use({javaScriptEnabled:false});
  test('a link remains keyboard operable',async({page,browserName})=>{
    const base=`http://127.0.0.1:${process.env.A11Y_FIXTURE_PORT || 4382}`;
    await page.goto(`${base}/content-example`);
    const link=page.getByRole('link',{name:'Open help page'});
    await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab'); await expect(link).toBeFocused();
    await page.keyboard.press('Enter'); await expect(page).toHaveURL(`${base}/inputs.html`);
  });
});


test('Badge and Alert preserve static semantics and opt-in status updates',async({page})=>{
  const base=`http://127.0.0.1:${process.env.A11Y_FIXTURE_PORT || 4382}`;
  await page.goto(`${base}/feedback`);
  await expect(page.getByText('Draft',{exact:true})).toHaveJSProperty('tagName','SPAN');
  await expect(page.getByTestId('static-message')).not.toHaveAttribute('role');
  const status=page.getByRole('status'); await expect(status).toBeEmpty();
  await page.getByRole('button',{name:'Save'}).click();
  await expect(status).toHaveText('Changes saved.');
  await expect(page.getByRole('alert')).toHaveCount(0);
  await scan(page);
});

test.describe('native static feedback without JavaScript',()=>{
  test.use({javaScriptEnabled:false});
  test('badge and message remain readable without a live region',async({page})=>{
    await page.goto(`http://127.0.0.1:${process.env.A11Y_FIXTURE_PORT || 4382}/feedback-example`);
    await expect(page.getByText('Draft',{exact:true})).toBeVisible();
    await expect(page.getByText('Review your changes before publishing.')).toBeVisible();
    await expect(page.getByRole('alert')).toHaveCount(0);
    await expect(page.getByRole('status')).toHaveCount(0);
  });
});


test('icons and divider expose intended names and native semantics',async({page})=>{
  await page.goto(`http://127.0.0.1:${process.env.A11Y_FIXTURE_PORT || 4382}/icons-divider`);
  await expect(page.getByTestId('decorative-icon')).toHaveAttribute('aria-hidden','true');
  await expect(page.getByRole('img',{name:'Online'})).toHaveCount(1);
  await expect(page.getByRole('img',{name:'Sync complete'})).toHaveCount(1);
  await expect(page.getByRole('img')).toHaveCount(2);
  await expect(page.getByRole('separator')).toHaveCount(1);
  await expect(page.getByRole('button',{name:'Open project'})).toBeVisible();
  await scan(page);
});

test.describe('native icon and divider without JavaScript',()=>{
  test.use({javaScriptEnabled:false});
  test('decorative SVG and semantic separator remain available',async({page})=>{
    await page.goto(`http://127.0.0.1:${process.env.A11Y_FIXTURE_PORT || 4382}/icons-divider-example`);
    await expect(page.locator('svg')).toHaveAttribute('aria-hidden','true');
    await expect(page.getByRole('img')).toHaveCount(0);
    await expect(page.getByRole('separator')).toHaveCount(1);
    await expect(page.getByText('Draft',{exact:true})).toBeVisible();
  });
});


test('Avatar and Spinner preserve image alternatives and reduced motion',async({page})=>{
  await page.goto(`http://127.0.0.1:${process.env.A11Y_FIXTURE_PORT || 4382}/avatar-spinner`);
  const image=page.getByRole('img',{name:'Portrait of Sam'});
  await expect(image).toHaveAttribute('src','/missing-image.png');
  await expect(image).toHaveJSProperty('naturalWidth',0);
  const status=page.getByRole('status'); await expect(status).toBeEmpty();
  await page.getByRole('button',{name:'Load team'}).click();
  await expect(status).toHaveText('Loading team');
  const spinner=status.locator('.ad-spinner__indicator');
  await expect(spinner).toHaveAttribute('aria-hidden','true');
  await expect(spinner).toHaveCSS('animation-name','ad-spinner-rotate');
  await page.emulateMedia({reducedMotion:'reduce'});
  await expect(spinner).toHaveCSS('animation-name','none');
  await expect(status).toHaveText('Loading team');
  await scan(page);
});

test.describe('native avatar and spinner without JavaScript',()=>{
  test.use({javaScriptEnabled:false});
  test('alternative text and loading text survive reduced motion',async({page})=>{
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.goto(`http://127.0.0.1:${process.env.A11Y_FIXTURE_PORT || 4382}/avatar-spinner-example`);
    await expect(page.getByText('Alex',{exact:false})).toBeVisible();
    await expect(page.getByText('Loading team')).toBeVisible();
    await expect(page.locator('.ad-spinner__indicator')).toHaveCSS('animation-name','none');
    await expect(page.locator('img')).toHaveAttribute('alt','');
  });
  test('loading text and a static indicator remain when the stylesheet is unavailable',async({page})=>{
    await page.route('**/src/feedback/spinner.css',route=>route.abort());
    await page.goto(`http://127.0.0.1:${process.env.A11Y_FIXTURE_PORT || 4382}/avatar-spinner-example`);
    await expect(page.getByText('Loading team')).toBeVisible();
    await expect(page.locator('.ad-spinner__indicator')).toBeVisible();
    await expect(page.locator('.ad-spinner__indicator')).toHaveCSS('animation-name','none');
  });
});


test('Progress and Skeleton expose native progress and hide placeholders',async({page})=>{
  await page.goto(`http://127.0.0.1:${process.env.A11Y_FIXTURE_PORT || 4382}/progress-skeleton`);
  const progress=page.getByRole('progressbar',{name:'Upload progress'});
  await expect(progress).toHaveAttribute('value','60');
  await expect(progress).toHaveAttribute('max','100');
  await expect(page.getByRole('progressbar',{name:'Preparing upload'})).not.toHaveAttribute('value');
  await page.getByRole('button',{name:'Update progress'}).click();
  await expect(progress).toHaveJSProperty('value',80);
  const skeleton=page.getByTestId('skeleton');
  await expect(skeleton).toHaveAttribute('aria-hidden','true');
  await expect(skeleton).toHaveCSS('animation-name','none');
  await expect(page.getByRole('status')).toHaveText('Loading project details');
  await page.emulateMedia({reducedMotion:'reduce'});
  await expect(skeleton).toHaveCSS('animation-name','none');
  await scan(page);
});

test.describe('native progress and skeleton without JavaScript',()=>{
  test.use({javaScriptEnabled:false});
  test('the label, value, and loading text remain available',async({page})=>{
    await page.goto(`http://127.0.0.1:${process.env.A11Y_FIXTURE_PORT || 4382}/progress-skeleton-example`);
    await expect(page.locator('label[for=upload]')).toHaveText('Upload progress');
    await expect(page.locator('progress#upload')).toHaveAttribute('value','60');
    await expect(page.locator('progress#upload')).toHaveAttribute('max','100');
    await expect(page.getByText('Loading project details')).toBeVisible();
    await expect(page.locator('.ad-skeleton')).toHaveAttribute('aria-hidden','true');
  });
});


test('native collections, pagination, and optional virtual list compose',async({page})=>{
  const base=`http://127.0.0.1:${process.env.A11Y_FIXTURE_PORT || 4382}`;
  await page.goto(`${base}/collections?page=1`);
  await expect(page.getByRole('table',{name:'Project status'})).toBeVisible();
  await expect(page.getByRole('columnheader',{name:'Name'})).toBeVisible();
  const nav=page.getByRole('navigation',{name:'Project pages'});
  await expect(nav.getByRole('link',{name:'Page 1'})).toHaveAttribute('aria-current','page');
  await nav.getByRole('link',{name:'Page 2'}).click();
  await expect(page).toHaveURL(`${base}/collections?page=2`);
  await expect(page.getByRole('list',{name:'Page results'})).toContainText('Page 2 item');
  let list=page.getByRole('list',{name:'All projects'});
  await expect(list.getByRole('listitem')).toHaveCount(200);
  const toggle=page.getByRole('button',{name:'Use virtual view'}); await toggle.focus(); await page.keyboard.press('Space');
  await expect(page.getByRole('button',{name:'Show all projects'})).toBeFocused();
  list=page.getByRole('list',{name:'All projects'});
  const count=await list.getByRole('listitem').count(); expect(count).toBeGreaterThan(0); expect(count).toBeLessThan(30);
  await expect(list.getByRole('listitem').first()).toHaveAttribute('aria-setsize','200');
  await list.evaluate(element => {element.scrollTop=element.scrollHeight; element.dispatchEvent(new Event('scroll'));});
  await expect(list.getByText('Project 200',{exact:true})).toBeVisible();
  await expect(list.getByRole('listitem').last()).toHaveAttribute('aria-posinset','200');
  await scan(page);
  await page.getByRole('button',{name:'Show all projects'}).click();
  await expect(page.getByRole('list',{name:'All projects'}).getByRole('listitem')).toHaveCount(200);
});

test.describe('server-rendered collections without JavaScript',()=>{
  test.use({javaScriptEnabled:false});
  test('page links navigate to server-rendered results and full list remains available',async({page})=>{
    const base=`http://127.0.0.1:${process.env.A11Y_FIXTURE_PORT || 4382}`;
    await page.goto(`${base}/collections-ssr?page=1`);
    await expect(page.getByRole('list',{name:'All projects'}).getByRole('listitem')).toHaveCount(200);
    await expect(page.getByRole('button',{name:'Use virtual view'})).toHaveCount(0);
    await page.getByRole('link',{name:'Page 2'}).click();
    await expect(page).toHaveURL(`${base}/collections-ssr?page=2`);
    await expect(page.getByRole('list',{name:'Page results'})).toContainText('Page 2 item');
    await expect(page.getByRole('link',{name:'Page 2'})).toHaveAttribute('aria-current','page');
  });
});


test('virtual list hydrates the complete server-rendered list before opting in',async({page})=>{
  const errors=[];page.on('pageerror',error=>errors.push(error.message));page.on('console',message=>{if(message.type()==='error') errors.push(message.text());});
  await page.goto(`http://127.0.0.1:${process.env.A11Y_FIXTURE_PORT || 4382}/virtual-hydrated`);
  await expect(page.getByRole('button',{name:'Use virtual view'})).toBeVisible();
  await expect(page.getByRole('list',{name:'All projects'}).getByRole('listitem')).toHaveCount(200);
  await page.getByRole('button',{name:'Use virtual view'}).click();
  await expect(page.getByRole('button',{name:'Show all projects'})).toBeVisible();
  expect(await page.getByRole('list',{name:'All projects'}).getByRole('listitem').count()).toBeLessThan(30);
  expect(errors).toEqual([]);
});


test('documentation components expose native semantics and a static sandbox',async({page})=>{
  await page.addInitScript(()=>{window.addEventListener('message',event=>{if(event.data==='sandbox-script-ran') document.documentElement.dataset.sandboxScript='ran';});});
  await page.goto(`http://127.0.0.1:${process.env.A11Y_FIXTURE_PORT || 4382}/docs-components`);
  await expect(page.getByRole('figure',{name:'Control anatomy'})).toBeVisible();
  await expect(page.locator('pre code')).toHaveText('<script>window.injected = true</script>');
  const editor=page.getByRole('textbox',{name:'Code'}); await editor.fill('Changed');
  await page.getByRole('button',{name:'Reset'}).click();await expect(editor).toHaveValue('Initial code');
  await expect(page.getByRole('table',{name:'Keyboard commands'}).getByRole('rowheader',{name:'Enter'})).toBeVisible();
  await expect(page.getByRole('table',{name:'Properties'}).getByRole('rowheader',{name:'value'})).toBeVisible();
  const frame=page.locator('iframe[title="Static preview"]'); await expect(frame).toHaveAttribute('sandbox','');
  await expect(page.frameLocator('iframe[title="Static preview"]').getByText('Preview content')).toBeVisible();
  await expect(page.locator('html')).not.toHaveAttribute('data-sandbox-script','ran');
  await scan(page);
});

test.describe('native documentation components without JavaScript',()=>{
  test.use({javaScriptEnabled:false});
  test('code, editor, tables and preview remain available',async({page})=>{
    await page.goto(`http://127.0.0.1:${process.env.A11Y_FIXTURE_PORT || 4382}/docs-components-example`);
    await expect(page.locator('pre code')).toHaveText('const value = 1;');
    const editor=page.getByRole('textbox',{name:'Code'});await editor.fill('New code');
    await expect(editor).toHaveValue('New code');
    await expect(page.getByRole('table',{name:'Properties'})).toBeVisible();
    await expect(page.locator('iframe[title="Static preview"]')).toHaveAttribute('sandbox','');
    await expect(page.frameLocator('iframe[title="Static preview"]').getByText('Preview')).toBeVisible();
  });
});

test('enhanced code copies current text, highlights, resets, and previews HTML/CSS without scripts or resource requests',async({page,browserName})=>{
  const errors=[];const requests=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('response',response=>{if(response.url().includes('/blocked-probe')) requests.push(response.url());});
  await page.addInitScript(()=>{
    window.__copied='';window.__copyFail=false;window.__sandboxScript=false;
    Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{if(window.__copyFail) throw new Error('denied');window.__copied=text;}}});
    window.addEventListener('message',event=>{if(event.data==='sandbox-script-ran') window.__sandboxScript=true;});
  });
  await page.goto(`http://127.0.0.1:${process.env.A11Y_FIXTURE_PORT || 4382}/docs-enhanced`);
  await page.getByRole('button',{name:'Copy block'}).click();
  await expect(page.locator('pre.ad-code .hljs-keyword').first()).toHaveText('const');
  await expect(page.getByRole('status').filter({hasText:'block copied.'})).toBeVisible();
  expect(await page.evaluate(()=>window.__copied)).toBe('const value = "hello";');
  const blockStatus=page.getByRole('status').filter({hasText:'block copied.'});
  await blockStatus.evaluate(node=>{window.__copyAnnouncements=[];const observer=new MutationObserver(()=>window.__copyAnnouncements.push(node.textContent));observer.observe(node,{subtree:true,childList:true,characterData:true});});
  await page.getByRole('button',{name:'Copy block'}).click();
  await expect.poll(()=>page.evaluate(()=>window.__copyAnnouncements)).toEqual(['','block copied.']);
  for(const name of ['Copy block','Copy editor','Copy sandbox']) {
    const box=await page.getByRole('button',{name}).boundingBox();
    expect(box.width).toBeGreaterThanOrEqual(44);expect(box.height).toBeGreaterThanOrEqual(44);
  }
  const editor=page.getByRole('textbox',{name:'Edit code'});
  await editor.fill('const changed = 2;');
  await expect(page.locator('.ad-code-editor__preview').first().locator('code')).toHaveText('const changed = 2;');
  await expect(page.locator('.ad-code-editor__preview').first().locator('.hljs-keyword')).toHaveText('const');
  await expect(editor).toHaveAttribute('data-forwarded','yes');
  await page.getByRole('button',{name:'Copy editor'}).click();
  expect(await page.evaluate(()=>window.__copied)).toBe('const changed = 2;');
  await expect(page.getByRole('status').filter({hasText:'editor copied.'})).toBeVisible();
  await editor.fill('const changed = 3;');
  await expect(page.getByRole('status').filter({hasText:'editor copied.'})).toHaveCount(0);
  await editor.fill('x'.repeat(20001));
  await expect(page.locator('.ad-code-editor__preview').first()).toContainText('Syntax preview is unavailable for long content.');
  await page.getByRole('button',{name:'Reset editor'}).click();
  await expect(editor).toHaveValue('const value = 1;');
  await expect(page.locator('.ad-code-editor__preview').first().locator('code')).toHaveText('const value = 1;');
  await page.evaluate(()=>{window.__copyFail=true;});
  await page.getByRole('button',{name:'Copy block'}).click();
  await expect(page.getByRole('status').filter({hasText:'Could not copy block.'})).toBeVisible();
  const live=page.getByRole('textbox',{name:'Edit HTML and CSS'});
  await live.fill('<style>p{color:rgb(0, 100, 0)}</style><p>Updated preview</p><img src="/blocked-probe"><script>parent.postMessage("sandbox-script-ran", "*")</script>');
  const frame=page.frameLocator('iframe[title="Live preview"]');
  await expect(frame.getByText('Updated preview')).toBeVisible();
  await expect(frame.getByText('Updated preview')).toHaveCSS('color','rgb(0, 100, 0)');
  await expect(page.locator('iframe[title="Live preview"]')).toHaveAttribute('sandbox','');
  await expect(frame.locator('img')).toHaveJSProperty('complete',true);
  expect(await page.evaluate(()=>window.__sandboxScript)).toBe(false);expect(requests).toEqual([]);
  const probe=await page.request.get(`http://127.0.0.1:${process.env.A11Y_FIXTURE_PORT || 4382}/probe-count`);
  expect(await probe.text()).toBe('0');
  await page.getByRole('button',{name:'Reset sandbox'}).click();
  await expect(live).toHaveValue('<style>p{color:rgb(0, 100, 0)}</style><p>Initial preview</p>');
  await expect(frame.getByText('Initial preview')).toBeVisible();
  await page.getByRole('button',{name:'Focus editor'}).click();await expect(editor).toBeFocused();
  await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab');await expect(page.getByRole('button',{name:'Copy editor'})).toBeFocused();
  await page.setViewportSize({width:320,height:800});
  await expect(page.locator('main')).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  await page.evaluate(()=>{document.documentElement.style.fontSize='200%';});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  if(browserName==='chromium') {
    await page.emulateMedia({forcedColors:'active'});
    const keyword=page.locator('pre.ad-code .hljs-keyword').first();
    expect(await keyword.evaluate(node=>getComputedStyle(node).color)).toBe(await keyword.locator('..').evaluate(node=>getComputedStyle(node).color));
  }
  await scan(page);expect(errors).toEqual([]);
});

test.describe('enhanced documentation without JavaScript',()=>{
  test.use({javaScriptEnabled:false});
  test('server-rendered code and editor remain usable with the initial static preview',async({page})=>{
    await page.goto(`http://127.0.0.1:${process.env.A11Y_FIXTURE_PORT || 4382}/docs-enhanced`);
    await expect(page.locator('pre code').first()).toHaveText('const value = "hello";');
    const editor=page.getByRole('textbox',{name:'Edit code'});await editor.fill('Edited without JavaScript');await expect(editor).toHaveValue('Edited without JavaScript');
    await expect(page.getByRole('button',{name:'Copy block'})).toHaveCount(0);
    await expect(page.locator('.ad-code-editor__preview')).toHaveCount(0);
    for(const placeholder of await page.locator('.ad-code-editor__placeholder, .ad-copy-control--pending').all()) await expect(placeholder).toBeHidden();
    await expect(page.locator('noscript')).toHaveCount(1);
    await expect(page.frameLocator('iframe[title="Live preview"]').getByText('Initial preview')).toBeVisible();
  });
});

test('copy feedback ignores stale clipboard results after a newer attempt or edit',async({page})=>{
  await page.addInitScript(()=>{
    window.__pendingCopies=[];
    Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:()=>new Promise((resolve,reject)=>window.__pendingCopies.push({resolve,reject}))}});
  });
  await page.goto(`http://127.0.0.1:${process.env.A11Y_FIXTURE_PORT || 4382}/docs-enhanced`);
  const button=page.getByRole('button',{name:'Copy block'});
  await button.click();await button.click();
  await expect.poll(()=>page.evaluate(()=>window.__pendingCopies.length)).toBe(2);
  await page.evaluate(()=>window.__pendingCopies[1].resolve());
  const status=page.locator('.ad-code-block [role=status]');await expect(status).toHaveText('block copied.');
  await page.evaluate(async()=>{window.__pendingCopies[0].reject(new Error('late failure'));await new Promise(resolve=>setTimeout(resolve,30));});
  await expect(status).toHaveText('block copied.');
  const editor=page.getByRole('textbox',{name:'Edit code'});
  await page.getByRole('button',{name:'Copy editor'}).click();
  await expect.poll(()=>page.evaluate(()=>window.__pendingCopies.length)).toBe(3);
  await editor.fill('Changed while copying');
  await page.evaluate(async()=>{window.__pendingCopies[2].resolve();await new Promise(resolve=>setTimeout(resolve,30));});
  await expect(page.locator('.ad-code-editor').first().getByRole('status')).toBeEmpty();
});


test('component library selectors open complete component documents', async ({page}) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', {configurable:true, value:{writeText:async text => {window.copiedComponent = text;}}}));
  await page.goto('/');
  await expect(page.getByRole('heading',{name:'Field Group',exact:true})).toHaveCount(0);
  await page.locator('#accent-custom').fill('#234567');
  await page.getByRole('link',{name:'Component library',exact:true}).click();
  await expect(page.getByRole('heading',{name:'Component library',exact:true})).toBeVisible();
  await expect.poll(()=>page.evaluate(()=>document.documentElement.style.getPropertyValue('--studio-accent'))).toBe('#234567');
  await page.getByLabel('Component',{exact:true}).selectOption({label:'Section'});
  await expect(page).toHaveURL(/\/components\/content-section\/$/);
  await expect(page.getByRole('heading',{name:'Section',exact:true})).toBeVisible();
  await expect(page.getByRole('heading',{name:'React component API'})).toBeVisible();
  const disclosure=page.locator('details.ad-section');
  await disclosure.locator('summary').focus();
  await page.keyboard.press('Enter');
  await expect(disclosure.locator('.ad-section__content')).toBeVisible();
  await page.emulateMedia({forcedColors:'active'});
  expect(await disclosure.locator('summary').evaluate(e=>getComputedStyle(e).outlineStyle)).not.toBe('none');
  await page.emulateMedia({forcedColors:'none'});
  const copyCode=page.getByRole('button',{name:'Copy code example 1'});
  await expect(copyCode).toHaveText('Copy');
  const codeBox=await page.locator('#doc-code-1').boundingBox();
  const copyBox=await copyCode.boundingBox();
  expect(copyBox.width).toBeGreaterThanOrEqual(44);expect(copyBox.height).toBeGreaterThanOrEqual(44);
  expect(copyBox.x+copyBox.width).toBeLessThanOrEqual(codeBox.x+codeBox.width);
  expect(copyBox.y).toBeGreaterThanOrEqual(codeBox.y);
  expect(await page.locator('#doc-code-1').evaluate(e=>parseFloat(getComputedStyle(e).paddingTop))).toBeGreaterThanOrEqual(copyBox.height);
  await copyCode.focus();
  await page.emulateMedia({forcedColors:'active'});
  expect(await copyCode.evaluate(e=>getComputedStyle(e).outlineStyle)).not.toBe('none');
  await page.emulateMedia({forcedColors:'none'});
  await copyCode.click();
  await expect(page.locator('.copy-component-code').first().locator(' + [role=status]')).toHaveText('Copied.');
  expect(await page.evaluate(()=>window.copiedComponent)).toContain('<details');
  const copyPrompt=page.getByRole('button',{name:'Copy AI prompt'});
  await expect(copyPrompt).toHaveText('Copy');
  const promptBox=await page.locator('#component-prompt').locator('..').boundingBox();
  const promptButtonBox=await copyPrompt.boundingBox();
  expect(promptButtonBox.x+promptButtonBox.width).toBeLessThanOrEqual(promptBox.x+promptBox.width);
  expect(promptButtonBox.y).toBeGreaterThanOrEqual(promptBox.y);
  await copyPrompt.click();
  await expect(page.locator('#copy-component-status')).toHaveText('Copied.');
  await page.evaluate(()=>{window.copyAnnouncements=[];const status=document.querySelector('#copy-component-status');new MutationObserver(()=>window.copyAnnouncements.push(status.textContent)).observe(status,{childList:true,characterData:true,subtree:true});});
  await page.getByRole('button',{name:'Copy AI prompt'}).click();
  await expect.poll(()=>page.evaluate(()=>window.copyAnnouncements)).toEqual(['','Copied.']);
  expect(await page.evaluate(()=>window.copiedComponent)).toContain('docs/components/content/section.md');
  await reflow(page);
  await scan(page);
});

test.describe('component library without JavaScript', () => {
  test.use({javaScriptEnabled:false});
  test('category links and server-rendered component documents remain usable', async ({page}) => {
    await page.goto('/');
    await page.getByRole('link',{name:'Component library',exact:true}).click();
    await expect(page.locator('#component-picker')).toBeHidden();
    await page.getByText('Browse components by category',{exact:true}).click();
    await page.getByRole('link',{name:'Field Group',exact:true}).click();
    await expect(page.getByRole('heading',{name:'Field Group',exact:true})).toBeVisible();
    await expect(page.getByRole('heading',{name:'React component API'})).toBeVisible();
    await expect(page.getByRole('button',{name:'Copy AI prompt'})).toBeHidden();
    await expect(page.locator('.copy-component-code').first()).toBeHidden();
    expect(await page.locator('#doc-code-1').evaluate(e=>parseFloat(getComputedStyle(e).paddingTop))).toBeLessThan(60);
    await page.getByRole('radio',{name:'Post'}).check();
    await expect(page.getByRole('radio',{name:'Post'})).toBeChecked();
    await page.getByText('Browse components by category',{exact:true}).click();
    await page.getByRole('link',{name:'Section',exact:true}).click();
    const disclosure=page.locator('details.ad-section');
    await disclosure.locator('summary').focus();
    await page.keyboard.press('Enter');
    await expect(disclosure.locator('.ad-section__content')).toBeVisible();
    await reflow(page);
  });
  test('server-rendered React Section disclosure works without JavaScript', async ({page}) => {
    const base=`http://127.0.0.1:${process.env.A11Y_FIXTURE_PORT || 4382}`;
    await page.goto(`${base}/section-ssr`);
    const disclosure=page.locator('#settings');
    await expect(disclosure.locator('summary')).toHaveText('Account settings');
    await expect(disclosure.getByText('Account details')).toBeHidden();
    await disclosure.locator('summary').focus();
    await page.keyboard.press('Enter');
    await expect(disclosure.getByText('Account details')).toBeVisible();
    await expect(page.locator('summary').nth(1)).toHaveText('Details');
  });
});

test('Heading Studio document keeps semantics independent of theme typography', async ({page}) => {
  await page.goto('/components/content-heading/');
  await expect(page.getByRole('heading',{name:'Heading',level:1,exact:true})).toBeVisible();
  const example=page.getByRole('heading',{name:'Account settings',level:3,exact:true});
  await expect(example).toHaveAttribute('data-ad-heading-size','title');
  await expect(page.getByRole('heading',{name:'React component API'})).toBeVisible();
  await expect(page.locator('#component-prompt')).toContainText('docs/components/content/heading.md');
  expect(await example.evaluate(element=>getComputedStyle(element).fontSize)).toBe('20px');
  await page.evaluate(()=>{document.documentElement.style.fontSize='32px';});
  expect(await example.evaluate(element=>getComputedStyle(element).fontSize)).toBe('40px');
  await page.evaluate(()=>{document.documentElement.style.setProperty('--ad-heading-title-size','2rem');document.documentElement.style.setProperty('--ad-heading-title-line-height','2.5rem');document.documentElement.style.setProperty('--ad-color-text','#234567');});
  expect(await example.evaluate(element=>getComputedStyle(element).fontSize)).toBe('64px');
  expect(await example.evaluate(element=>getComputedStyle(element).lineHeight)).toBe('80px');
  expect(await example.evaluate(element=>getComputedStyle(element).color)).toBe('rgb(35, 69, 103)');
  await reflow(page);
  await scan(page);
});

test.describe('Heading without JavaScript', () => {
  test.use({javaScriptEnabled:false});
  test('server-rendered headings and Studio documentation retain native semantics', async ({page}) => {
    const base=`http://127.0.0.1:${process.env.A11Y_FIXTURE_PORT || 4382}`;
    await page.goto(`${base}/heading-ssr`);
    await expect(page.getByRole('heading',{name:'Account',level:1})).toHaveAttribute('data-ad-heading-size','title');
    await expect(page.getByRole('heading',{name:'Preferences',level:2})).toHaveAttribute('data-ad-heading-size','display');
    await page.goto('/components/content-heading/');
    await expect(page.getByRole('heading',{name:'Account settings',level:3})).toBeVisible();
    await expect(page.getByRole('heading',{name:'React component API'})).toBeVisible();
    await expect(page.getByRole('button',{name:'Copy AI prompt'})).toBeHidden();
    await reflow(page);
  });
});

test('Image keeps native React loading, errors, ref and alternatives', async ({page}) => {
  const base=`http://127.0.0.1:${process.env.A11Y_FIXTURE_PORT || 4382}`;
  await page.goto(`${base}/image-react`);
  const image=page.getByRole('img',{name:'A green rectangle'});
  await expect(image).toHaveJSProperty('naturalWidth',160);
  await expect(page.getByText('Loaded: true; failed: true; ref: false')).toBeVisible();
  await page.getByRole('button',{name:'Check ref'}).click();
  await expect(page.getByText('Loaded: true; failed: true; ref: true')).toBeVisible();
  await expect(page.getByRole('img',{name:'Unavailable chart'})).toHaveJSProperty('naturalWidth',0);
  await expect(page.locator('img[alt=""]')).toHaveCount(1);
  await scan(page);
});

test('Image Studio reference displays the accessible example and documentation', async ({page}) => {
  await page.goto('/components/content-image/');
  const image=page.getByRole('img',{name:'A yellow sun above a green field'});
  await expect(image).toHaveJSProperty('naturalWidth',160);
  await expect(image).toHaveAttribute('width','160');
  await expect(image).toHaveAttribute('height','90');
  await expect(page.getByRole('heading',{name:'React component API'})).toBeVisible();
  await expect(page.locator('#component-prompt')).toContainText('docs/components/content/image.md');
  await reflow(page);
  await scan(page);
});

test.describe('Image without JavaScript', () => {
  test.use({javaScriptEnabled:false});
  test('server-rendered Image and Studio example retain alternatives and load', async ({page}) => {
    const base=`http://127.0.0.1:${process.env.A11Y_FIXTURE_PORT || 4382}`;
    await page.goto(`${base}/image-ssr`);
    const rendered=page.locator('img[alt="A green rectangle"]');
    await expect(rendered).toBeVisible();
    await expect(rendered).toHaveAttribute('src',/^data:image\/svg/);
    await expect(page.locator('img[alt=""]')).toHaveCount(1);
    await page.goto('/components/content-image/');
    const example=page.locator('img[alt="A yellow sun above a green field"]');
    await expect(example).toBeVisible();
    await expect(example).toHaveAttribute('src',/^data:image\/svg/);
    await expect(page.getByRole('heading',{name:'React component API'})).toBeVisible();
    await expect(page.getByRole('button',{name:'Copy AI prompt'})).toBeHidden();
    await reflow(page);
  });
});

test('Navigation Studio example preserves links, semantics and theme spacing', async ({page}, testInfo) => {
  await page.goto('/components/navigation-navigation/');
  const nav=page.getByRole('navigation',{name:'Example',exact:true});
  const current=nav.getByRole('link',{name:'Overview'});
  await expect(current).toHaveAttribute('aria-current','page');
  await expect(nav.getByRole('link',{name:'Component API'})).toHaveAttribute('href','#doc-react-component-api');
  await page.evaluate(()=>document.documentElement.style.setProperty('--ad-space-16','24px'));
  expect(await nav.locator('ul').evaluate(element=>getComputedStyle(element).gap)).toBe('24px');
  await current.focus();
  await page.keyboard.press(testInfo.project.name==='desktop-webkit' ? 'Alt+Tab' : 'Tab');
  await expect(nav.getByRole('link',{name:'Component API'})).toBeFocused();
  await expect(page.locator('#component-prompt')).toContainText('docs/components/navigation/navigation.md');
  await reflow(page);
  await scan(page);
});

test.describe('Navigation without JavaScript', () => {
  test.use({javaScriptEnabled:false});
  test('Studio example retains native links and documentation', async ({page}) => {
    await page.goto('/components/navigation-navigation/');
    const nav=page.getByRole('navigation',{name:'Example',exact:true});
    await expect(nav.getByRole('link',{name:'Overview'})).toHaveAttribute('aria-current','page');
    await nav.getByRole('link',{name:'Component API'}).click();
    await expect(page).toHaveURL(/#doc-react-component-api$/);
    await expect(page.getByRole('button',{name:'Copy AI prompt'})).toBeHidden();
    await reflow(page);
  });
});

test('Card Studio example applies theme tokens and retains native link behavior', async ({page}) => {
  await page.goto('/components/content-card/');
  const card=page.locator('article.ad-card');
  await expect(card.getByRole('heading',{name:'Account settings',level:3})).toBeVisible();
  await page.evaluate(()=>{
    const style=document.documentElement.style;
    style.setProperty('--ad-space-16','24px');
    style.setProperty('--ad-radius-8','12px');
    style.setProperty('--ad-elevation','rgb(0, 0, 0) 0px 3px 4px 0px');
  });
  expect(await card.evaluate(element=>getComputedStyle(element).paddingTop)).toBe('24px');
  expect(await card.evaluate(element=>getComputedStyle(element).borderTopLeftRadius)).toBe('12px');
  expect(await card.evaluate(element=>getComputedStyle(element).boxShadow)).not.toBe('none');
  await expect(page.locator('#component-prompt')).toContainText('docs/components/content/card.md');
  const link=card.getByRole('link',{name:'Explore the Card API'});
  await link.focus();await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#doc-react-component-api$/);
  await page.emulateMedia({forcedColors:'active'});
  expect(await card.evaluate(element=>getComputedStyle(element).borderTopStyle)).toBe('solid');
  await page.emulateMedia({forcedColors:'none'});
  await reflow(page);await scan(page);
});

test.describe('Card without JavaScript', () => {
  test.use({javaScriptEnabled:false});
  test('Studio card and its native link remain available',async({page})=>{
    await page.goto('/components/content-card/');
    const card=page.locator('article.ad-card');
    await expect(card.getByRole('heading',{name:'Account settings'})).toBeVisible();
    await card.getByRole('link',{name:'Explore the Card API'}).click();
    await expect(page).toHaveURL(/#doc-react-component-api$/);
    await expect(page.getByRole('button',{name:'Copy AI prompt'})).toBeHidden();
    await reflow(page);
  });
});

test('Background Studio example adapts to tokens, sizing and image fallback', async ({page}) => {
  await page.goto('/components/content-background/');
  const background=page.locator('.background-demo');
  await expect(background.getByRole('heading',{name:'Welcome'})).toBeVisible();
  await page.evaluate(()=>{
    document.documentElement.style.setProperty('--ad-color-surface','#123456');
    const surface=document.querySelector('.background-demo');
    surface.style.backgroundImage='url("/missing-background.png")';
    surface.dataset.adBackgroundSize='contain';
    surface.dataset.adBackgroundRepeat='repeat-x';
  });
  expect(await background.evaluate(element=>getComputedStyle(element).backgroundColor)).toBe('rgb(18, 52, 86)');
  expect(await background.evaluate(element=>getComputedStyle(element).backgroundSize)).toBe('contain');
  expect(await background.evaluate(element=>getComputedStyle(element).backgroundRepeat)).toBe('repeat-x');
  await expect(page.locator('#component-prompt')).toContainText('docs/components/content/background.md');
  const link=background.getByRole('link',{name:'Explore the Background API'});
  await link.focus();await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#doc-react-component-api$/);
  await page.emulateMedia({forcedColors:'active'});
  await expect(background.getByRole('heading',{name:'Welcome'})).toBeVisible();
  await page.emulateMedia({forcedColors:'none'});
  await reflow(page);await scan(page);
});

test.describe('Background without JavaScript', () => {
  test.use({javaScriptEnabled:false});
  test('Studio example and native link remain available',async({page})=>{
    await page.goto('/components/content-background/');
    const background=page.locator('.background-demo');
    await expect(background.getByRole('heading',{name:'Welcome'})).toBeVisible();
    await background.getByRole('link',{name:'Explore the Background API'}).click();
    await expect(page).toHaveURL(/#doc-react-component-api$/);
    await expect(page.getByRole('button',{name:'Copy AI prompt'})).toBeHidden();
    await reflow(page);
  });
});

test('Header Studio example wraps with theme spacing and native links', async ({page,browserName}) => {
  await page.goto('/components/navigation-header/');
  const header=page.locator('header.ad-header');
  const nav=header.getByRole('navigation',{name:'Example header links'});
  await expect(header.getByRole('link',{name:'Example home'})).toBeVisible();
  await expect(nav.getByRole('link',{name:'Home'})).toHaveAttribute('aria-current','page');
  await page.evaluate(()=>{document.documentElement.style.setProperty('--ad-space-16','20px');document.documentElement.style.setProperty('--ad-space-24','28px');});
  expect(await header.evaluate(element=>getComputedStyle(element).gap)).toBe('20px');
  expect(await header.evaluate(element=>getComputedStyle(element).paddingInlineStart)).toBe('28px');
  expect(await header.evaluate(element=>getComputedStyle(element).flexWrap)).toBe('wrap');
  await header.getByRole('link',{name:'Example home'}).focus();
  await page.keyboard.press(tabKey(browserName));
  await expect(nav.getByRole('link',{name:'Home'})).toBeFocused();
  await expect(page.locator('#component-prompt')).toContainText('docs/components/navigation/header.md');
  await reflow(page);await scan(page);
});

test.describe('Header without JavaScript', () => {
  test.use({javaScriptEnabled:false});
  test('server-rendered site header exposes a banner and usable links',async({page})=>{
    const base=`http://127.0.0.1:${process.env.A11Y_FIXTURE_PORT || 4382}`;
    await page.goto(`${base}/header-ssr`);
    const banner=page.getByRole('banner');
    await expect(banner.getByRole('link',{name:'Example home'})).toBeVisible();
    await expect(banner.getByRole('navigation',{name:'Main'}).getByRole('link',{name:'Home'})).toHaveAttribute('aria-current','page');
    await banner.getByRole('link',{name:'About'}).click();
    await expect(page).toHaveURL(/#about$/);
    await reflow(page);
    await page.goto('/components/navigation-header/');
    await expect(page.locator('header.ad-header').getByRole('link',{name:'Example home'})).toBeVisible();
    await expect(page.getByRole('button',{name:'Copy AI prompt'})).toBeHidden();
    await reflow(page);
  });
});

test('synthetic media fixture checks crop and PNG color round trip',async({page})=>{
  const base=`http://127.0.0.1:${process.env.A11Y_FIXTURE_PORT || 4382}`;
  await page.goto(`${base}/media-evaluation/preview.html`);
  const image=page.getByRole('img',{name:'A square with red, green, blue, and white quadrants'});
  await expect(image).toBeVisible();
  const values=await image.evaluate(async element=>{
    await element.decode();
    const canvas=document.createElement('canvas');canvas.width=2;canvas.height=2;
    const ctx=canvas.getContext('2d',{willReadFrequently:true});
    ctx.drawImage(element,2,0,2,2,0,0,2,2);
    const preview=[...ctx.getImageData(0,0,1,1).data];
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
    const bitmap=await createImageBitmap(blob);const output=document.createElement('canvas');output.width=2;output.height=2;
    const result=output.getContext('2d',{willReadFrequently:true});result.drawImage(bitmap,0,0);bitmap.close();
    return {preview,decoded:[...result.getImageData(0,0,1,1).data],type:blob.type};
  });
  expect(values).toEqual({preview:[0,255,0,255],decoded:[0,255,0,255],type:'image/png'});
  await page.emulateMedia({reducedMotion:'reduce'});
  await expect(image).toBeVisible();
  await reflow(page);await scan(page);
});

test.describe('Static media preview without JavaScript',()=>{
  test.use({javaScriptEnabled:false});
  test('reference image and download remain available',async({page})=>{
    const base=`http://127.0.0.1:${process.env.A11Y_FIXTURE_PORT || 4382}`;
    await page.goto(`${base}/media-evaluation/preview.html`);
    await expect(page.getByRole('img',{name:'A square with red, green, blue, and white quadrants'})).toBeVisible();
    await expect(page.getByRole('link',{name:'Download reference image'})).toHaveAttribute('download','four-colors.svg');
    await reflow(page);
  });
});

test('visual preview follows valid foundation values without losing invalid drafts', async ({page}) => {
  await page.goto('/');
  const preview=page.locator('.visual-preview');
  const sample=page.locator('.visual-preview-card');
  await expect(preview).toBeVisible();
  await expect(preview).toHaveAttribute('aria-hidden','true');
  await page.locator('#accent-custom').fill('#234567');
  expect(await page.locator('.visual-preview-card-swatch').evaluate(element=>getComputedStyle(element).backgroundColor)).toBe('rgb(35, 69, 103)');
  await page.getByRole('radio',{name:'Spacing',exact:true}).check();
  await page.locator('#gap').selectOption('24');
  expect(await sample.evaluate(element=>getComputedStyle(element).paddingTop)).toBe('24px');
  await page.locator('#radius').selectOption('8');
  expect(await sample.evaluate(element=>getComputedStyle(element).borderTopLeftRadius)).toBe('8px');
  await page.locator('#gap').selectOption('custom');
  await page.locator('#gap-custom').fill('99');
  await expect(page.getByRole('button',{name:'Export CSS',exact:true})).toBeDisabled();
  expect(await sample.evaluate(element=>getComputedStyle(element).paddingTop)).toBe('24px');
  await reflow(page);await scan(page);
});

test.describe('Visual preview without JavaScript',()=>{
  test.use({javaScriptEnabled:false});
  test('submitted values update the preview and retain a working export',async({page})=>{
    await page.goto('/');
    const group=page.locator('#configuration details').filter({has:page.locator('#gap')});
    await group.locator('summary').click();
    await page.locator('#gap').selectOption('24');
    await page.getByRole('button',{name:'Update values',exact:true}).click();
    await expect(page.getByRole('status').filter({hasText:'Values updated'})).toBeVisible();
    const preview=page.locator('.visual-preview-card');
    await expect(preview).toBeVisible();
    expect(await preview.evaluate(element=>getComputedStyle(element).paddingTop)).toBe('24px');
    await expect(page.getByRole('link',{name:'Download tokens JSON'})).toBeVisible();
    await reflow(page);
  });
});

test('component anatomy explains the actual structure without outside-library references',async({page})=>{
  await page.goto('/components/docs-code-editor/');
  await expect(page.getByRole('heading',{name:'Code Editor',level:1})).toBeVisible();
  await expect(page.locator('.component-approach')).toContainText('assistive technology, and AI');
  await page.getByRole('link',{name:'Anatomy',exact:true}).click();
  await expect(page).toHaveURL(/#doc-anatomy$/);
  await expect(page.getByRole('heading',{name:'Anatomy',level:2})).toBeVisible();
  await expect(page.locator('.component-document')).toContainText('textarea');
  await expect(page.locator('body')).not.toContainText(/shadcn/i);
  await reflow(page);await scan(page);
});

test.describe('Component anatomy without JavaScript',()=>{
  test.use({javaScriptEnabled:false});
  test('anatomy and its anchor remain available',async({page})=>{
    await page.goto('/components/docs-code-editor/');
    await page.getByRole('link',{name:'Anatomy',exact:true}).click();
    await expect(page).toHaveURL(/#doc-anatomy$/);
    await expect(page.getByRole('heading',{name:'Anatomy',level:2})).toBeVisible();
    await expect(page.locator('body')).not.toContainText(/shadcn/i);
    await reflow(page);
  });
});

test('Footer Studio example wraps with theme spacing and native links', async ({page,browserName}) => {
  await page.goto('/components/navigation-footer/');
  const footer=page.locator('footer.ad-footer');
  const nav=footer.getByRole('navigation',{name:'Example footer links'});
  await expect(footer.getByText('Example project')).toBeVisible();
  await expect(page.getByRole('contentinfo')).toHaveCount(1);
  await page.evaluate(()=>{document.documentElement.style.setProperty('--ad-space-16','20px');document.documentElement.style.setProperty('--ad-space-24','28px');});
  expect(await footer.evaluate(element=>getComputedStyle(element).gap)).toBe('20px');
  expect(await footer.evaluate(element=>getComputedStyle(element).paddingInlineStart)).toBe('28px');
  expect(await footer.evaluate(element=>getComputedStyle(element).flexWrap)).toBe('wrap');
  await nav.getByRole('link',{name:'Anatomy'}).focus();
  await page.keyboard.press(tabKey(browserName));
  await expect(nav.getByRole('link',{name:'Component API'})).toBeFocused();
  await expect(page.locator('#component-prompt')).toContainText('docs/components/navigation/footer.md');
  await reflow(page);await scan(page);
});

test.describe('Footer without JavaScript', () => {
  test.use({javaScriptEnabled:false});
  test('server-rendered site footer exposes contentinfo and usable links',async({page})=>{
    const base=`http://127.0.0.1:${process.env.A11Y_FIXTURE_PORT || 4382}`;
    await page.goto(`${base}/footer-ssr`);
    const footer=page.getByRole('contentinfo');
    await expect(footer.getByText('Example project')).toBeVisible();
    await footer.getByRole('link',{name:'Contact'}).click();
    await expect(page).toHaveURL(/#contact$/);
    await reflow(page);
    await page.goto('/components/navigation-footer/');
    await expect(page.locator('footer.ad-footer').getByRole('link',{name:'Component API'})).toBeVisible();
    await expect(page.getByRole('button',{name:'Copy AI prompt'})).toBeHidden();
    await reflow(page);
  });
});

test('Main Studio preview uses theme spacing without adding a landmark',async({page})=>{
  await page.goto('/components/layout-main/');
  const sample=page.locator('.main-demo');
  await expect(page.getByRole('main')).toHaveCount(1);
  await expect(sample.getByRole('heading',{name:'Overview'})).toBeVisible();
  await page.evaluate(()=>{document.documentElement.style.setProperty('--ad-space-16','20px');document.documentElement.style.setProperty('--ad-space-24','28px');document.documentElement.style.setProperty('--ad-main-max-width','400px');});
  expect(await sample.evaluate(element=>getComputedStyle(element).paddingInlineStart)).toBe('20px');
  expect(await sample.evaluate(element=>getComputedStyle(element).paddingBlockStart)).toBe('28px');
  expect(await sample.evaluate(element=>getComputedStyle(element).maxWidth)).toBe('400px');
  await expect(page.locator('#component-prompt')).toContainText('docs/components/layout/main.md');
  await reflow(page);await scan(page);
});

test.describe('Main without JavaScript',()=>{
  test.use({javaScriptEnabled:false});
  test('server-rendered landmark and skip link work with keyboard',async({page,browserName})=>{
    const base=`http://127.0.0.1:${process.env.A11Y_FIXTURE_PORT || 4382}`;
    await page.goto(`${base}/main-ssr`);
    await expect(page.getByRole('main')).toHaveCount(1);
    await page.keyboard.press(tabKey(browserName));
    const skip=page.getByRole('link',{name:'Skip to main content'});
    await expect(skip).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('main')).toBeFocused();
    await expect(page).toHaveURL(/#main-content$/);
    await reflow(page);
    await page.goto('/components/layout-main/');
    await expect(page.getByRole('main')).toHaveCount(1);
    await expect(page.locator('.main-demo').getByRole('link',{name:'Explore the Main API'})).toBeVisible();
    await expect(page.getByRole('button',{name:'Copy AI prompt'})).toBeHidden();
    await reflow(page);
  });
});

test('React Form forwards its ref and native submit event',async({page})=>{
  const base=`http://127.0.0.1:${process.env.A11Y_FIXTURE_PORT || 4382}`;
  await page.goto(`${base}/form-react`);
  await page.getByRole('button',{name:'Check form ref'}).click();
  await expect(page.getByRole('status')).toHaveText('Submitted: false; ref: true');
  await page.getByRole('button',{name:'Send'}).click();
  await expect(page.getByRole('status')).toHaveText('Submitted: false; ref: true');
  await page.getByLabel('Name',{exact:true}).fill('Alex');
  await page.getByRole('button',{name:'Send'}).click();
  await expect(page.getByRole('status')).toHaveText('Submitted: true; ref: true');
  await scan(page);
});

test('Form Studio example exposes native validation and documentation',async({page})=>{
  await page.goto('/components/inputs-form/');
  const field=page.getByLabel('Example text (required)');
  await expect(field).toBeVisible();
  await page.getByRole('button',{name:'Submit example'}).click();
  await expect(field).toHaveJSProperty('validity.valueMissing',true);
  await expect(page.locator('#component-prompt')).toContainText('docs/components/inputs/form.md');
  await expect(page.getByRole('heading',{name:'Anatomy',level:2})).toBeVisible();
  await reflow(page);await scan(page);
});

test.describe('Form without JavaScript',()=>{
  test.use({javaScriptEnabled:false});
  for(const method of ['get','post']) test(`${method.toUpperCase()} validates and submits to a server`,async({page})=>{
    const base=`http://127.0.0.1:${process.env.A11Y_FIXTURE_PORT || 4382}`;
    await page.goto(`${base}/form-${method}`);
    const name=page.getByLabel('Name (required)');
    await page.getByRole('button',{name:'Send'}).click();
    await expect(page).toHaveURL(new RegExp(`/form-${method}$`));
    await name.fill('Alex');
    await Promise.all([page.waitForURL(/\/form-result/),page.getByRole('button',{name:'Send'}).click()]);
    await expect(page.getByText(`Method: ${method.toUpperCase()}; Name: Alex`)).toBeVisible();
    if(method==='post') expect(new URL(page.url()).search).toBe('');
  });
  test('Studio example retains native validation and a usable GET form',async({page})=>{
    await page.goto('/components/inputs-form/');
    const name=page.getByLabel('Example text (required)');
    await page.getByRole('button',{name:'Submit example'}).click();
    await expect(page).toHaveURL(/\/components\/inputs-form\/$/);
    await name.fill('sample');
    await Promise.all([page.waitForURL(/\?example=sample#demo-title$/),page.getByRole('button',{name:'Submit example'}).click()]);
    await expect(page.getByRole('heading',{name:'Anatomy',level:2})).toBeVisible();
    await reflow(page);
  });
});

test.describe('Secure form reference without JavaScript',()=>{
  test.use({javaScriptEnabled:false});
  test('server validation provides accessible recovery and native submission',async({page})=>{
    const {createServer}=await import('node:http');
    const {createSecureFormHandler}=await import('../../examples/secure-form/server.js');
    const server=createServer(createSecureFormHandler());
    await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
    try {
      await page.goto(`http://127.0.0.1:${server.address().port}/secure-form`);
      const name=page.getByLabel('Name (required)');
      await name.fill('A ');
      const [rejected]=await Promise.all([page.waitForResponse(response=>response.url().endsWith('/secure-form') && response.request().method()==='POST'),page.getByRole('button',{name:'Send'}).click()]);
      expect(rejected.status()).toBe(422);
      await expect(page).toHaveTitle('Check your details');
      await expect(page.getByRole('heading',{name:'Your form was not submitted'})).toBeVisible();
      await expect(name).toHaveValue('A ');
      await expect(name).toHaveAttribute('aria-invalid','true');
      await expect(name).toHaveAccessibleDescription(/between 2 and 80/);
      await page.getByRole('link',{name:/Enter a name between/}).click();
      await expect(name).toBeFocused();
      await name.fill('Alex');
      await Promise.all([page.waitForURL(/\/secure-form\/success$/),page.getByRole('button',{name:'Send'}).click()]);
      await expect(page.getByRole('heading',{name:'Form complete'})).toBeVisible();
      await reflow(page);
    } finally {await new Promise((resolve,reject)=>server.close(error=>error ? reject(error) : resolve()));}
  });
});

test('Content Section Studio example exposes a named region with theme sizing',async({page})=>{
  await page.goto('/components/layout-content-section/');
  const sample=page.getByRole('region',{name:'Features',exact:true});
  await expect(sample.getByRole('heading',{name:'Features',level:3})).toBeVisible();
  await page.evaluate(()=>{document.documentElement.style.setProperty('--ad-space-16','20px');document.documentElement.style.setProperty('--ad-space-32','36px');document.documentElement.style.setProperty('--ad-content-section-max-width','400px');});
  expect(await sample.evaluate(element=>getComputedStyle(element).paddingInlineStart)).toBe('20px');
  expect(await sample.evaluate(element=>getComputedStyle(element).paddingBlockStart)).toBe('36px');
  expect(await sample.evaluate(element=>getComputedStyle(element).maxWidth)).toBe('400px');
  await expect(page.locator('#component-prompt')).toContainText('docs/components/layout/content-section.md');
  await reflow(page);await scan(page);
});

test.describe('Content Section without JavaScript',()=>{
  test.use({javaScriptEnabled:false});
  test('server-rendered sections retain content and expose only a named region',async({page})=>{
    const base=`http://127.0.0.1:${process.env.A11Y_FIXTURE_PORT || 4382}`;
    await page.goto(`${base}/content-section-ssr`);
    await expect(page.getByRole('region',{name:'Features',exact:true})).toBeVisible();
    await expect(page.getByRole('region')).toHaveCount(1);
    await expect(page.getByRole('heading',{name:'Other details',level:2})).toBeVisible();
    await reflow(page);
    await page.goto('/components/layout-content-section/');
    await expect(page.getByRole('region',{name:'Features',exact:true})).toBeVisible();
    await expect(page.getByRole('button',{name:'Copy AI prompt'})).toBeHidden();
    await reflow(page);
  });
});


test('Aside Studio example exposes a named landmark with theme spacing',async({page})=>{
  await page.goto('/components/layout-aside/');
  const sample=page.getByRole('complementary',{name:'Related resources'});
  await expect(sample.getByRole('heading',{name:'Related resources'})).toBeVisible();
  await page.evaluate(()=>document.documentElement.style.setProperty('--ad-space-16','20px'));
  expect(await sample.evaluate(element=>getComputedStyle(element).paddingInlineStart)).toBe('20px');
  await expect(page.locator('#component-prompt')).toContainText('docs/components/layout/aside.md');
  await reflow(page);await scan(page);
});

test.describe('Aside without JavaScript',()=>{
  test.use({javaScriptEnabled:false});
  test('server-rendered and Studio examples retain complementary content',async({page})=>{
    const base=`http://127.0.0.1:${process.env.A11Y_FIXTURE_PORT || 4382}`;
    await page.goto(`${base}/aside-ssr`);
    await expect(page.getByRole('complementary',{name:'Related resources'}).getByRole('link')).toBeVisible();
    await reflow(page);
    await page.goto('/components/layout-aside/');
    await expect(page.getByRole('complementary',{name:'Related resources'})).toBeVisible();
    await expect(page.getByRole('button',{name:'Copy AI prompt'})).toBeHidden();
    await reflow(page);
  });
});

test.describe('Skip Link without JavaScript',()=>{
  test.use({javaScriptEnabled:false});
  test('keyboard activation moves focus past navigation and resumes in main',async({page,browserName})=>{
    const base=`http://127.0.0.1:${process.env.A11Y_FIXTURE_PORT || 4382}`;
    await page.goto(`${base}/skip-link-ssr`);
    await page.keyboard.press(tabKey(browserName));
    const link=page.getByRole('link',{name:'Skip to main content'});
    await expect(link).toBeFocused();
    await expect(link).toBeVisible();
    expect(await link.evaluate(element=>getComputedStyle(element).outlineStyle)).not.toBe('none');
    await page.keyboard.press('Enter');
    await expect(page.getByRole('main')).toBeFocused();
    await page.keyboard.press(tabKey(browserName));
    await expect(page.getByRole('link',{name:'Next link'})).toBeFocused();
    await reflow(page);
  });
});

test('Skip Link Studio example and prompt are available',async({page})=>{
  await page.goto('/components/navigation-skip-link/');
  await page.getByRole('link',{name:'Skip to example content'}).click();
  await expect(page.locator('#skip-demo-target')).toBeFocused();
  await expect(page.locator('#component-prompt')).toContainText('docs/components/navigation/skip-link.md');
  await reflow(page);await scan(page);
});

test('themeable controls use shared semantic tokens and preserve visible focus',async({page})=>{
  const base=`http://127.0.0.1:${process.env.A11Y_FIXTURE_PORT || 4382}`;
  await page.goto(`${base}/themed-controls-ssr`);
  const select=page.getByLabel('Format');
  const button=page.getByRole('button',{name:'Save'});
  await page.evaluate(()=>{
    document.documentElement.style.setProperty('--ad-color-control-background','#123456');
    document.documentElement.style.setProperty('--ad-color-control-foreground','#ffffff');
    document.documentElement.style.setProperty('--ad-color-control-border','#ffffff');
    document.documentElement.style.setProperty('--ad-control-focus-outline','3px solid rgb(255, 255, 0)');
  });
  for(const control of [select,button]) {
    expect(await control.evaluate(el=>getComputedStyle(el).backgroundColor)).toBe('rgb(18, 52, 86)');
    expect(await control.evaluate(el=>getComputedStyle(el).color)).toBe('rgb(255, 255, 255)');
  }
  await select.focus();
  expect(await select.evaluate(el=>getComputedStyle(el).outlineWidth)).toBe('3px');
  await page.emulateMedia({forcedColors:'active'});
  expect(await select.evaluate(el=>getComputedStyle(el).outlineStyle)).toBe('solid');
  await page.emulateMedia({forcedColors:'none'});
  await page.goto('/components/inputs-select/');
  await expect(page.getByLabel('Report format',{exact:true})).toBeVisible();
  await expect(page.locator('#component-prompt')).toContainText('docs/components/inputs/select.md');
  await scan(page);
  await page.goto('/components/button/');
  await expect(page.getByRole('button',{name:'Continue'})).toBeVisible();
  await expect(page.locator('#component-prompt')).toContainText('docs/components/button.md');
  await scan(page);
});

test.describe('themeable controls without JavaScript',()=>{
  test.use({javaScriptEnabled:false});
  test('native required validation, reset, disabled state and submission remain usable',async({page,browserName})=>{
    const base=`http://127.0.0.1:${process.env.A11Y_FIXTURE_PORT || 4382}`;
    await page.goto(`${base}/themed-controls-ssr`);
    const select=page.getByLabel('Format');
    await page.keyboard.press(tabKey(browserName));
    await expect(select).toBeFocused();
    await expect(select).toHaveValue('');
    expect(await select.evaluate(element=>element.validity.valueMissing)).toBe(true);
    await page.getByRole('button',{name:'Save'}).click();
    await expect(page).toHaveURL(`${base}/themed-controls-ssr`);
    await expect(select).toBeFocused();
    await expect(page.getByRole('button',{name:'Unavailable'})).toBeDisabled();
    await select.selectOption('html');
    await page.getByRole('button',{name:'Reset'}).click();
    await expect(select).toHaveValue('');
    await select.selectOption('text');
    await Promise.all([page.waitForURL(/format=text.*action=save/),page.getByRole('button',{name:'Save'}).click()]);
    await reflow(page);
    await page.goto('/components/inputs-select/');
    await expect(page.getByLabel('Report format',{exact:true})).toBeVisible();
    await page.getByLabel('Report format',{exact:true}).selectOption('html');
    await Promise.all([page.waitForURL(/format=html/),page.getByRole('button',{name:'Apply'}).click()]);
  });
});


test('Breadcrumbs Studio example preserves hierarchy, current page and theme spacing',async({page})=>{
  await page.goto('/components/navigation-breadcrumbs/');
  const nav=page.getByRole('navigation',{name:'Example breadcrumb'});
  await expect(nav.getByRole('listitem')).toHaveCount(3);
  await expect(nav.locator('[aria-current="page"]')).toHaveText('Breadcrumbs');
  await expect(nav.getByRole('link',{name:'Components'})).toHaveAttribute('href','#doc-anatomy');
  await page.evaluate(()=>document.documentElement.style.setProperty('--ad-space-24','30px'));
  expect(await nav.locator('ol').evaluate(element=>getComputedStyle(element).columnGap)).toBe('30px');
  await expect(page.locator('#component-prompt')).toContainText('docs/components/navigation/breadcrumbs.md');
  await reflow(page);await scan(page);
});

test.describe('Breadcrumbs without JavaScript',()=>{
  test.use({javaScriptEnabled:false});
  test('server-rendered navigation preserves order, current item, and keyboard links',async({page,browserName})=>{
    const base=`http://127.0.0.1:${process.env.A11Y_FIXTURE_PORT || 4382}`;
    await page.goto(`${base}/breadcrumbs-ssr`);
    const nav=page.getByRole('navigation',{name:'Breadcrumb'});
    await expect(nav.getByRole('listitem')).toHaveCount(3);
    await expect(nav.locator('[aria-current="page"]')).toHaveText('Getting started');
    await page.keyboard.press(tabKey(browserName));
    await expect(nav.getByRole('link',{name:'Home'})).toBeFocused();
    await page.keyboard.press(tabKey(browserName));
    await expect(nav.getByRole('link',{name:'Guides'})).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#guides$/);
    await reflow(page);
    await page.goto('/components/navigation-breadcrumbs/');
    await expect(page.getByRole('navigation',{name:'Example breadcrumb'})).toBeVisible();
    await expect(page.getByRole('button',{name:'Copy AI prompt'})).toBeHidden();
  });
});

test('scenario fixture exposes independent synthetic states and selectable choice',async({page})=>{
  const base=`http://127.0.0.1:${process.env.A11Y_FIXTURE_PORT || 4382}`;
  await page.goto(`${base}/scenarios`);
  for(const name of ['Loading','Empty','Error','Selected','Permission denied']) await expect(page.getByRole('heading',{name,exact:true})).toBeVisible();
  await expect(page.getByRole('status')).toHaveText('Loading example projects…');
  await expect(page.getByRole('radio',{name:'Meadow'})).toBeChecked();
  await page.getByRole('radio',{name:'Grove'}).check();
  await expect(page.getByRole('radio',{name:'Grove'})).toBeChecked();
  await page.getByRole('link',{name:'Permission denied',exact:true}).click();
  await expect(page).toHaveURL(/#denied$/);
  await reflow(page);await scan(page);
});

test.describe('scenario fixture without JavaScript',()=>{
  test.use({javaScriptEnabled:false});
  test('fragment navigation and radio selection work without scripts',async({page,browserName})=>{
    const base=`http://127.0.0.1:${process.env.A11Y_FIXTURE_PORT || 4382}`;
    await page.goto(`${base}/scenarios`);
    await page.keyboard.press(tabKey(browserName));
    await expect(page.getByRole('link',{name:'Loading',exact:true})).toBeFocused();
    await page.getByRole('link',{name:'Selected',exact:true}).click();
    await expect(page).toHaveURL(/#selected$/);
    await page.getByRole('radio',{name:'Grove'}).check();
    await expect(page.getByRole('radio',{name:'Grove'})).toBeChecked();
    await reflow(page);
  });
});


test('Figure Studio example exposes its content, caption, and theme spacing',async({page})=>{
  await page.goto('/components/content-figure/');
  const figure=page.locator('figure.ad-figure');
  await expect(figure.getByRole('img',{name:'Three bars increasing in height'})).toBeVisible();
  await expect(figure.locator('figcaption')).toHaveText('Example: values rise from left to right.');
  await page.evaluate(()=>document.documentElement.style.setProperty('--ad-space-8','20px'));
  expect(await figure.locator('figcaption').evaluate(element=>getComputedStyle(element).marginBlockStart)).toBe('20px');
  await expect(page.locator('#component-prompt')).toContainText('docs/components/content/figure.md');
  await reflow(page);await scan(page);
});

test.describe('Figure without JavaScript',()=>{
  test.use({javaScriptEnabled:false});
  test('server-rendered figure preserves caption, alternative and responsive image',async({page})=>{
    const base=`http://127.0.0.1:${process.env.A11Y_FIXTURE_PORT || 4382}`;
    await page.setViewportSize({width:320,height:800});
    await page.goto(`${base}/figure-ssr`);
    const figure=page.locator('figure').first();
    await expect(figure.getByRole('img',{name:'A green field'})).toBeVisible();
    await expect(figure.locator('figcaption')).toHaveText('A community park');
    await expect(page.locator('figure').nth(1).locator('figcaption')).toHaveCount(0);
    expect(await figure.locator('img').evaluate(el=>el.getBoundingClientRect().width)).toBeLessThanOrEqual(320);
    await reflow(page);
    await page.goto('/components/content-figure/');
    await expect(page.locator('figure.ad-figure figcaption')).toBeVisible();
    await expect(page.getByRole('button',{name:'Copy AI prompt'})).toBeHidden();
  });
});

test('Video Studio example has native controls, a transcript, and a linked annotation example',async({page})=>{
  await page.goto('/components/content-video/');
  const video=page.locator('video.ad-video');
  await expect(video).toHaveAttribute('controls','');
  await expect(video).toHaveAttribute('aria-label','Moving square sample');
  await expect(page.getByText('This silent sample shows a square moving across a pale background.')).toBeVisible();
  await expect(page.getByRole('link',{name:'Open the annotation example'})).toHaveAttribute('href','../../examples/media-annotation/');
  await expect(page.locator('#component-prompt')).toContainText('docs/components/content/video.md');
  await reflow(page);await scan(page);
});

test('annotation example progressively seeks the video with keyboard',async({page,browserName})=>{
  const base=`http://127.0.0.1:${process.env.A11Y_FIXTURE_PORT || 4382}`;
  await page.goto(`${base}/media-annotation/`);
  const video=page.locator('#sample-video');
  await expect.poll(()=>video.evaluate(element=>element.readyState),{timeout:10000}).toBeGreaterThanOrEqual(1);
  const link=page.getByRole('link',{name:'0:01 — The square moves toward the center.'});
  await link.focus();await page.keyboard.press('Enter');
  await expect(page).toHaveURL(`${base}/media-annotation/`);
  await expect.poll(()=>video.evaluate(element=>element.currentTime),{timeout:10000}).toBeGreaterThan(0.7);
  await expect(video).toBeFocused();
  await video.evaluate(element=>{element.muted=true;});
  await video.evaluate(element=>element.play());
  await expect.poll(()=>video.evaluate(element=>element.currentTime),{timeout:10000}).toBeGreaterThan(1.05);
  await video.evaluate(element=>element.pause());
  await expect(page.getByRole('heading',{name:'Visual transcript'})).toBeVisible();
  await reflow(page);await scan(page);
});

test.describe('video and annotations without JavaScript',()=>{
  test.use({javaScriptEnabled:false});
  test('server-rendered video and timestamp link retain native fallbacks',async({page})=>{
    const base=`http://127.0.0.1:${process.env.A11Y_FIXTURE_PORT || 4382}`;
    await page.goto(`${base}/video-ssr`);
    const video=page.locator('video.ad-video');
    await expect(video).toHaveAttribute('controls','');
    await expect.poll(()=>video.evaluate(element=>element.readyState),{timeout:10000}).toBeGreaterThanOrEqual(1);
    await expect(video.locator('source')).toHaveAttribute('src','/media-annotation/sample.webm');
    await page.goto(`${base}/media-annotation/`);
    await expect(page.getByRole('heading',{name:'Visual transcript'})).toBeVisible();
    const link=page.getByRole('link',{name:'0:01 — The square moves toward the center.'});
    await expect(link).toHaveAttribute('href','sample.webm#t=1');
    await expect(page.getByText(/JavaScript is off/)).toBeVisible();
    await reflow(page);
  });
});

test('Canvas Studio example draws and exposes its equivalent description',async({page})=>{
  await page.goto('/components/content-canvas/');
  const canvas=page.getByRole('img',{name:'Three example bars'});
  await expect(canvas).toBeVisible();
  await expect(canvas).toHaveAccessibleDescription('Three bars increase from left to right: 20, 40 and 60 units.');
  const color=await canvas.evaluate(element=>Array.from(element.getContext('2d').getImageData(45,130,1,1).data));
  expect(color).toEqual([36,92,55,255]);
  await expect(page.locator('#component-prompt')).toContainText('docs/components/content/canvas.md');
  await reflow(page);await scan(page);
});

test.describe('Canvas without JavaScript',()=>{
  test.use({javaScriptEnabled:false});
  test('server-rendered and Studio descriptions remain available while drawing is unavailable',async({page})=>{
    const base=`http://127.0.0.1:${process.env.A11Y_FIXTURE_PORT || 4382}`;
    await page.setViewportSize({width:320,height:800});
    await page.goto(`${base}/canvas-ssr`);
    const canvas=page.getByRole('img',{name:'Example values'});
    await expect(canvas).toHaveAccessibleDescription('Values increase from 20 to 40 to 60 units.');
    await expect(page.getByText('Values increase from 20 to 40 to 60 units.')).toBeVisible();
    expect(await canvas.evaluate(element=>element.getBoundingClientRect().width)).toBeLessThanOrEqual(320);
    await reflow(page);
    await page.goto('/components/content-canvas/');
    await expect(page.getByText('Three bars increase from left to right: 20, 40 and 60 units.')).toBeVisible();
    await expect(page.getByText('The canvas drawing needs JavaScript. The description remains available.')).toBeVisible();
    await expect(page.getByRole('button',{name:'Copy AI prompt'})).toBeHidden();
    await reflow(page);
  });
});
