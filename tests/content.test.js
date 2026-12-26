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
