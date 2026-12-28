import {assertValidHtml} from './html-validation.js';
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import { before, after, test } from 'node:test';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import '../src/tokens.js';
import { parseValues, validateValues, renderNoJs } from '../scripts/no-js.js';
import { parseTheme } from '../scripts/theme-form.js';

let server;
let base;
before(async()=>{
  server=spawn(process.execPath,['scripts/studio-server.js'],{
    cwd:new URL('..',import.meta.url),
    env:{...process.env,STUDIO_PORT:'0'},stdio:['ignore','pipe','pipe'],
  });
  base=await new Promise((resolve,reject)=>{
    let output=''; let diagnostics='';
    const timer=setTimeout(()=>reject(new Error(`Studio did not start: ${diagnostics}`)),10000);
    server.stderr.on('data',chunk=>{diagnostics+=chunk;});
    server.once('error',error=>{clearTimeout(timer);reject(error);});
    server.once('exit',code=>{clearTimeout(timer);reject(new Error(`Studio exited ${code}: ${diagnostics}`));});
    server.stdout.on('data',chunk=>{
      output+=chunk;
      const address=output.match(/http:\/\/127\.0\.0\.1:\d+/);
      if(address){clearTimeout(timer);resolve(address[0]);}
    });
  });
});
after(async()=>{
  if(server && server.exitCode===null){const exited=once(server,'exit');server.kill();await exited;}
});
const foundation=()=>new URLSearchParams(Object.entries(globalThis.AgenticTokens.defaults).map(([key,value])=>[key,String(value)]));
function theme(){
  const t=globalThis.AgenticTokens.defaultTheme;
  return new URLSearchParams([
    ...t.spacing.map((v,i)=>[`spacing-${i}`,String(v)]),
    ...t.radius.map((v,i)=>[`radius-${i}`,String(v)]),
    ...Object.entries(t.zIndex).map(([k,v])=>[`z-${k}`,String(v)]),
    ...Object.entries(t.breakpoints).map(([k,v])=>[`breakpoint-${k}`,String(v)]),
    ...Object.entries(t.interaction),
  ]);
}
async function post(path,params){
  const response=await fetch(`${base}${path}`,{method:'POST',body:params});
  const html=await response.text();
  await assertValidHtml(html,`response-${path.slice(1)}.html`);
  return {response,html};
}

test('foundation errors retain submitted colors and editable values with linked feedback',async()=>{
  const params=foundation();params.set('accent','#d72d52');params.set('gap','custom');params.set('gap-custom','99');
  assert.equal(parseValues(params),null);
  assert.equal(validateValues(params).errors[0].id,'gap-custom');
  const {response,html}=await post('/configure',params);
  assert.equal(response.status,422);
  assert.match(response.headers.get('content-type'),/text\/html/);
  assert.equal(response.headers.get('cache-control'),'no-store');
  assert.match(html,/<title>Check foundation values/);
  assert.match(html,/data-error-summary tabindex="-1"/);
  assert.match(html,/href="#gap-custom"/);
  assert.match(html,/id="gap-custom"[^>]*value="99"[^>]*aria-invalid="true"[^>]*aria-describedby="gap-hint gap-error"/);
  assert.match(html,/id="gap-error"[^>]*>Content spacing \(px\): enter a number from 8 to 32/);
  assert.match(html,/id="accent"[^>]*value="#d72d52"/);
  assert.match(html,/<details class="settings-panel" open><summary>Spacing/);
  assert.match(html,/preview below shows default foundation values/);
  assert.doesNotMatch(html,/<a\b[^>]*\bdownload=/);
  params.set('gap-custom','18');
  const recovered=await post('/configure',params);
  assert.equal(recovered.response.status,200);
  assert.match(recovered.html,/<title>Foundation updated/);
  assert.match(recovered.html,/Values updated\./);
  assert.match(recovered.html,/--ad-space-base: 18px/);
  assert.match(recovered.html,/download="foundation.tokens.json"/);
  assert.doesNotMatch(recovered.html,/data-error-summary/);
});

test('malformed no-JS colors remain correctable text and escaped in errors',async()=>{
  const params=foundation();params.set('text','<bad>');
  const {response,html}=await post('/configure',params);
  assert.equal(response.status,422);
  assert.match(html,/href="#text"/);
  assert.match(html,/id="text" name="text" type="text" value="&lt;bad&gt;" aria-invalid="true" aria-describedby="text-error"/);
  assert.match(html,/id="text-error"/);
  assert.doesNotMatch(html,/value="<bad>"/);
});

test('theme order errors identify visible fields and recover without losing other values',async()=>{
  const params=theme();params.set('spacing-1','0');params.set('breakpoint-md','custom');params.set('breakpoint-md-custom','950');
  const {response,html}=await post('/theme',params);
  assert.equal(response.status,422);
  assert.match(html,/<title>Check theme values/);
  assert.match(html,/data-error-summary tabindex="-1"/);
  assert.match(html,/href="#spacing-1"/);
  assert.match(html,/id="spacing-1" name="spacing-1" aria-invalid="true" aria-describedby="spacing-1-hint spacing-1-error"/);
  assert.match(html,/id="breakpoint-md-custom"[^>]*value="950"/);
  assert.match(html,/id="theme-spacing" open/);
  assert.match(html,/preview below shows the default theme/);
  assert.doesNotMatch(html,/<a\b[^>]*\bdownload=/);
  params.set('spacing-1','8');
  const recovered=await post('/theme',params);
  assert.equal(recovered.response.status,200);
  assert.match(recovered.html,/<title>Theme updated/);
  assert.match(recovered.html,/Theme values updated\./);
  assert.match(recovered.html,/download="agentic-theme.json"/);
  assert.doesNotMatch(recovered.html,/data-error-summary/);
});

test('theme scalar and effect errors report active custom controls',()=>{
  const scalar=theme();scalar.set('z-modal','custom');scalar.set('z-modal-custom','1.5');
  assert.equal(parseTheme(scalar).errors[0].id,'z-modal-custom');
  const effect=theme();effect.set('focusOutline','custom');effect.set('focusOutline-custom','0px solid #ffffff');
  assert.equal(parseTheme(effect).errors[0].id,'focusOutline-custom');
  const blank=theme();blank.set('radius-1','custom');blank.set('radius-1-custom','');
  assert.equal(parseTheme(blank).errors[0].id,'radius-1-custom');
});

test('theme shadows reject negative blur while retaining valid negative offsets and spread',async()=>{
  for (const field of ['hoverShadow','focusShadow']) {
    const invalid=theme();invalid.set(field,'custom');invalid.set(`${field}-custom`,'0 2px -6px rgba(0,0,0,.2)');
    assert.equal(parseTheme(invalid).errors?.[0].id,`${field}-custom`);
    const {response,html}=await post('/theme',invalid);
    assert.equal(response.status,422);
    assert.match(html,/value="0 2px -6px rgba\(0,0,0,.2\)"/);
    assert.doesNotMatch(html,/<a\b[^>]*\bdownload=/);
    for (const value of ['-2px -3px #000000','-2px 3px 0 #000000','0 2px 6px -4px rgba(0,0,0,.2)']) {
      invalid.set(`${field}-custom`,value);
      assert.equal(parseTheme(invalid).error,undefined,value);
    }
  }
});

test('rendered no-JS defaults expose contrast results and keyboard-reachable output',()=>{
  const html=renderNoJs();
  assert.match(html,/Color contrast/);
  assert.match(html,/4\.5:1 for normal text/);
  assert.match(html,/<pre role="region" tabindex="0" aria-label="Generated foundation CSS"/);
});


test('submitted replacement tokens are echoed literally without duplicating marker blocks',async()=>{
  const params=theme();params.set('focusOutline','custom');params.set('focusOutline-custom','$&');
  const {response,html}=await post('/theme',params);
  assert.equal(response.status,422);
  assert.match(html,/id="focusOutline-custom"[^>]*value="\$&amp;"/);
  assert.equal((html.match(/<!-- theme-start -->/g)??[]).length,1);
  const values=foundation();values.set('text','$&');
  const result=await post('/configure',values);
  assert.equal(result.response.status,422);
  assert.match(result.html,/id="text"[^>]*value="\$&amp;"/);
  assert.equal((result.html.match(/<!-- no-js-start -->/g)??[]).length,1);
});


test('authored Studio and standalone example have valid source structure',async()=>{
  for(const name of ['index.html','examples/layout.html']) await assertValidHtml(await readFile(new URL(`../${name}`,import.meta.url),'utf8'),name);
});
