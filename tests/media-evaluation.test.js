import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {inspectGif} from '../examples/media-evaluation/gif-metadata.mjs';
import {assertValidHtml} from './html-validation.js';

test('synthetic GIF fixture has independently inspectable size, frame delays, and loop metadata',async()=>{
  const bytes=await readFile(new URL('../examples/media-evaluation/two-frame.gif',import.meta.url));
  const result=inspectGif(bytes);
  assert.equal(result.width,2);assert.equal(result.height,2);
  assert.equal(result.repeat,0); // Netscape repeat value 0 means infinite looping.
  assert.equal(result.frames.length,2);
  assert.deepEqual(result.frames.map(frame=>frame.delayMs),[100,200]);
  assert.throws(()=>inspectGif(bytes.subarray(0,bytes.length-1)),/Incomplete|Truncated/);
  assert.throws(()=>inspectGif(new Uint8Array([0,1,2])),/Truncated/);
});

test('standalone media preview is semantic and requires no script',async()=>{
  const html=await readFile(new URL('../examples/media-evaluation/preview.html',import.meta.url),'utf8');
  await assertValidHtml(html,'media-preview.html');
  assert.doesNotMatch(html,/<script\b/i);
  assert.match(html,/alt="A square with red, green, blue, and white quadrants"/);
});
