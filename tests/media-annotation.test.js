import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {assertValidHtml} from './html-validation.js';

test('standalone annotation example has native controls, transcript, and timestamp fallbacks',async()=>{
  const html=await readFile(new URL('../examples/media-annotation/index.html',import.meta.url),'utf8');
  await assertValidHtml(html,'media-annotation.html');
  assert.match(html,/<video[^>]*\bcontrols\b/);
  assert.match(html,/href="sample\.webm#t=1"/);
  assert.match(html,/Visual transcript/);
  assert.match(html,/<noscript>/);
});
