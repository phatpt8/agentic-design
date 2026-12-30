import {assertValidHtml} from './html-validation.js';
import {createSSRApp,h} from 'vue';
import {renderToString as renderVueToString} from 'vue/server-renderer';
import {FoundationProvider as VueProvider} from '../src/vue.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Box, Container, Grid, Stack, Main, ContentSection, Aside, createLayoutCss, defaultBreakpoints } from '../dist/layout/index.js';

test('renders semantic elements, native attributes and responsive tokens without JavaScript', async () => {
  const html = renderToStaticMarkup(React.createElement(Container,{as:'main'},React.createElement(Grid,{as:'ul',columns:{xs:1,md:2},gap:'8'},React.createElement('li',null,React.createElement(Box,{as:'button',type:'button',padding:{xs:'4',md:'16'}},'Save')))));
  await assertValidHtml(html,'react-layout.html');
  assert.match(html, /<main[^>]*class="ad-container"/); assert.match(html, /<ul[^>]*data-ad-columns-md="2"/); assert.match(html, /<button[^>]*type="button"/); assert.match(html, /data-ad-padding-md="16"/);
});
test('stack preserves native child order and rejects invalid utility values', () => {
  const html=renderToStaticMarkup(React.createElement(Stack,{direction:{xs:'column',sm:'row'},wrap:true},'First','Second'));assert.ok(html.indexOf('First')<html.indexOf('Second'));assert.match(html,/data-ad-wrap-xs="true"/);
  assert.throws(()=>renderToStaticMarkup(React.createElement(Box,{padding:'5'})), /Invalid padding/);
  assert.throws(()=>renderToStaticMarkup(React.createElement(Grid,{columns:{md:2}})), /requires an xs/);
});
test('stylesheet resolves theme tokens, isolates nested defaults and uses configured breakpoints', () => {
  const css=createLayoutCss({...defaultBreakpoints,md:960});assert.match(css,/@media \(min-width: 960px\)/);assert.match(css,/var\(--ad-space-16, 16px\)/);assert.match(css,/\.ad-stack \{ --ad-layout-gap:/);assert.match(css,/\.ad-box \{ --ad-layout-padding: 0px/);assert.throws(()=>createLayoutCss({...defaultBreakpoints,md:500}),RangeError);
});


test('Vue foundation server output preserves native forms and naming relationships',async()=>{
  const html=await renderVueToString(createSSRApp({render:()=>h(VueProvider,{as:'form','aria-label':'Vue server profile'},()=>[
    h('label',{for:'server-name'},'Profile name'),
    h('input',{id:'server-name',name:'profileName',type:'text',value:'Initial profile'}),
    h('button',{type:'submit'},'Save profile')
  ])}));
  await assertValidHtml(html,'vue-foundation.html');
  assert.match(html,/<form[^>]*aria-label="Vue server profile"/);
  assert.match(html,/for="server-name"/);
  assert.match(html,/name="profileName"/);
});

test('Main renders a native landmark and preserves its skip-link target',async()=>{
  const html=renderToStaticMarkup(React.createElement(React.Fragment,null,
    React.createElement('a',{href:'#content'},'Skip to main content'),
    React.createElement(Main,{id:'content',tabIndex:-1,className:'custom'},React.createElement('h1',null,'Overview'))));
  await assertValidHtml(html,'main.html');
  assert.match(html,/<a href="#content">/);
  assert.match(html,/<main id="content" tabindex="-1" class="ad-main custom">/);
  assert.match(html,/<h1>Overview<\/h1>/);
});

test('ContentSection renders a named native section with caller-owned content',async()=>{
  const html=renderToStaticMarkup(React.createElement('main',null,React.createElement('h1',null,'Overview'),
    React.createElement(ContentSection,{id:'features','aria-labelledby':'features-title',className:'custom'},React.createElement('h2',{id:'features-title'},'Features'),React.createElement('p',null,'Related content.'))));
  await assertValidHtml(html,'content-section.html');
  assert.match(html,/<section id="features" aria-labelledby="features-title" class="ad-content-section custom">/);
  assert.match(html,/<h2 id="features-title">Features<\/h2>/);
});


test('Aside renders complementary content with native naming and caller classes',async()=>{
  const html=renderToStaticMarkup(React.createElement(Aside,{'aria-labelledby':'resources',className:'custom'},React.createElement('h2',{id:'resources'},'Resources'),React.createElement('a',{href:'/guides'},'Guides')));
  await assertValidHtml(html,'aside.html');
  assert.match(html,/<aside aria-labelledby="resources" class="ad-aside custom">/);
  assert.match(html,/<h2 id="resources">Resources<\/h2>/);
});
