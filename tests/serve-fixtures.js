import {sendMedia} from '../scripts/media-response.js';
import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {build} from 'esbuild';
import React from 'react';
import {renderToStaticMarkup,renderToString} from 'react-dom/server';
import {App as EnhancedDocsApp} from './fixtures/docs-enhanced-app.js';
import {List,ListItem,Table} from '../dist/collections/index.js';
import {Main, ContentSection, Aside} from '../dist/layout/index.js';
import {Header, Footer, Navigation, Pagination, SkipLink, Breadcrumbs} from '../dist/navigation/index.js';
import {VirtualList} from '../dist/virtualized/index.js';
import {Section, Heading, Image, Figure, Video, Canvas} from '../dist/content/index.js';
import {Form, TextField, Button, Select} from '../dist/inputs/index.js';

const bundle = await build({entryPoints:['tests/fixtures/layout.jsx'],bundle:true,format:'esm',write:false,define:{'process.env.NODE_ENV':'"development"'}});
const formBundle = await build({entryPoints:['tests/fixtures/form.jsx'],bundle:true,format:'esm',write:false,define:{'process.env.NODE_ENV':'"development"'}});
const inputsBundle = await build({entryPoints:['tests/fixtures/inputs.jsx'],bundle:true,format:'esm',write:false,define:{'process.env.NODE_ENV':'"development"'}});
const imageBundle = await build({entryPoints:['tests/fixtures/image.jsx'],bundle:true,format:'esm',write:false,define:{'process.env.NODE_ENV':'"development"'}});
const contentBundle = await build({entryPoints:['tests/fixtures/content.jsx'],bundle:true,format:'esm',write:false,define:{'process.env.NODE_ENV':'"development"'}});
const feedbackBundle = await build({entryPoints:['tests/fixtures/feedback.jsx'],bundle:true,format:'esm',write:false,define:{'process.env.NODE_ENV':'"development"'}});
const iconsBundle = await build({entryPoints:['tests/fixtures/icons-divider.jsx'],bundle:true,format:'esm',write:false,define:{'process.env.NODE_ENV':'"development"'}});
const avatarBundle = await build({entryPoints:['tests/fixtures/avatar-spinner.jsx'],bundle:true,format:'esm',write:false,define:{'process.env.NODE_ENV':'"development"'}});
const progressBundle = await build({entryPoints:['tests/fixtures/progress-skeleton.jsx'],bundle:true,format:'esm',write:false,define:{'process.env.NODE_ENV':'"development"'}});
const collectionsBundle = await build({entryPoints:['tests/fixtures/collections.jsx'],bundle:true,format:'esm',write:false,define:{'process.env.NODE_ENV':'"development"'}});
const hydrateBundle = await build({entryPoints:['tests/fixtures/virtual-hydrate.jsx'],bundle:true,format:'esm',write:false,define:{'process.env.NODE_ENV':'"development"'}});
const docsBundle = await build({entryPoints:['tests/fixtures/docs-components.jsx'],bundle:true,format:'esm',write:false,define:{'process.env.NODE_ENV':'"development"'}});
const enhancedDocsBundle = await build({entryPoints:['tests/fixtures/docs-enhanced.jsx'],bundle:true,format:'esm',write:false,define:{'process.env.NODE_ENV':'"development"'}});
const semanticBundle = await build({entryPoints:['tests/fixtures/semantics.jsx'],bundle:true,format:'esm',write:false,define:{'process.env.NODE_ENV':'"development"'}});
const fixture = '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Layout accessibility fixture</title><link rel="icon" href="data:,"><link rel="stylesheet" href="/dist/layout.css"><style>body{font-family:system-ui;margin:0;color:#202a24;background:white}main{padding:1rem}input,button{font:inherit;max-width:100%;box-sizing:border-box}label,p,h1,h2,h3{overflow-wrap:anywhere}:focus-visible{outline:3px solid #005fcc;outline-offset:3px}@media(forced-colors:active){:focus-visible{outline-color:Highlight}}</style></head><body><main><h1>Layout accessibility fixture</h1><div id="react-root"></div><div id="vue-root"></div></main><script type="module" src="/fixture.js"></script></body></html>';
const fixtureItems = Array.from({length:200},(_,i)=>({id:i,name:`Project ${i+1}`}));
function ssrCollections(req) {
  const requested=Number(new URL(req.url,'http://localhost').searchParams.get('page') || 1);
  const page=Number.isInteger(requested) && requested>=1 && requested<=3 ? requested : 1;
  const labels={previous:'Previous page',next:'Next page',page:n=>`Page ${n}`};
  const body=renderToStaticMarkup(React.createElement('main',null,
    React.createElement('h1',null,'Projects'),
    React.createElement(List,{'aria-label':'Page results'},React.createElement(ListItem,null,`Page ${page} item`)),
    React.createElement(Table,null,React.createElement('caption',null,'Project status'),React.createElement('thead',null,React.createElement('tr',null,React.createElement('th',{scope:'col'},'Name'))),React.createElement('tbody',null,React.createElement('tr',null,React.createElement('td',null,'Atlas')))),
    React.createElement(Pagination,{page,pageCount:3,getPageHref:n=>`?page=${n}`,label:'Project pages',labels}),
    React.createElement(VirtualList,{items:fixtureItems,getKey:item=>item.id,renderItem:item=>item.name,label:'All projects',enableLabel:'Use virtual view',showAllLabel:'Show all projects',width:300,height:160,rowHeight:40})
  ));
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Collections</title></head><body>${body}</body></html>`;
}
function ssrVirtualHydration() {
  const content=renderToString(React.createElement(VirtualList,{items:fixtureItems,getKey:item=>item.id,renderItem:item=>item.name,label:'All projects',enableLabel:'Use virtual view',showAllLabel:'Show all projects',width:300,height:160,rowHeight:40}));
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Hydration fixture</title></head><body><main><h1>Projects</h1><div id="root">${content}</div></main><script type="module" src="/virtual-hydrate.js"></script></body></html>`;
}
function ssrEnhancedDocs() {
  const content=renderToString(React.createElement(EnhancedDocsApp));
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Code enhancements</title><link rel="icon" href="data:,"><style>h1,h2{overflow-wrap:anywhere}</style><link rel="stylesheet" href="/src/docs/docs.css"></head><body><div id="root">${content}</div><script type="module" src="/docs-enhanced.js"></script></body></html>`;
}
let blockedProbeHits=0;
const routes = new Map([
  ['/canvas-ssr',()=>{const content=renderToStaticMarkup(React.createElement('main',null,React.createElement('h1',null,'Example chart'),React.createElement(Canvas,{label:'Example values',width:800,height:400,'aria-describedby':'chart-description'},'The chart is described below.'),React.createElement('p',{id:'chart-description'},'Values increase from 20 to 40 to 60 units.')));return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Canvas fixture</title><link rel="stylesheet" href="/src/content/canvas.css"></head><body>${content}</body></html>`;}],
  ['/src/content/canvas.css',()=>readFile('src/content/canvas.css','utf8')],
  ['/video-ssr',()=>{const content=renderToStaticMarkup(React.createElement('main',null,React.createElement('h1',null,'Video fixture'),React.createElement(Video,{'aria-label':'Moving green square',width:320,height:180,preload:'metadata'},React.createElement('source',{src:'/media-annotation/sample.webm',type:'video/webm'}),'Playback unavailable.'),React.createElement('p',null,'A green square moves across a pale background; there is no sound.')));return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Video fixture</title><link rel="stylesheet" href="/src/content/video.css"></head><body>${content}</body></html>`;}],
  ['/src/content/video.css',()=>readFile('src/content/video.css','utf8')],
  ['/media-annotation/',()=>readFile('examples/media-annotation/index.html','utf8')],
  ['/media-annotation/index.html',()=>readFile('examples/media-annotation/index.html','utf8')],
  ['/media-annotation/annotation.js',()=>readFile('examples/media-annotation/annotation.js','utf8')],
  ['/media-annotation/sample.webm',()=>readFile('examples/media-annotation/sample.webm')],
  ['/figure-ssr',()=>{const src='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450"><rect width="800" height="450" fill="green"/></svg>');const content=renderToStaticMarkup(React.createElement('main',null,React.createElement('h1',null,'Park'),React.createElement(Figure,{caption:'A community park'},React.createElement(Image,{src,alt:'A green field',width:800,height:450})),React.createElement(Figure,null,React.createElement('p',null,'Uncaptioned content'))));return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Figure fixture</title><link rel="stylesheet" href="/src/content/figure.css"></head><body>${content}</body></html>`;}],
  ['/src/content/figure.css',()=>readFile('src/content/figure.css','utf8')],
  ['/scenarios',()=>readFile('examples/scenarios/index.html','utf8')],
  ['/breadcrumbs-ssr',()=>{const content=renderToStaticMarkup(React.createElement(React.Fragment,null,React.createElement(Breadcrumbs,{label:'Breadcrumb'},React.createElement('li',null,React.createElement('a',{href:'#home'},'Home')),React.createElement('li',null,React.createElement('a',{href:'#guides'},'Guides')),React.createElement('li',null,React.createElement('span',{'aria-current':'page'},'Getting started'))),React.createElement('main',null,React.createElement('h1',null,'Getting started'))));return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Breadcrumbs fixture</title><link rel="stylesheet" href="/src/navigation/breadcrumbs.css"></head><body>${content}</body></html>`;}],
  ['/src/navigation/breadcrumbs.css',()=>readFile('src/navigation/breadcrumbs.css','utf8')],
  ['/themed-controls-ssr',()=>{const content=renderToStaticMarkup(React.createElement('main',null,React.createElement('h1',null,'Controls'),React.createElement('form',{action:'/themed-controls-ssr',method:'get'},React.createElement('label',{htmlFor:'format'},'Format'),React.createElement(Select,{id:'format',name:'format',required:true,defaultValue:''},React.createElement('option',{value:''},'Choose one'),React.createElement('option',{value:'text'},'Text'),React.createElement('option',{value:'html'},'HTML')),React.createElement(Button,{type:'reset'},'Reset'),React.createElement(Button,{type:'submit',name:'action',value:'save'},'Save'),React.createElement(Button,{disabled:true},'Unavailable'))));return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Controls fixture</title><link rel="stylesheet" href="/src/inputs/controls.css"></head><body>${content}</body></html>`;}],
  ['/src/inputs/controls.css',()=>readFile('src/inputs/controls.css','utf8')],
  ['/skip-link-ssr',()=>{const content=renderToStaticMarkup(React.createElement(React.Fragment,null,React.createElement(SkipLink,{href:'#main-content'},'Skip to main content'),React.createElement('header',null,React.createElement('nav',{'aria-label':'Site'},React.createElement('a',{href:'#main-content'},'Navigation link'))),React.createElement('main',{id:'main-content',tabIndex:-1},React.createElement('h1',null,'Welcome'),React.createElement('a',{href:'#main-content'},'Next link'))));return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Skip Link fixture</title><link rel="stylesheet" href="/src/navigation/skip-link.css"></head><body>${content}</body></html>`;}],
  ['/src/navigation/skip-link.css',()=>readFile('src/navigation/skip-link.css','utf8')],
  ['/aside-ssr',()=>{const content=renderToStaticMarkup(React.createElement(React.Fragment,null,React.createElement('main',null,React.createElement('h1',null,'Overview')),React.createElement(Aside,{'aria-labelledby':'resources-title'},React.createElement('h2',{id:'resources-title'},'Related resources'),React.createElement('a',{href:'#resources-title'},'Browse resources'))));return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Aside fixture</title><link rel="stylesheet" href="/src/layout/aside.css"></head><body>${content}</body></html>`;}],
  ['/src/layout/aside.css',()=>readFile('src/layout/aside.css','utf8')],
  ['/content-section-ssr',()=>{const content=renderToStaticMarkup(React.createElement('main',null,React.createElement('h1',null,'Overview'),React.createElement(ContentSection,{'aria-labelledby':'feature-heading'},React.createElement('h2',{id:'feature-heading'},'Features'),React.createElement('p',null,'Primary features.')),React.createElement(ContentSection,null,React.createElement('h2',null,'Other details'),React.createElement('p',null,'Additional information.'))));return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Content Section fixture</title><link rel="stylesheet" href="/src/layout/content-section.css"></head><body>${content}</body></html>`;}],
  ['/src/layout/content-section.css',()=>readFile('src/layout/content-section.css','utf8')],
  ['/form-react',()=>'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Form fixture</title></head><body><div id="root"></div><script type="module" src="/form-react.js"></script></body></html>'],
  ['/form-react.js',()=>formBundle.outputFiles[0].text],
  ...['get','post'].map(method=>[`/form-${method}`,()=>{const form=renderToStaticMarkup(React.createElement(Form,{action:'/form-result',method},React.createElement('label',{htmlFor:'name'},'Name (required)'),React.createElement(TextField,{id:'name',name:'name',required:true}),React.createElement(Button,{type:'submit'},'Send')));return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Form fixture</title></head><body><main><h1>Contact</h1>${form}</main></body></html>`;}]),
  ['/form-result',async(req)=>{let body='';for await(const chunk of req) body+=chunk;const values=req.method==='POST' ? new URLSearchParams(body) : new URL(req.url,'http://localhost').searchParams;const content=renderToStaticMarkup(React.createElement('main',null,React.createElement('h1',null,'Received'),React.createElement('p',null,`Method: ${req.method}; Name: ${values.get('name') ?? ''}`)));return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Form result</title></head><body>${content}</body></html>`;}],
  ['/main-ssr',()=>{const main=renderToStaticMarkup(React.createElement(Main,{id:'main-content',tabIndex:-1},React.createElement('h1',null,'Overview'),React.createElement('p',null,'Primary page content.')));return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Main fixture</title><link rel="stylesheet" href="/src/layout/main.css"></head><body><a href="#main-content">Skip to main content</a><nav aria-label="Main navigation"><a href="#main-content">Overview</a></nav>${main}</body></html>`;}],
  ['/src/layout/main.css',()=>readFile('src/layout/main.css','utf8')],
  ['/footer-ssr',()=>{const footer=renderToStaticMarkup(React.createElement(Footer,null,React.createElement('p',null,'Example project'),React.createElement(Navigation,{label:'Footer'},React.createElement('ul',null,React.createElement('li',null,React.createElement('a',{href:'#contact'},'Contact')))))); return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Footer fixture</title><link rel="stylesheet" href="/src/navigation/footer.css"><link rel="stylesheet" href="/src/navigation/navigation.css"></head><body><main><h1>Page content</h1><section id="contact"><h2>Contact</h2></section></main>${footer}</body></html>`;}],
  ['/src/navigation/footer.css',()=>readFile('src/navigation/footer.css','utf8')],
  ['/media-evaluation/preview.html',()=>readFile('examples/media-evaluation/preview.html','utf8')],
  ['/media-evaluation/fixture.svg',()=>readFile('examples/media-evaluation/fixture.svg')],
  ['/header-ssr',()=>{const header=renderToStaticMarkup(React.createElement(Header,null,React.createElement('a',{href:'#main'},'Example home'),React.createElement(Navigation,{label:'Main'},React.createElement('ul',null,React.createElement('li',null,React.createElement('a',{href:'#main','aria-current':'page'},'Home')),React.createElement('li',null,React.createElement('a',{href:'#about'},'About')))))); return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Header fixture</title><link rel="stylesheet" href="/src/navigation/header.css"><link rel="stylesheet" href="/src/navigation/navigation.css"></head><body>${header}<main id="main"><h1>Page content</h1><section id="about"><h2>About</h2></section></main></body></html>`;}],
  ['/src/navigation/header.css',()=>readFile('src/navigation/header.css','utf8')],
  ['/src/navigation/navigation.css',()=>readFile('src/navigation/navigation.css','utf8')],
  ['/image-react',()=>'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Image fixture</title><link rel="icon" href="data:,"></head><body><div id="root"></div><script type="module" src="/image-react.js"></script></body></html>'],
  ['/image-react.js',()=>imageBundle.outputFiles[0].text],
  ['/image-ssr',()=>{const src='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="160" height="90"><rect width="160" height="90" fill="green"/></svg>');const body=renderToStaticMarkup(React.createElement('main',null,React.createElement('h1',null,'Image fixture'),React.createElement(Image,{src,alt:'A green rectangle',width:160,height:90}),React.createElement('p',null,React.createElement(Image,{src,alt:'',width:24,height:14}),' Saved')));return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Image fixture</title></head><body>${body}</body></html>`;}],
  ['/heading-ssr',()=>`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Heading fixture</title><link rel="stylesheet" href="/src/content/heading.css"></head><body><main>${renderToStaticMarkup(React.createElement(Heading, {level:1, size:'title'}, 'Account'))}${renderToStaticMarkup(React.createElement(Heading, {level:2, size:'display'}, 'Preferences'))}</main></body></html>`],
  ['/src/content/heading.css',()=>readFile('src/content/heading.css','utf8')],
  ['/section-ssr',()=>`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Section fixture</title><link rel="stylesheet" href="/src/content/section.css"></head><body><main><h1>Section fixture</h1>${renderToStaticMarkup(React.createElement(Section, {title:'Account settings', id:'settings'}, React.createElement('p',null,'Account details')))}${renderToStaticMarkup(React.createElement(Section, null, React.createElement('p',null,'Fallback content')))}</main></body></html>`],
  ['/src/content/section.css',()=>readFile('src/content/section.css','utf8')],
  ['/blocked-probe',()=>{blockedProbeHits++;return 'probe';}],
  ['/probe-count',()=>String(blockedProbeHits)],
  ['/',()=>fixture],
  ['/fixture.js',()=>bundle.outputFiles[0].text],
  ['/inputs',()=>'<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Input fixture</title></head><body><div id="root"></div><script type="module" src="/inputs.js"></script></body></html>'],
  ['/inputs.js',()=>inputsBundle.outputFiles[0].text],
  ['/docs-enhanced',ssrEnhancedDocs],
  ['/docs-enhanced.js',()=>enhancedDocsBundle.outputFiles[0].text],
  ['/src/docs/docs.css',()=>readFile('src/docs/docs.css','utf8')],
  ['/docs-components',()=>'<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Documentation fixture</title></head><body><div id="root"></div><script type="module" src="/docs-components.js"></script></body></html>'],
  ['/docs-components.js',()=>docsBundle.outputFiles[0].text],
  ['/docs-components-example',()=>readFile('examples/docs-components.html','utf8')],
  ['/virtual-hydrated',ssrVirtualHydration],
  ['/virtual-hydrate.js',()=>hydrateBundle.outputFiles[0].text],
  ['/collections',()=>'<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Collections fixture</title><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><div id="root"></div><script type="module" src="/collections.js"></script></body></html>'],
  ['/collections.js',()=>collectionsBundle.outputFiles[0].text],
  ['/collections-ssr',ssrCollections],
  ['/collections-example',()=>readFile('examples/collections.html','utf8')],
  ['/progress-skeleton',()=>'<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Progress fixture</title><link rel="stylesheet" href="/src/feedback/spinner.css"></head><body><div id="root"></div><script type="module" src="/progress-skeleton.js"></script></body></html>'],
  ['/progress-skeleton.js',()=>progressBundle.outputFiles[0].text],
  ['/progress-skeleton-example',()=>readFile('examples/progress-skeleton.html','utf8')],
  ['/avatar-spinner',()=>'<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Avatar and spinner fixture</title><link rel="stylesheet" href="/src/feedback/spinner.css"></head><body><div id="root"></div><script type="module" src="/avatar-spinner.js"></script></body></html>'],
  ['/avatar-spinner.js',()=>avatarBundle.outputFiles[0].text],
  ['/avatar-spinner-example',()=>readFile('examples/avatar-spinner.html','utf8')],
  ['/src/feedback/spinner.css',()=>readFile('src/feedback/spinner.css','utf8')],
  ['/icons-divider',()=>'<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Icon fixture</title></head><body><div id="root"></div><script type="module" src="/icons-divider.js"></script></body></html>'],
  ['/icons-divider.js',()=>iconsBundle.outputFiles[0].text],
  ['/icons-divider-example',()=>readFile('examples/icons-divider.html','utf8')],
  ['/feedback',()=>'<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Feedback fixture</title></head><body><div id="root"></div><script type="module" src="/feedback.js"></script></body></html>'],
  ['/feedback.js',()=>feedbackBundle.outputFiles[0].text],
  ['/feedback-example',()=>readFile('examples/feedback.html','utf8')],
  ['/content',()=>'<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Content fixture</title></head><body><div id="root"></div><script type="module" src="/content.js"></script></body></html>'],
  ['/content.js',()=>contentBundle.outputFiles[0].text],
  ['/content-example',()=>readFile('examples/content.html','utf8')],
  ['/inputs.html',()=>readFile('examples/inputs.html','utf8')],
  ['/inputs-example',()=>readFile('examples/inputs.html','utf8')],
  ['/semantics',()=>fixture.replace('Layout accessibility fixture','Semantic component fixture').replace('Layout accessibility fixture','Semantic component fixture').replace('/fixture.js','/semantics.js')],
  ['/semantics.js',()=>semanticBundle.outputFiles[0].text],
  ['/example',()=>readFile('examples/layout.html','utf8')],
  ['/dist/layout.css',()=>readFile('dist/layout.css','utf8')]
]);
http.createServer(async(req,res)=>{
  const path = new URL(req.url,'http://localhost').pathname;
  if(!routes.has(path)){res.writeHead(404);res.end();return;}
  try {if(path==='/media-annotation/sample.webm'){sendMedia(req,res,await routes.get(path)(req));return;}res.setHeader('Content-Type',path.endsWith('.js')?'text/javascript':path.endsWith('.css')?'text/css':path.endsWith('.svg')?'image/svg+xml':path.endsWith('.webm')?'video/webm':'text/html');res.end(await routes.get(path)(req));}
  catch {res.writeHead(500);res.end('Fixture failed');}
}).listen(Number(process.env.A11Y_FIXTURE_PORT || 4382),'127.0.0.1');
