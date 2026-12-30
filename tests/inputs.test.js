import { test } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { TextField, Checkbox, Radio, Select, Button, Label, Textarea, FieldGroup, Form } from '../dist/inputs/index.js';
import { HtmlValidate } from 'html-validate';

test('input controls server-render native fields with defaults and preserved attributes', async () => {
  const html = renderToStaticMarkup(React.createElement('form',null,
    React.createElement('label',{htmlFor:'email'},'Email'),React.createElement(TextField,{id:'email',name:'email',type:'email',defaultValue:'a@example.com',required:true}),
    React.createElement('label',{htmlFor:'updates'},'Updates'),React.createElement(Checkbox,{id:'updates',name:'updates',value:'yes',defaultChecked:true}),
    React.createElement('fieldset',null,React.createElement('legend',null,'Delivery'),React.createElement('label',{htmlFor:'mail'},'Email'),React.createElement(Radio,{id:'mail',name:'delivery',value:'email',defaultChecked:true})),
    React.createElement('label',{htmlFor:'format'},'Format'),React.createElement(Select,{id:'format',name:'format',defaultValue:'text'},React.createElement('option',{value:'text'},'Text')),
    React.createElement('button',{type:'submit'},'Save')));
  // React serializes boolean attributes and void elements differently from the style rules.
  const validator = new HtmlValidate({extends:['html-validate:recommended'],rules:{'attribute-boolean-style':'off','void-style':'off'}});
  assert.equal((await validator.validateString(html)).valid,true);
  assert.match(html, /type="email"/); assert.match(html, /type="checkbox"/); assert.match(html, /type="radio"/);
  assert.match(html, /name="format"/); assert.match(html, /value="text" selected=""/);
});


test('new form atoms render native elements, safe button default, and textarea defaults', async () => {
  const html = renderToStaticMarkup(React.createElement('form', {action:'/contact', method:'post'},
    React.createElement(Label, {htmlFor:'message'}, 'Message'),
    React.createElement(Textarea, {id:'message', name:'message', rows:4, defaultValue:'Hello', required:true}),
    React.createElement(Button, null, 'Preview'),
    React.createElement(Button, {type:'submit', name:'action', value:'send'}, 'Send')));
  const validator = new HtmlValidate({extends:['html-validate:recommended'],rules:{'attribute-boolean-style':'off','void-style':'off'}});
  assert.equal((await validator.validateString(html)).valid, true);
  assert.match(html, /<label for="message">Message<\/label>/);
  assert.match(html, /<textarea[^>]*name="message"[^>]*>Hello<\/textarea>/);
  assert.match(html, /<button type="button" class="ad-button">Preview<\/button>/);
  assert.match(html, /<button[^>]*type="submit"[^>]*>Send<\/button>/);
});

test('FieldGroup renders a named native fieldset and forwards native attributes', async () => {
  const html = renderToStaticMarkup(React.createElement(FieldGroup, {legend:'Contact method', disabled:true, 'aria-describedby':'hint', id:'contact'}, React.createElement('p', {id:'hint'}, 'Choose one'), React.createElement('label', null, React.createElement(Radio, {name:'contact', value:'email'}), 'Email')));
  assert.match(html, /<fieldset[^>]*disabled=""[^>]*aria-describedby="hint"[^>]*id="contact"><legend>Contact method<\/legend>/);
  const validator = new HtmlValidate({extends:['html-validate:recommended'],rules:{'attribute-boolean-style':'off','void-style':'off'}});
  assert.equal((await validator.validateString(html)).valid, true);
});

test('Form renders a native URL-backed form and forwards controls and attributes',async()=>{
  const html=renderToStaticMarkup(React.createElement(Form,{action:'/contact',method:'post','aria-label':'Contact'},
    React.createElement('label',{htmlFor:'name'},'Name'),React.createElement(TextField,{id:'name',name:'name',required:true}),React.createElement(Button,{type:'submit'},'Send')));
  const validator=new HtmlValidate({extends:['html-validate:recommended'],rules:{'attribute-boolean-style':'off','void-style':'off'}});
  assert.equal((await validator.validateString(html)).valid,true);
  assert.match(html,/<form[^>]*action="\/contact"/);
  assert.match(html,/method="post"/);assert.match(html,/name="name"/);assert.match(html,/required=""/);
  assert.throws(()=>renderToStaticMarkup(React.createElement(Form,{action:()=>{}})),/URL string/);
});


test('Button and Select preserve caller classes and native form semantics',()=>{
  const html=renderToStaticMarkup(React.createElement('form',{action:'/submit',method:'get'},React.createElement('label',{htmlFor:'theme-format'},'Format'),React.createElement(Select,{id:'theme-format',name:'format',className:'custom',required:true,defaultValue:'text'},React.createElement('option',{value:'text'},'Text')),React.createElement(Button,{type:'submit',className:'custom',name:'action',value:'save'},'Save')));
  assert.match(html,/class="ad-select custom"/);
  assert.match(html,/class="ad-button custom"/);
  assert.match(html,/name="format"/);
  assert.match(html,/name="action"/);
  assert.match(html,/value="save"/);
});
