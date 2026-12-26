import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {Divider, Icon} from '../dist/content/index.js';
import {assertValidHtml} from './html-validation.js';
import {HtmlValidate} from 'html-validate';

test('Icon applies accessible naming, defaults, and native SVG geometry', async () => {
  const html=renderToStaticMarkup(React.createElement('main',null,
    React.createElement('h1',null,'Project'),
    React.createElement('p',null,React.createElement(Icon,null,React.createElement('circle',{cx:12,cy:12,r:4})),' Draft'),
    React.createElement(Icon,{'aria-label':'Online',width:16,height:16},React.createElement('circle',{cx:12,cy:12,r:4})),
    React.createElement(Divider,{id:'section-break'})));
  const validator=new HtmlValidate({extends:['html-validate:recommended'],rules:{'void-style':'off'}});
  const report=await validator.validateString(html);
  assert.equal(report.valid,true,JSON.stringify(report.results));
  assert.match(html, /<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">/);
  assert.match(html, /<svg aria-label="Online" width="16" height="16"[^>]*role="img" focusable="false">/);
  assert.match(html, /<hr id="section-break"\/>/);
});

test('standalone example contains native icon and divider markup', async () => {
  const html=await readFile(new URL('../examples/icons-divider.html',import.meta.url),'utf8');
  await assertValidHtml(html,'examples/icons-divider.html');
  assert.match(html,/aria-hidden="true"/); assert.match(html,/<hr>/);
});
