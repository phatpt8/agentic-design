import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {HtmlValidate} from 'html-validate';
import {Avatar} from '../dist/content/index.js';
import {Spinner} from '../dist/feedback/index.js';
import {assertValidHtml} from './html-validation.js';

test('Avatar forwards image attributes and Spinner renders visible text and a decorative indicator', async () => {
  const html=renderToStaticMarkup(React.createElement('main',null,
    React.createElement('h1',null,'Team'),
    React.createElement(Avatar,{src:'/alex.png',alt:'Alex',width:40,height:40,loading:'lazy'}),
    React.createElement(Spinner,{label:'Loading team',className:'custom'})));
  const validator=new HtmlValidate({extends:['html-validate:recommended'],rules:{'void-style':'off','attribute-boolean-style':'off'}});
  const report=await validator.validateString(html);assert.equal(report.valid,true,JSON.stringify(report.results));
  assert.match(html,/<img[^>]*src="\/alex\.png"/);
  assert.match(html,/<img[^>]*alt="Alex"/);
  assert.match(html,/<span class="ad-spinner custom">/);
  assert.match(html,/<svg[^>]*aria-hidden="true"[^>]*focusable="false"/);
  assert.match(html,/<span>Loading team<\/span>/);
  assert.doesNotMatch(html,/role="status"/);
  assert.throws(()=>renderToStaticMarkup(React.createElement(Spinner,{label:'   '})),/non-empty label/);
});

test('native avatar and spinner example uses valid HTML without scripts', async () => {
  const html=await readFile(new URL('../examples/avatar-spinner.html',import.meta.url),'utf8');
  await assertValidHtml(html,'examples/avatar-spinner.html');
  assert.doesNotMatch(html,/<script\b/);
});
