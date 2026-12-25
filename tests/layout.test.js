import { test } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Box, Container, Grid, Stack, createLayoutCss, defaultBreakpoints } from '../dist/layout/index.js';

test('renders semantic elements, native attributes and responsive tokens without JavaScript', () => {
  const html = renderToStaticMarkup(React.createElement(Container,{as:'main'},React.createElement(Grid,{as:'ul',columns:{xs:1,md:2},gap:'8'},React.createElement('li',null,React.createElement(Box,{as:'button',type:'button',padding:{xs:'4',md:'16'}},'Save')))));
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
