import { test } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { HtmlValidate } from 'html-validate';
import {readFile} from 'node:fs/promises';
import {assertValidHtml} from './html-validation.js';
import { Link, Text } from '../dist/content/index.js';

test('Text and Link render semantic elements and forward native attributes', async () => {
  const html = renderToStaticMarkup(React.createElement('main', null,
    React.createElement('h1', null, 'Help'),
    React.createElement(Text, {as:'p', lang:'en'}, 'Read ', React.createElement(Text, {as:'strong'}, 'carefully'), '.'),
    React.createElement(Text, {'data-example':'inline'}, 'More information: '),
    React.createElement(Link, {href:'/help', title:'Open help'}, 'Help center')));
  const validator = new HtmlValidate({extends:['html-validate:recommended']});
  const result = await validator.validateString(html);
  assert.equal(result.valid, true, JSON.stringify(result.results));
  assert.match(html, /<p lang="en">Read <strong>carefully<\/strong>\.<\/p>/);
  assert.match(html, /<span data-example="inline">/);
  assert.match(html, /<a title="Open help" href="\/help">Help center<\/a>/);
});


test('standalone native content example has valid HTML and a local destination', async () => {
  const html = await readFile(new URL('../examples/content.html', import.meta.url), 'utf8');
  await assertValidHtml(html, 'examples/content.html');
  assert.match(html, /href="\.\/inputs\.html"/);
});

test('Section renders a native disclosure, content container, and fallback summary', async () => {
  const {Section} = await import('../dist/content/index.js');
  const html = renderToStaticMarkup(React.createElement(Section, {title:'Shipping', open:true, className:'custom', name:'shipping'}, React.createElement('p', null, 'Ships soon.')));
  assert.match(html, /<details[^>]*open=""[^>]*name="shipping"[^>]*class="ad-section custom"><summary>Shipping<\/summary><div class="ad-section__content"><p>Ships soon\.<\/p><\/div><\/details>/);
  for (const title of [undefined, '', '  ']) {
    const fallback = renderToStaticMarkup(React.createElement(Section, {title}, 'Content'));
    assert.match(fallback, /<summary>Details<\/summary>/);
  }
  const validator = new HtmlValidate({extends:['html-validate:recommended'],rules:{'attribute-boolean-style':'off'}});
  assert.equal((await validator.validateString(html)).valid, true);
});


test('Heading renders each native level independently of its typography role', async () => {
  const {Heading} = await import('../dist/content/index.js');
  for (let level=1; level<=6; level++) {
    const html=renderToStaticMarkup(React.createElement(Heading,{level, size:'title', id:`heading-${level}`, className:'custom'},'Heading'));
    assert.match(html, new RegExp(`<h${level}[^>]*id="heading-${level}"[^>]*class="ad-heading custom"[^>]*data-ad-heading-size="title">Heading</h${level}>`));
  }
  const defaults=[['1','display'],['2','heading'],['3','title']];
  for (const [level,size] of defaults) assert.match(renderToStaticMarkup(React.createElement(Heading,{level:Number(level)},'Heading')),new RegExp(`data-ad-heading-size="${size}"`));
  assert.throws(()=>renderToStaticMarkup(React.createElement(Heading,{level:7},'Heading')),/level/i);
  assert.throws(()=>renderToStaticMarkup(React.createElement(Heading,{level:2,size:'large'},'Heading')),/size/i);
  const guarded=renderToStaticMarkup(React.createElement(Heading,{level:2,role:'button','aria-level':4},'Heading'));
  assert.doesNotMatch(guarded, /role=|aria-level=/);
});
