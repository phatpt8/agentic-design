import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const api='**/api/settings**';
const field=name=>`#${name}`;

async function fieldState(page,disabled) {
  // Playwright's disabled matcher does not model FIELDSET itself consistently.
  // Check its native property and the actual inherited behavior on controls.
  // Keep the inspected callback synchronous in JavaScript-disabled Firefox.
  await expect.poll(()=>page.evaluate(()=>document.getElementById('settings-fields').disabled)).toBe(disabled);
  for(const id of ['display-name','email','notifications']) {
    if(disabled) await expect(page.locator(`#${id}`)).toBeDisabled();
    else await expect(page.locator(`#${id}`)).toBeEnabled();
  }
}

async function ready(page) {
  await expect(page.locator('#settings-form')).toHaveAttribute('aria-busy','false');
  await fieldState(page,false);
  await expect(page.locator('#save-settings')).toBeEnabled();
  await expect(page.locator('#save-settings')).not.toHaveAttribute('aria-disabled','true');
}
async function open(page,query='') {
  await page.goto(`/${query}`);
  await ready(page);
}
async function revision(page) {
  const match=(await page.locator('#settings-version').innerText()).match(/\d+/);
  expect(match).not.toBeNull();
  return Number(match[0]);
}
async function relationships(page) {
  const problems=await page.evaluate(()=>{
    const issues=[],ids=new Map();
    for(const element of document.querySelectorAll('[id]')) {
      if(ids.has(element.id)) issues.push(`Duplicate id: ${element.id}`);
      ids.set(element.id,element);
    }
    for(const element of document.querySelectorAll('[aria-describedby],[aria-labelledby],[aria-controls]')) {
      for(const attribute of ['aria-describedby','aria-labelledby','aria-controls']) {
        for(const id of (element.getAttribute(attribute)||'').split(/\s+/).filter(Boolean)) {
          if(!ids.has(id)) issues.push(`Missing ${attribute} target: ${id}`);
        }
      }
    }
    for(const label of document.querySelectorAll('label[for]')) if(!label.control) issues.push(`Unassociated label: ${label.htmlFor}`);
    for(const element of document.querySelectorAll('[tabindex]')) if(element.tabIndex>0) issues.push(`Positive tabindex: ${element.id}`);
    if(document.querySelectorAll('main').length!==1) issues.push('Expected one main');
    if(document.querySelectorAll('h1').length!==1) issues.push('Expected one page heading');
    return issues;
  });
  expect(problems).toEqual([]);
  await expect(page.getByRole('form',{name:'Account settings',exact:true})).toHaveCount(1);
}
async function scan(page) {
  const result=await new AxeBuilder({page}).analyze();
  expect(result.violations.map(({id,nodes})=>({id,targets:nodes.map(node=>node.target)}))).toEqual([]);
}
async function discardAndReload(page) {
  await page.locator('#reload-settings').click();
  await expect(page.locator('#reload-confirmation')).toBeVisible();
  await page.locator('#discard-and-reload').click();
  await ready(page);
}

test('initial loading locks editing and exposes pending status before data arrives',async({page})=>{
  let release;
  const gate=new Promise(resolve=>{release=resolve;});
  await page.route(api,async route=>{
    if(route.request().method()==='GET') await gate;
    await route.continue();
  });
  try {
    await page.goto('/');
    await expect(page.locator('#settings-form')).toHaveAttribute('aria-busy','true');
    await fieldState(page,true);
    await expect(page.locator('#feedback')).toContainText(/load/i);
    await relationships(page);
  } finally {release();}
  await ready(page);
  await expect(page.getByLabel('Display name',{exact:true})).toBeEditable();
  await expect(page.getByLabel('Email address',{exact:true})).toBeEditable();
});

test('one product experience includes the same recovery scenarios without company-size tiers',async({page})=>{
  await open(page);
  await expect(page.locator('#example-profile,[data-profile],input[name="profile"],select[name="profile"]')).toHaveCount(0);
  await expect(page.locator('body')).not.toContainText(/startup|enterprise/i);
  await expect(page.locator('.context-chip')).toHaveText('Explicit save');
  await expect(page.locator('#adaptation-title')).toHaveText('Simple, reliable settings');
  await expect(page.locator('#context-summary')).toContainText('Workspace Atlas');
  await expect(page.locator('#save-settings')).toBeEnabled();
  await expect(page.locator('#reload-settings')).toBeVisible();
  await page.getByText('Try another scenario',{exact:true}).click();
  for(const scenario of ['success','load-error','save-error','conflict','forbidden']) {
    await expect(page.locator(`#example-scenario option[value="${scenario}"]`)).toHaveCount(1);
  }
  await relationships(page);
});

test('invalid fields retain values, associate errors, and focus a useful summary',async({page})=>{
  await open(page);
  await page.locator('#display-name').fill('');
  await page.locator('#email').fill('not-an-email');
  await page.locator('#save-settings').click();
  await expect(page.locator('#error-summary')).toBeVisible();
  await expect(page.locator('#error-summary')).toBeFocused();
  for(const name of ['display-name','email']) {
    await expect(page.locator(field(name))).toHaveAttribute('aria-invalid','true');
    await expect(page.locator(field(name))).toHaveAttribute('aria-describedby',new RegExp(`${name}-error`));
    await expect(page.locator(`#${name}-error`)).toBeVisible();
  }
  await expect(page.locator('#email')).toHaveValue('not-an-email');
  await page.locator('#error-summary a[href="#email"]').click();
  await expect(page.locator('#email')).toBeFocused();
  await relationships(page);
  await scan(page);
  await page.locator('#display-name').fill('Valid account');
  await page.locator('#email').fill('account@example.com');
  await page.locator('#save-settings').click();
  await expect(page.locator('#feedback')).toContainText(/settings saved/i);
  await expect(page.locator('#error-summary')).toBeHidden();
  await expect(page.locator('#display-name')).not.toHaveAttribute('aria-invalid','true');
  await expect(page.locator('#email')).not.toHaveAttribute('aria-invalid','true');
});

test('saving freezes a snapshot, suppresses duplicate submits, and retains button focus',async({page})=>{
  await open(page);
  const before=await revision(page);
  await page.locator('#display-name').fill('Snapshot name');
  await page.locator('#notifications').check();
  let release,started;
  const gate=new Promise(resolve=>{release=resolve;});
  const requested=new Promise(resolve=>{started=resolve;});
  const requests=[];
  await page.route(api,async route=>{
    if(route.request().method()==='PUT') {
      requests.push(route.request().postDataJSON());started();await gate;
    }
    await route.continue();
  });
  try {
    await page.locator('#save-settings').focus();
    await page.locator('#save-settings').press('Enter');
    await requested;
    await expect(page.locator('#settings-form')).toHaveAttribute('aria-busy','true');
    await fieldState(page,true);
    await expect(page.locator('#save-settings')).toHaveAttribute('aria-disabled','true');
    await expect(page.locator('#save-settings')).toBeFocused();
    await page.locator('#save-settings').press('Enter');
    await page.locator('#settings-form').evaluate(form=>{form.requestSubmit();form.requestSubmit();});
  } finally {release();}
  await expect(page.locator('#feedback')).toContainText(/settings saved/i);
  await ready(page);
  expect(requests).toHaveLength(1);
  expect(requests[0]).toMatchObject({settings:{displayName:'Snapshot name',notifications:true},expectedVersion:before});
  expect(await revision(page)).toBe(before+1);
});

test('successful save normalizes values and persists through a fresh document load',async({page})=>{
  await open(page);
  const before=await revision(page);
  await page.locator('#display-name').fill('  Saved account  ');
  await page.locator('#email').fill('saved@example.com');
  await page.locator('#notifications').uncheck();
  // Native keyboard submission should use the same validated save path.
  await page.locator('#email').press('Enter');
  await expect(page.locator('#feedback')).toContainText(/settings saved/i);
  await expect(page.locator('#display-name')).toHaveValue('Saved account');
  expect(await revision(page)).toBe(before+1);
  await page.reload();
  await ready(page);
  await expect(page.locator('#display-name')).toHaveValue('Saved account');
  await expect(page.locator('#email')).toHaveValue('saved@example.com');
  await expect(page.locator('#notifications')).not.toBeChecked();
  expect(await revision(page)).toBe(before+1);
});

test('a rejected save retains the draft and allows an explicit successful retry',async({page})=>{
  await open(page,'?scenario=save-error');
  const before=await revision(page);
  await page.locator('#display-name').fill('Retained draft');
  await page.locator('#email').fill('retry@example.com');
  await page.locator('#save-settings').click();
  await ready(page);
  await expect(page.locator('#feedback')).toContainText(/could not|failed|unavailable|try again/i);
  await expect(page.locator('#display-name')).toHaveValue('Retained draft');
  await expect(page.locator('#email')).toHaveValue('retry@example.com');
  expect(await revision(page)).toBe(before);
  await scan(page);
  await page.locator('#save-settings').click();
  await expect(page.locator('#feedback')).toContainText(/settings saved/i);
  expect(await revision(page)).toBe(before+1);
});

test('initial data-load failure has a retry path without exposing editable stale data',async({page})=>{
  await page.goto('/?scenario=load-error');
  await expect(page.locator('#retry-load')).toBeVisible();
  await expect(page.locator('#retry-load')).toBeEnabled();
  await fieldState(page,true);
  await expect(page.locator('#feedback')).toContainText(/load|unavailable|retry/i);
  await relationships(page);
  await page.locator('#retry-load').click();
  await ready(page);
  await expect(page.locator('#retry-load')).toBeHidden();
});

test('stale-version failure preserves edits until explicit reconciliation',async({page})=>{
  await open(page,'?workspace=alpha&scenario=conflict');
  const before=await revision(page);
  await page.locator('#display-name').fill('My conflicting change');
  await page.locator('#save-settings').click();
  await expect(page.locator('#feedback')).toContainText(/changed|conflict|another|newer/i);
  await expect(page.locator('#display-name')).toHaveValue('My conflicting change');
  expect(await revision(page)).toBe(before);
  await discardAndReload(page);
  await expect(page.locator('#display-name')).toHaveValue('Updated by another editor');
  expect(await revision(page)).toBeGreaterThan(before);
  await page.locator('#display-name').fill('Reviewed after reload');
  await page.locator('#save-settings').click();
  await expect(page.locator('#feedback')).toContainText(/settings saved/i);
});

test('lost save response is unknown rather than a rollback and requires reconciliation',async({page})=>{
  await open(page,'');
  const before=await revision(page);
  await page.locator('#display-name').fill('Committed before response loss');
  await page.route(api,async route=>{
    if(route.request().method()==='PUT') {
      const response=await route.fetch();expect(response.ok()).toBe(true);
      await route.abort('failed');
    } else await route.continue();
  });
  await page.locator('#save-settings').click();
  await expect(page.locator('#feedback')).toContainText(/confirm|unknown|uncertain/i);
  await expect(page.locator('#display-name')).toHaveValue('Committed before response loss');
  await expect(page.locator('#save-settings')).toHaveAttribute('aria-disabled','true');
  expect(await revision(page)).toBe(before);
  await discardAndReload(page);
  await expect(page.locator('#display-name')).toHaveValue('Committed before response loss');
  expect(await revision(page)).toBe(before+1);
});

test('permission-denied settings are read-only and the service rejects writes',async({page})=>{
  await page.goto('/?workspace=alpha&scenario=forbidden');
  await expect(page.locator('#settings-form')).toHaveAttribute('aria-busy','false');
  await fieldState(page,true);
  await expect(page.locator('#save-settings')).toBeDisabled();
  await expect(page.locator('#feedback')).toContainText(/permission|read.only|not allowed|access/i);
  const response=await page.request.put('/api/settings?workspace=alpha&scenario=forbidden',{
    data:{settings:{displayName:'Not permitted',email:'denied@example.com',notifications:true},expectedVersion:await revision(page)}
  });
  expect(response.status()).toBe(403);
  await relationships(page);
  await scan(page);
});

test('workspaces do not reuse another scope’s settings',async({page})=>{
  await open(page,'?workspace=alpha');
  await page.locator('#display-name').fill('Alpha workspace setting');
  await page.locator('#save-settings').click();
  await expect(page.locator('#feedback')).toContainText(/settings saved/i);
  await open(page,'?workspace=beta');
  await expect(page.locator('#display-name')).not.toHaveValue('Alpha workspace setting');
  await page.locator('#display-name').fill('Beta workspace setting');
  await page.locator('#save-settings').click();
  await expect(page.locator('#feedback')).toContainText(/settings saved/i);
  await open(page,'?workspace=alpha');
  await expect(page.locator('#display-name')).toHaveValue('Alpha workspace setting');
  await expect(page.locator('#display-name')).not.toHaveValue('Beta workspace setting');
});

test('reload offers an explicit keep-or-discard choice for unsaved edits',async({page})=>{
  await open(page);
  const original=await page.locator('#display-name').inputValue();
  await page.locator('#display-name').fill('Unsaved edit');
  await page.locator('#reload-settings').click();
  await expect(page.locator('#reload-confirmation')).toBeVisible();
  await expect(page.locator('#discard-and-reload')).toBeFocused();
  await page.locator('#keep-editing').click();
  await expect(page.locator('#reload-confirmation')).toBeHidden();
  await expect(page.locator('#display-name')).toHaveValue('Unsaved edit');
  await discardAndReload(page);
  await expect(page.locator('#display-name')).toHaveValue(original);
});

test('changing demo context preserves a draft until explicit discard and navigation',async({page})=>{
  await open(page);
  await page.locator('#display-name').fill('Draft in the current example');
  await page.getByText('Try another scenario',{exact:true}).click();
  await page.locator('#example-workspace').selectOption('beta');
  await page.locator('#open-example').click();
  await expect(page.locator('#context-confirmation')).toBeVisible();
  await expect(page.locator('#discard-and-open')).toBeFocused();
  await expect(page.locator('#display-name')).toHaveValue('Draft in the current example');
  await page.locator('#keep-current-example').click();
  await expect(page.locator('#context-confirmation')).toBeHidden();
  await expect(page.locator('#display-name')).toHaveValue('Draft in the current example');
  await expect(page.locator('#open-example')).toBeFocused();
  await page.locator('#open-example').click();
  await expect(page.locator('#context-confirmation')).toBeVisible();
  await Promise.all([
    page.waitForURL(url=>url.searchParams.get('workspace')==='beta'),
    page.locator('#discard-and-open').click()
  ]);
  await ready(page);
  await expect(page.locator('#display-name')).toHaveValue('Taylor Chen');
  await expect(page.locator('#context-summary')).toContainText('Workspace Beacon');
  await relationships(page);
});

test('narrow layouts, expanded text, and evaluated semantic states remain usable',async({page})=>{
  await open(page);
  await relationships(page);
  await scan(page);
  await page.setViewportSize({width:320,height:800});
  await page.addStyleTag({content:'html{font-size:200%}*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-block-end:2em!important}'});
  await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  for(const id of ['display-name','email','save-settings','reload-settings']) {
    const bounds=await page.locator(`#${id}`).boundingBox();
    expect(bounds).not.toBeNull();expect(bounds.width).toBeGreaterThan(0);
  }
  await page.locator('#display-name').fill('Accessible saved name');
  await page.locator('#save-settings').click();
  await expect(page.locator('#feedback')).toContainText(/settings saved/i);
  await relationships(page);
  await scan(page);
});

test('destroy aborts an owned load, ignores its late response, and removes submission handling',async({page})=>{
  await open(page);
  const result=await page.evaluate(async()=>{
    const {mountSettingsForm}=await import('/src/patterns/settings-form/controller.js');
    // Replace the live view so its original controller cannot receive our events.
    const existing=document.querySelector('#settings-app');
    const root=existing.cloneNode(true);existing.replaceWith(root);
    let complete,signal,loadCalls=0,saveCalls=0;
    const pending=new Promise(resolve=>{complete=resolve;});
    const controller=mountSettingsForm(root,{
      load:options=>{loadCalls++;signal=options.signal;return pending;},
      save:async()=>{saveCalls++;throw new Error('A destroyed view must not save.');}
    });
    const snapshot=root.outerHTML;
    controller.destroy();controller.destroy();
    const aborted=signal.aborted;
    complete({settings:{displayName:'Obsolete response',email:'obsolete@example.com',notifications:true},version:99,canSave:true});
    await Promise.resolve();await Promise.resolve();
    const unchanged=root.outerHTML===snapshot;
    const submit=new Event('submit',{bubbles:true,cancelable:true});
    root.querySelector('#settings-form').dispatchEvent(submit);
    return {aborted,unchanged,loadCalls,saveCalls,submitIntercepted:submit.defaultPrevented};
  });
  expect(result).toEqual({aborted:true,unchanged:true,loadCalls:1,saveCalls:0,submitIntercepted:false});
});

test.describe('native forms with JavaScript disabled',()=>{
  test.use({javaScriptEnabled:false});
  test('server validation retains values and native submission recovers to success',async({page})=>{
    await page.goto('/');
    await fieldState(page,false);
    await page.locator('#display-name').fill('');
    await page.locator('#email').fill('invalid-address');
    await page.locator('#save-settings').click();
    await expect(page.locator('#error-summary')).toBeVisible();
    await expect(page.locator('#error-summary')).toBeFocused();
    await expect(page.locator('#email')).toHaveValue('invalid-address');
    await expect(page.locator('#email')).toHaveAttribute('aria-invalid','true');
    await relationships(page);
    await page.locator('#display-name').fill('Native saved account');
    await page.locator('#email').fill('native@example.com');
    await page.locator('#save-settings').click();
    await expect(page.locator('#feedback')).toContainText(/settings saved/i);
    await expect(page).toHaveURL(/\/$|\/\?/);
    await expect(page.locator('#display-name')).toHaveValue('Native saved account');
    await expect(page.locator('#error-summary')).toBeHidden();
  });
  test('server save failure retains the native form for a successful explicit retry',async({page})=>{
    await page.goto('/?scenario=save-error');
    await page.locator('#display-name').fill('Native retry draft');
    await page.locator('#save-settings').click();
    await expect(page.locator('#feedback')).toContainText(/could not|failed|unavailable|try again/i);
    await expect(page.locator('#display-name')).toHaveValue('Native retry draft');
    await page.locator('#save-settings').click();
    await expect(page.locator('#feedback')).toContainText(/settings saved/i);
    await expect(page.locator('#display-name')).toHaveValue('Native retry draft');
  });
});
