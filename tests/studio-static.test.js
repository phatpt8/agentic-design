import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import '../src/tokens.js';

test('standalone Studio downloads retain accessible default text pairs',async()=>{
  const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
  const json=html.match(/download="foundation.tokens.json" href="data:application\/json;charset=utf-8,([^"]+)"/);
  assert.ok(json,'standalone foundation JSON download exists');
  const exported=JSON.parse(decodeURIComponent(json[1]));
  assert.equal(exported.muted,globalThis.AgenticTokens.defaults.muted,'run npm run sync:studio after changing defaults');
  for(const pair of globalThis.AgenticTokens.contrastReport(exported)) assert.ok(pair.passes,`${pair.label}: ${pair.ratio}`);
  for(const name of ['foundation.css','agentic-theme.css']) {
    const link=html.match(new RegExp(`download="${name.replaceAll('.','\\.')}" href="data:text/css;charset=utf-8,([^"]+)"`));
    assert.ok(link,`${name} exists`);
    const css=decodeURIComponent(link[1]);
    assert.match(css,new RegExp(`--ad-color-text-muted: ${exported.muted}`));
    for (const token of ['--ad-color-control-background','--ad-color-control-foreground','--ad-color-control-border','--ad-control-focus-outline','--ad-control-hover-shadow']) assert.ok(css.includes(token),`${name} exports ${token}`);
  }
});
