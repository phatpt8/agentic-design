import {test} from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {List,ListItem,Table} from '../dist/collections/index.js';
import {Pagination, Navigation, Header, Footer, SkipLink, Breadcrumbs} from '../dist/navigation/index.js';
import {VirtualList} from '../dist/virtualized/index.js';
import {assertValidHtml} from './html-validation.js';
import {readFile} from 'node:fs/promises';

const labels={previous:'Previous page',next:'Next page',page:n=>`Page ${n}`};
const pagination={page:5,pageCount:10,getPageHref:n=>`?page=${n}`,label:'Results pages',labels};
test('native list and table preserve semantics and React props',async()=>{
  const html=renderToStaticMarkup(React.createElement('main',null,
    React.createElement('h1',null,'Projects'),
    React.createElement(List,{as:'ol',start:3},React.createElement(ListItem,null,'First')),
    React.createElement(Table,null,React.createElement('caption',null,'Projects'),React.createElement('thead',null,React.createElement('tr',null,React.createElement('th',{scope:'col'},'Name'))),React.createElement('tbody',null,React.createElement('tr',null,React.createElement('td',null,'Atlas'))))));
  await assertValidHtml(html,'collections.html');
  assert.match(html,/<ol start="3"><li>First<\/li><\/ol>/);
  assert.match(html,/<caption>Projects<\/caption>/);
  assert.match(html,/<th scope="col">Name<\/th>/);
});
test('pagination bounds output, marks current link and supports empty results',async()=>{
  const html=renderToStaticMarkup(React.createElement(Pagination,pagination));
  await assertValidHtml(html,'pagination.html');
  assert.match(html,/<nav aria-label="Results pages">/);
  assert.match(html,/href="\?page=5" aria-label="Page 5" aria-current="page"/);
  assert.match(html,/aria-hidden="true">…/);
  assert.equal((html.match(/aria-current="page"/g)||[]).length,1);
  assert.equal(renderToStaticMarkup(React.createElement(Pagination,{...pagination,page:1,pageCount:0})), '');
  const first=renderToStaticMarkup(React.createElement(Pagination,{...pagination,page:1,pageCount:2,getPageHref:n=>`?filter=active&page=${n}`}));
  assert.doesNotMatch(first,/Previous page/);
  assert.match(first,/filter=active&amp;page=2/);
  const last=renderToStaticMarkup(React.createElement(Pagination,{...pagination,page:2,pageCount:2}));
  assert.doesNotMatch(last,/Next page/);

  const large=renderToStaticMarkup(React.createElement(Pagination,{...pagination,page:500000,pageCount:1000000}));
  assert.ok((large.match(/<a /g)||[]).length <= 9);
  for(const props of [{page:0},{page:11},{page:1,pageCount:-1},{page:1,pageCount:0.5},{page:1,pageCount:0,getPageHref:null},{getPageHref:()=>''}]) {
    assert.throws(()=>renderToStaticMarkup(React.createElement(Pagination,{...pagination,...props})));
  }
});
test('optional virtual list server-renders the complete list without a dead toggle',()=>{
  const items=Array.from({length:50},(_,i)=>({id:i,name:`Project ${i+1}`}));
  const html=renderToStaticMarkup(React.createElement(VirtualList,{items,getKey:item=>item.id,renderItem:item=>item.name,label:'Projects',enableLabel:'Use virtual view',showAllLabel:'Show all',width:300,height:160,rowHeight:40}));
  assert.equal((html.match(/<li>/g)||[]).length,50);
  assert.doesNotMatch(html,/<button/);
  assert.match(html,/Project 50/);
});


test('standalone native collections example is valid and script-free',async()=>{
  const html=await readFile(new URL('../examples/collections.html',import.meta.url),'utf8');
  await assertValidHtml(html,'examples/collections.html');
  assert.doesNotMatch(html,/<script\b/);
});

test('Navigation names the native landmark and preserves link semantics', async()=>{
  const html=renderToStaticMarkup(React.createElement(Navigation,{label:'Main',className:'custom',id:'primary'},
    React.createElement('ul',null,React.createElement('li',null,React.createElement('a',{href:'/', 'aria-current':'page'},'Home')))));
  await assertValidHtml(html,'navigation.html');
  assert.match(html, /<nav[^>]*aria-label="Main"/);
  assert.match(html, /class="ad-navigation custom"/);
  assert.match(html, /href="\/" aria-current="page"/);
  for(const label of ['', '  ', null]) assert.throws(()=>renderToStaticMarkup(React.createElement(Navigation,{label})));
});

test('Header renders a native header and preserves its navigation links', async()=>{
  const html=renderToStaticMarkup(React.createElement(Header,{id:'site-header',className:'custom'},
    React.createElement('a',{href:'/'},'Example home'),
    React.createElement(Navigation,{label:'Main'},React.createElement('ul',null,React.createElement('li',null,React.createElement('a',{href:'/', 'aria-current':'page'},'Home'))))));
  await assertValidHtml(html,'header.html');
  assert.match(html,/<header id="site-header" class="ad-header custom">/);
  assert.match(html,/<nav aria-label="Main"/);
  assert.match(html,/href="\/" aria-current="page"/);
});

test('Footer renders a native footer and preserves its navigation links', async()=>{
  const html=renderToStaticMarkup(React.createElement(Footer,{id:'site-footer',className:'custom'},
    React.createElement('p',null,'Example project'),
    React.createElement(Navigation,{label:'Footer'},React.createElement('ul',null,React.createElement('li',null,React.createElement('a',{href:'/about/'},'About'))))));
  await assertValidHtml(html,'footer.html');
  assert.match(html,/<footer id="site-footer" class="ad-footer custom">/);
  assert.match(html,/<nav aria-label="Footer"/);
  assert.match(html,/href="\/about\/"/);
});


test('SkipLink renders a native in-page anchor and rejects invalid destinations',async()=>{
  const html=renderToStaticMarkup(React.createElement(React.Fragment,null,React.createElement(SkipLink,{href:'#main-content',className:'custom'},'Skip to main content'),React.createElement('main',{id:'main-content',tabIndex:-1},React.createElement('h1',null,'Welcome'))));
  await assertValidHtml(html,'skip-link.html');
  assert.match(html,/<a href="#main-content" class="ad-skip-link custom">Skip to main content<\/a>/);
  for(const href of ['', '#', '/page', '#bad id', '#one#two']) assert.throws(()=>renderToStaticMarkup(React.createElement(SkipLink,{href},'Skip')),TypeError);
});


test('Breadcrumbs renders a named ordered hierarchy and current page',async()=>{
  const html=renderToStaticMarkup(React.createElement(Breadcrumbs,{label:'Breadcrumb',className:'custom'},React.createElement('li',null,React.createElement('a',{href:'/'},'Home')),React.createElement('li',null,React.createElement('span',{'aria-current':'page'},'Guides'))));
  await assertValidHtml(html,'breadcrumbs.html');
  assert.match(html,/<nav aria-label="Breadcrumb" class="ad-breadcrumbs custom"><ol>/);
  assert.match(html,/<a href="\/">Home<\/a>/);
  assert.match(html,/<span aria-current="page">Guides<\/span>/);
  for(const label of ['', '  ', null]) assert.throws(()=>renderToStaticMarkup(React.createElement(Breadcrumbs,{label},React.createElement('li',null,'Current'))),TypeError);
});
