import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

async function noOverflow(page) {
  // Animation callbacks do not run in JavaScript-disabled documents.
  await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth)).toBe(true);
}
async function scan(page) {
  const result=await new AxeBuilder({page}).analyze();
  expect(result.violations.map(({id,nodes})=>({id,targets:nodes.map(n=>n.target)}))).toEqual([]);
}

test('touch category navigation and invalid drafts stay recoverable',async({page})=>{
  await page.goto('/');
  // Verify actual delivered input instead of engine-specific maxTouchPoints.
  await page.evaluate(()=>{globalThis.touchInputs=0;document.addEventListener('touchstart',()=>{globalThis.touchInputs++;},{passive:true});});
  for(const name of ['Color','Spacing','Typography','Effects','Layout','Layers','Motion']) {
    await page.getByRole('radio',{name,exact:true}).tap();
    await expect(page.getByRole('radio',{name,exact:true})).toBeChecked();
    await noOverflow(page);
  }
  expect(await page.evaluate(()=>globalThis.touchInputs)).toBeGreaterThan(0);
  await page.getByRole('radio',{name:'Spacing',exact:true}).tap();
  await page.locator('#gap').selectOption('custom');
  await page.locator('#gap-custom').fill('');
  await expect(page.locator('#gap-custom')).toHaveAccessibleDescription(/between 8 and 32/);
  await expect(page.getByRole('button',{name:'Export CSS',exact:true})).toBeDisabled();
  await page.getByRole('radio',{name:'Motion',exact:true}).tap();
  await page.getByRole('button',{name:'Fix content spacing'}).tap();
  await expect(page.locator('#gap-custom')).toBeFocused();
  await page.locator('#gap-custom').fill('18');
  await expect(page.getByRole('button',{name:'Export CSS',exact:true})).toBeEnabled();
  await scan(page);
});

test('touch controls have adequate hit areas and reflow with expanded text',async({page})=>{
  await page.goto('/');
  for(const name of ['Color','Spacing','Layout','Layers','Effects']) {
    await page.getByRole('radio',{name,exact:true}).tap();
    for(const summary of await page.locator('#theme details:not([hidden]) > summary').all()) {
      if(!await summary.locator('..').evaluate(el=>el.open)) await summary.tap();
    }
    const undersized=await page.locator('button,a,input,select,summary').evaluateAll(nodes=>nodes.flatMap(node=>{
      if(node.matches(':disabled') || !node.getClientRects().length || getComputedStyle(node).visibility==='hidden') return [];
      // A labelled radio's clickable label is part of its target area.
      const target=node.matches('input[type="radio"]') ? node.closest('label') : node;
      const box=target.getBoundingClientRect();
      return box.width>=24 && box.height>=24 ? [] : [{tag:node.tagName,id:node.id,text:node.textContent.slice(0,40),width:box.width,height:box.height}];
    }));
    expect(undersized).toEqual([]);
    await scan(page);
  }
  await noOverflow(page);
  await page.emulateMedia({forcedColors:'active'});
  await expect(page.locator('#agent-component')).toHaveCSS('appearance','auto');
  expect((await page.locator('#agent-component').boundingBox()).height).toBeGreaterThanOrEqual(24);
  await page.emulateMedia({forcedColors:'none'});
  await page.setViewportSize({width:320,height:800});
  await page.addStyleTag({content:'html{font-size:200%}*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-block-end:2em!important}'});
  await noOverflow(page);
});

test('touch theme errors expose a usable summary and recover after correction',async({page},testInfo)=>{
  await page.goto('/');
  await page.getByRole('radio',{name:'Spacing',exact:true}).tap();
  await page.locator('#theme-spacing > summary').tap();
  await page.locator('#spacing-1').selectOption('0');
  await page.getByRole('button',{name:'Update theme',exact:true}).tap();
  await expect(page).toHaveTitle(/Check theme/);
  const summary=page.locator('[data-error-summary]');
  await expect(summary).toBeFocused();
  await summary.getByRole('link',{name:/Spacing 8 token/}).tap();
  await expect(page.locator('#spacing-1')).toBeFocused();
  await expect(page.locator('#spacing-1')).toHaveAccessibleDescription(/increase/);
  await noOverflow(page);
  await scan(page);
  await testInfo.attach('theme-error-touch',{body:await page.screenshot(),contentType:'image/png'});
  await page.locator('#spacing-1').selectOption('8');
  await page.getByRole('button',{name:'Update theme',exact:true}).tap();
  await expect(page.getByRole('status').filter({hasText:'Theme values updated'})).toBeVisible();
});

test('React and Vue composition remains operable by touch',async({page})=>{
  await page.goto(`http://127.0.0.1:${process.env.A11Y_FIXTURE_PORT || 4382}`);
  await page.getByRole('textbox',{name:'Display name'}).tap();
  await expect(page.getByRole('textbox',{name:'Display name'})).toHaveAccessibleDescription('Use the name your teammates recognize.');
  await page.getByRole('textbox',{name:'Display name'}).fill('Mobile editor');
  await page.getByRole('button',{name:'Save profile'}).tap();
  await expect(page.getByRole('status')).toHaveText('Profile saved.');
  await page.getByRole('button',{name:'Focus save'}).tap();
  await expect(page.getByRole('button',{name:'Save profile'})).toBeFocused();
  await page.getByRole('button',{name:'Enable preview'}).tap();
  await expect(page.getByRole('button',{name:'Enable preview'})).toHaveAttribute('aria-pressed','true');
  await expect(page.getByRole('button',{name:'Unavailable action'})).toBeDisabled();
  await noOverflow(page);await scan(page);
});

test.describe('JavaScript-disabled touch forms',()=>{
  test.use({javaScriptEnabled:false});
  test('foundation errors retain editable input on touch profiles',async({page})=>{
    await page.goto('/');
    await page.locator('#configuration details').filter({has:page.locator('#gap')}).locator('summary').tap();
    await page.locator('#gap').selectOption('custom');
    await page.locator('#gap-custom').fill('99');
    await page.getByRole('button',{name:'Update values',exact:true}).tap();
    await expect(page).toHaveTitle(/Check foundation/);
    await page.locator('[data-error-summary]').getByRole('link',{name:/Content spacing/}).tap();
    await expect(page.locator('#gap-custom')).toBeFocused();
    await expect(page.locator('#gap-custom')).toHaveValue('99');
    await expect(page.locator('#gap-custom')).toHaveAccessibleDescription(/8.*32/);
    await noOverflow(page);
    await page.locator('#gap-custom').fill('18');
    await page.getByRole('button',{name:'Update values',exact:true}).tap();
    await expect(page.getByRole('status').filter({hasText:'Values updated'})).toBeVisible();
    await expect(page.getByRole('link',{name:'Download tokens JSON',exact:true})).toBeVisible();
  });
  test('theme errors open their controls and link to correction without scripts',async({page})=>{
    await page.goto('/');
    await page.locator('#theme-spacing > summary').tap();
    await page.locator('#spacing-1').selectOption('0');
    await page.getByRole('button',{name:'Update theme',exact:true}).tap();
    await expect(page).toHaveTitle(/Check theme/);
    await page.locator('[data-error-summary]').getByRole('link',{name:/Spacing 8 token/}).tap();
    await expect(page.locator('#spacing-1')).toBeFocused();
    await expect(page.locator('#spacing-1')).toHaveAccessibleDescription(/increase/);
    await noOverflow(page);
    await page.locator('#spacing-1').selectOption('8');
    await page.getByRole('button',{name:'Update theme',exact:true}).tap();
    await expect(page.getByRole('status').filter({hasText:'Theme values updated'})).toBeVisible();
  });
});

test('enhanced documentation controls work by touch and fit the viewport',async({page})=>{
  await page.addInitScript(()=>{Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async()=>{}}});});
  await page.goto(`http://127.0.0.1:${process.env.A11Y_FIXTURE_PORT || 4382}/docs-enhanced`);
  for(const name of ['Copy block','Copy editor','Copy sandbox']) {
    const button=page.getByRole('button',{name});const box=await button.boundingBox();
    expect(box.width).toBeGreaterThanOrEqual(44);expect(box.height).toBeGreaterThanOrEqual(44);
  }
  await page.getByRole('button',{name:'Copy block'}).tap();
  await expect(page.getByRole('status').filter({hasText:'block copied.'})).toBeVisible();
  const editor=page.getByRole('textbox',{name:'Edit HTML and CSS'});
  await editor.tap();await editor.fill('<style>p{color:navy}</style><p>Touch preview</p>');
  await expect(page.frameLocator('iframe[title="Live preview"]').getByText('Touch preview')).toBeVisible();
  await noOverflow(page);await scan(page);
});

test.describe('enhanced documentation without JavaScript on touch devices',()=>{
  test.use({javaScriptEnabled:false});
  test('editor and initial preview remain usable',async({page})=>{
    await page.goto(`http://127.0.0.1:${process.env.A11Y_FIXTURE_PORT || 4382}/docs-enhanced`);
    const editor=page.getByRole('textbox',{name:'Edit HTML and CSS'});
    await editor.tap();await editor.fill('<p>Edited without JavaScript</p>');
    await expect(editor).toHaveValue('<p>Edited without JavaScript</p>');
    await expect(page.getByRole('button',{name:'Copy sandbox'})).toHaveCount(0);
    await expect(page.frameLocator('iframe[title="Live preview"]').getByText('Initial preview')).toBeVisible();
    await noOverflow(page);
  });
});

test('component library remains usable on touch screens',async({page})=>{
  await page.goto('/components/');
  await page.getByLabel('Component',{exact:true}).selectOption({label:'Field Group'});
  await expect(page.getByRole('heading',{name:'Field Group',exact:true})).toBeVisible();
  await expect(page.getByRole('heading',{name:'React component API'})).toBeVisible();
  await page.getByRole('radio',{name:'Post'}).check();
  await expect(page.getByRole('radio',{name:'Post'})).toBeChecked();
  await noOverflow(page);await scan(page);
});

test('Heading example reflows with enlarged text on touch screens',async({page})=>{
  await page.goto('/components/content-heading/');
  const heading=page.getByRole('heading',{name:'Account settings',level:3});
  await expect(heading).toBeVisible();
  await page.evaluate(()=>{document.documentElement.style.fontSize='32px';});
  expect(await heading.evaluate(element=>getComputedStyle(element).fontSize)).toBe('40px');
  await noOverflow(page);await scan(page);
});

test('Image example retains its alternative and reflows on touch screens',async({page})=>{
  await page.goto('/components/content-image/');
  const image=page.getByRole('img',{name:'A yellow sun above a green field'});
  await expect(image).toHaveJSProperty('naturalWidth',160);
  await page.evaluate(()=>{document.documentElement.style.fontSize='32px';});
  await noOverflow(page);await scan(page);
});

test('Navigation example wraps and remains usable on touch screens',async({page})=>{
  await page.goto('/components/navigation-navigation/');
  const nav=page.getByRole('navigation',{name:'Example',exact:true});
  await page.evaluate(()=>{document.documentElement.style.fontSize='32px';});
  await nav.getByRole('link',{name:'Component API'}).tap();
  await expect(page).toHaveURL(/#doc-react-component-api$/);
  await noOverflow(page);await scan(page);
});

test('Card example reflows with enlarged text on touch screens',async({page})=>{
  await page.goto('/components/content-card/');
  const card=page.locator('article.ad-card');
  await page.evaluate(()=>{document.documentElement.style.fontSize='32px';});
  await expect(card.getByRole('heading',{name:'Account settings'})).toBeVisible();
  await card.getByRole('link',{name:'Explore the Card API'}).tap();
  await expect(page).toHaveURL(/#doc-react-component-api$/);
  await noOverflow(page);await scan(page);
});

test('Background example reflows with enlarged text on touch screens',async({page})=>{
  await page.goto('/components/content-background/');
  const background=page.locator('.background-demo');
  await page.evaluate(()=>{document.documentElement.style.fontSize='32px';});
  await expect(background.getByRole('heading',{name:'Welcome'})).toBeVisible();
  await background.getByRole('link',{name:'Explore the Background API'}).tap();
  await expect(page).toHaveURL(/#doc-react-component-api$/);
  await noOverflow(page);await scan(page);
});

test('Header example wraps and remains usable on touch screens',async({page})=>{
  await page.goto('/components/navigation-header/');
  const header=page.locator('header.ad-header');
  await page.evaluate(()=>{document.documentElement.style.fontSize='32px';});
  await expect(header.getByRole('link',{name:'Example home'})).toBeVisible();
  await header.getByRole('link',{name:'Component API'}).tap();
  await expect(page).toHaveURL(/#doc-react-component-api$/);
  await noOverflow(page);await scan(page);
});

test('static media preview reflows on touch screens with enlarged text',async({page})=>{
  const base=`http://127.0.0.1:${process.env.A11Y_FIXTURE_PORT || 4382}`;
  await page.goto(`${base}/media-evaluation/preview.html`);
  await page.evaluate(()=>{document.documentElement.style.fontSize='32px';});
  await expect(page.getByRole('img',{name:'A square with red, green, blue, and white quadrants'})).toBeVisible();
  await noOverflow(page);await scan(page);
});

test('Footer example wraps and remains usable on touch screens',async({page})=>{
  await page.goto('/components/navigation-footer/');
  const footer=page.locator('footer.ad-footer');
  await page.evaluate(()=>{document.documentElement.style.fontSize='32px';});
  await expect(footer.getByText('Example project')).toBeVisible();
  await footer.getByRole('link',{name:'Component API'}).tap();
  await expect(page).toHaveURL(/#doc-react-component-api$/);
  await noOverflow(page);await scan(page);
});

test('Main example reflows with enlarged text on touch screens',async({page})=>{
  await page.goto('/components/layout-main/');
  const sample=page.locator('.main-demo');
  await page.evaluate(()=>{document.documentElement.style.fontSize='32px';});
  await expect(sample.getByRole('heading',{name:'Overview'})).toBeVisible();
  await sample.getByRole('link',{name:'Explore the Main API'}).tap();
  await expect(page).toHaveURL(/#doc-react-component-api$/);
  await noOverflow(page);await scan(page);
});

test('Form example keeps native controls usable on touch screens',async({page})=>{
  await page.goto('/components/inputs-form/');
  await page.evaluate(()=>{document.documentElement.style.fontSize='32px';});
  const field=page.getByLabel('Example text (required)');
  await field.fill('sample');
  await Promise.all([page.waitForURL(/\?example=sample#demo-title$/),page.getByRole('button',{name:'Submit example'}).tap()]);
  await noOverflow(page);await scan(page);
});

test.describe('secure form reference without JavaScript on touch screens',()=>{
  test.use({javaScriptEnabled:false});
  test('validation feedback and correction reflow',async({page})=>{
    const {createServer}=await import('node:http');
    const {createSecureFormHandler}=await import('../../examples/secure-form/server.js');
    const server=createServer(createSecureFormHandler());
    await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
    try {
      await page.goto(`http://127.0.0.1:${server.address().port}/secure-form`);
      await page.evaluate(()=>{document.documentElement.style.fontSize='32px';});
      await page.getByLabel('Name (required)').fill('A ');
      const [rejected]=await Promise.all([page.waitForResponse(response=>response.url().endsWith('/secure-form') && response.request().method()==='POST'),page.getByRole('button',{name:'Send'}).tap()]);
      expect(rejected.status()).toBe(422);
      await expect(page.getByRole('heading',{name:'Your form was not submitted'})).toBeVisible();
      await expect(page.getByLabel('Name (required)')).toHaveValue('A ');
      await noOverflow(page);
      await page.getByLabel('Name (required)').fill('Alex');
      await Promise.all([page.waitForURL(/\/secure-form\/success$/),page.getByRole('button',{name:'Send'}).tap()]);
      await expect(page.getByRole('heading',{name:'Form complete'})).toBeVisible();
      await noOverflow(page);
    } finally {await new Promise((resolve,reject)=>server.close(error=>error ? reject(error) : resolve()));}
  });
});

test('Content Section example reflows with enlarged text on touch screens',async({page})=>{
  await page.goto('/components/layout-content-section/');
  const sample=page.getByRole('region',{name:'Features',exact:true});
  await page.evaluate(()=>{document.documentElement.style.fontSize='32px';});
  await expect(sample.getByRole('heading',{name:'Features'})).toBeVisible();
  await sample.getByRole('link',{name:'Explore the Content Section API'}).tap();
  await expect(page).toHaveURL(/#doc-react-component-api$/);
  await noOverflow(page);await scan(page);
});


test('Aside example reflows with enlarged text on touch screens',async({page})=>{
  await page.goto('/components/layout-aside/');
  const sample=page.getByRole('complementary',{name:'Related resources'});
  await page.evaluate(()=>{document.documentElement.style.fontSize='32px';});
  await expect(sample.getByRole('heading',{name:'Related resources'})).toBeVisible();
  await sample.getByRole('link',{name:'Explore the Aside API'}).tap();
  await expect(page).toHaveURL(/#doc-react-component-api$/);
  await noOverflow(page);await scan(page);
});

test('Skip Link example remains usable at enlarged text on touch screens',async({page})=>{
  await page.goto('/components/navigation-skip-link/');
  await page.evaluate(()=>{document.documentElement.style.fontSize='32px';});
  await page.getByRole('link',{name:'Skip to example content'}).tap();
  await expect(page.locator('#skip-demo-target')).toBeFocused();
  await noOverflow(page);await scan(page);
});

test('themeable controls remain readable and usable with enlarged text',async({page})=>{
  await page.goto('/components/inputs-select/');
  await page.evaluate(()=>{document.documentElement.style.fontSize='32px';});
  const select=page.getByLabel('Report format',{exact:true});
  await select.selectOption('html');
  await expect(select).toHaveValue('html');
  await expect(page.getByRole('button',{name:'Apply'})).toBeVisible();
  await noOverflow(page);await scan(page);
});


test('Breadcrumbs wrap and remain usable with enlarged text on touch screens',async({page})=>{
  await page.goto('/components/navigation-breadcrumbs/');
  const nav=page.getByRole('navigation',{name:'Example breadcrumb'});
  await page.evaluate(()=>{document.documentElement.style.fontSize='32px';});
  await expect(nav.getByRole('listitem')).toHaveCount(3);
  await nav.getByRole('link',{name:'Components'}).tap();
  await expect(page).toHaveURL(/#doc-anatomy$/);
  await noOverflow(page);await scan(page);
});

test('scenario fixture reflows and preserves usable choices on touch screens',async({page})=>{
  const base=`http://127.0.0.1:${process.env.A11Y_FIXTURE_PORT || 4382}`;
  await page.goto(`${base}/scenarios`);
  await page.evaluate(()=>{document.documentElement.style.fontSize='32px';});
  await page.getByRole('radio',{name:'Grove'}).check();
  await expect(page.getByRole('radio',{name:'Grove'})).toBeChecked();
  await noOverflow(page);await scan(page);
});


test('Figure example reflows with enlarged text on touch screens',async({page})=>{
  await page.goto('/components/content-figure/');
  await page.evaluate(()=>{document.documentElement.style.fontSize='32px';});
  await expect(page.locator('figure.ad-figure figcaption')).toBeVisible();
  await noOverflow(page);await scan(page);
});

test('Video and annotations remain readable on touch screens with enlarged text',async({page})=>{
  await page.goto('/components/content-video/');
  await page.evaluate(()=>{document.documentElement.style.fontSize='32px';});
  await expect(page.locator('video.ad-video')).toBeVisible();
  await noOverflow(page);await scan(page);
  const base=`http://127.0.0.1:${process.env.A11Y_FIXTURE_PORT || 4382}`;
  await page.goto(`${base}/media-annotation/`);
  await expect(page.getByRole('heading',{name:'Annotations',exact:true})).toBeVisible();
  await noOverflow(page);await scan(page);
});

test('Canvas description reflows with enlarged text on touch screens',async({page})=>{
  await page.goto('/components/content-canvas/');
  await page.evaluate(()=>{document.documentElement.style.fontSize='32px';});
  await expect(page.getByRole('img',{name:'Three example bars'})).toBeVisible();
  await expect(page.getByText('Three bars increase from left to right: 20, 40 and 60 units.')).toBeVisible();
  await noOverflow(page);await scan(page);
});
