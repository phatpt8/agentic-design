import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {HtmlValidate} from 'html-validate';
import {Anatomy,CodeBlock,CodeEditor,Kbd,KeyboardTable,Prose,Sandbox,TypeTable} from '../dist/docs/index.js';
import {assertValidHtml} from './html-validation.js';

test('documentation atoms render semantic markup and escape supplied content',async()=>{
  const html=renderToStaticMarkup(React.createElement('main',null,
    React.createElement('h1',null,'Documentation'),
    React.createElement(Anatomy,{caption:'Control anatomy'},React.createElement('p',null,'Label and control')),
    React.createElement(CodeBlock,{code:'<script>alert(1)</script>'}),
    React.createElement('label',{htmlFor:'editor'},'Code'),React.createElement(CodeEditor,{id:'editor',name:'code',defaultValue:'initial'}),
    React.createElement('p',null,'Press ',React.createElement(Kbd,null,'Enter')),
    React.createElement(KeyboardTable,{caption:'Keyboard',rows:[{keys:'Enter',action:'Submit'}]}),
    React.createElement(Prose,null,React.createElement('p',null,'Information')),
    React.createElement(TypeTable,{caption:'Properties',rows:[{name:'value',type:'string',description:'Text'}]}),
    React.createElement(Sandbox,{title:'Static preview',srcDoc:'<p>Preview</p>'})));
  const validator=new HtmlValidate({extends:['html-validate:recommended'],rules:{'void-style':'off','attribute-boolean-style':'off','attr-case':'off'}});
  const report=await validator.validateString(html);assert.equal(report.valid,true,JSON.stringify(report.results));
  assert.match(html,/<figure><p>Label and control<\/p><figcaption>Control anatomy<\/figcaption><\/figure>/);
  assert.match(html,/<pre><code>&lt;script&gt;alert\(1\)&lt;\/script&gt;<\/code><\/pre>/);
  assert.match(html,/<textarea[^>]*spellcheck="false"[^>]*>initial<\/textarea>/i);
  assert.match(html,/<th scope="row"><kbd>Enter<\/kbd><\/th>/);
  assert.match(html,/<th scope="row"><code>value<\/code><\/th>/);
  assert.match(html,/<iframe[^>]*title="Static preview"[^>]*sandbox=""[^>]*referrerPolicy="no-referrer"/i);
});

test('sandbox requires a title and fixes restrictive attributes even for untyped callers',()=>{
  assert.throws(()=>renderToStaticMarkup(React.createElement(Sandbox,{title:' ',srcDoc:''})),/non-empty title/);
  const html=renderToStaticMarkup(React.createElement(Sandbox,{title:'Preview',srcDoc:'<p>OK</p>',src:'https://example.com',sandbox:'allow-scripts',allow:'camera *',referrerPolicy:'unsafe-url'}));
  assert.match(html,/sandbox=""/);assert.match(html,/referrerPolicy="no-referrer"/i);
  assert.doesNotMatch(html,/allow-scripts|example\.com|camera \*/);
});

test('standalone documentation example is valid and script-free',async()=>{
  const html=await readFile(new URL('../examples/docs-components.html',import.meta.url),'utf8');
  await assertValidHtml(html,'examples/docs-components.html');
  assert.doesNotMatch(html,/<script\b/);
});
