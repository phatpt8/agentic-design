import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {Progress, Skeleton} from '../dist/feedback/index.js';
import {assertValidHtml} from './html-validation.js';

test('Progress renders determinate and indeterminate native elements with validated values', async () => {
  const html=renderToStaticMarkup(React.createElement('main',null,
    React.createElement('h1',null,'Uploads'),
    React.createElement('label',{htmlFor:'upload'},'Upload progress'),
    React.createElement(Progress,{id:'upload',value:60,max:100},'60%'),
    React.createElement(Progress,{'aria-label':'Preparing'}),
    React.createElement(Skeleton,{className:'custom'})));
  await assertValidHtml(html,'rendered-progress-skeleton.html');
  assert.match(html,/<progress id="upload" max="100" value="60">60%<\/progress>/);
  assert.match(html,/<progress aria-label="Preparing" max="1"><\/progress>/);
  assert.match(html,/<span class="ad-skeleton custom" aria-hidden="true"><\/span>/);
  for (const props of [{max:0},{max:Infinity},{value:-1},{value:2},{value:NaN}]) {
    assert.throws(()=>renderToStaticMarkup(React.createElement(Progress,props)),RangeError);
  }
  const unsafe=renderToStaticMarkup(React.createElement(Skeleton,{children:'hidden content',tabIndex:0,contentEditable:true,'aria-label':'Hidden',role:'button',onClick:()=>{}}));
  assert.equal(unsafe, '<span class="ad-skeleton" aria-hidden="true"></span>');
  assert.doesNotThrow(()=>renderToStaticMarkup(React.createElement(Progress,{value:0,max:1}))); 
  assert.doesNotThrow(()=>renderToStaticMarkup(React.createElement(Progress,{value:1,max:1})));
});

test('native progress and skeleton example is valid and script-free', async () => {
  const html=await readFile(new URL('../examples/progress-skeleton.html',import.meta.url),'utf8');
  await assertValidHtml(html,'examples/progress-skeleton.html');
  assert.doesNotMatch(html,/<script\b/);
});
