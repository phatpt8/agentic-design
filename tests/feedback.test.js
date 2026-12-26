import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {Badge} from '../dist/content/index.js';
import {Alert} from '../dist/feedback/index.js';
import {assertValidHtml} from './html-validation.js';

test('Badge and Alert render native static content with opt-in live roles', async () => {
  const html = renderToStaticMarkup(React.createElement('main',null,
    React.createElement('h1',null,'Project'),
    React.createElement('p',null,'Status: ',React.createElement(Badge,{title:'Not yet published'},'Draft')),
    React.createElement(Alert,{'data-message':'static'},'Review your changes.'),
    React.createElement(Alert,{role:'status','aria-atomic':true},'Saved.')));
  await assertValidHtml(html,'rendered-feedback.html');
  assert.match(html, /<span title="Not yet published">Draft<\/span>/);
  assert.match(html, /<div data-message="static">Review your changes\.<\/div>/);
  assert.match(html, /<div role="status" aria-atomic="true">Saved\.<\/div>/);
});

test('native feedback example is valid and does not create live regions', async () => {
  const html = await readFile(new URL('../examples/feedback.html',import.meta.url),'utf8');
  await assertValidHtml(html,'examples/feedback.html');
  assert.doesNotMatch(html, /role="(?:alert|status)"/);
});
