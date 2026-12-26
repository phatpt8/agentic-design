import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {build} from 'esbuild';

const bundle = await build({entryPoints:['tests/fixtures/layout.jsx'],bundle:true,format:'esm',write:false,define:{'process.env.NODE_ENV':'"development"'}});
const inputsBundle = await build({entryPoints:['tests/fixtures/inputs.jsx'],bundle:true,format:'esm',write:false,define:{'process.env.NODE_ENV':'"development"'}});
const contentBundle = await build({entryPoints:['tests/fixtures/content.jsx'],bundle:true,format:'esm',write:false,define:{'process.env.NODE_ENV':'"development"'}});
const feedbackBundle = await build({entryPoints:['tests/fixtures/feedback.jsx'],bundle:true,format:'esm',write:false,define:{'process.env.NODE_ENV':'"development"'}});
const iconsBundle = await build({entryPoints:['tests/fixtures/icons-divider.jsx'],bundle:true,format:'esm',write:false,define:{'process.env.NODE_ENV':'"development"'}});
const avatarBundle = await build({entryPoints:['tests/fixtures/avatar-spinner.jsx'],bundle:true,format:'esm',write:false,define:{'process.env.NODE_ENV':'"development"'}});
const progressBundle = await build({entryPoints:['tests/fixtures/progress-skeleton.jsx'],bundle:true,format:'esm',write:false,define:{'process.env.NODE_ENV':'"development"'}});
const semanticBundle = await build({entryPoints:['tests/fixtures/semantics.jsx'],bundle:true,format:'esm',write:false,define:{'process.env.NODE_ENV':'"development"'}});
const fixture = '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Layout accessibility fixture</title><link rel="icon" href="data:,"><link rel="stylesheet" href="/dist/layout.css"><style>body{font-family:system-ui;margin:0;color:#202a24;background:white}main{padding:1rem}input,button{font:inherit;max-width:100%;box-sizing:border-box}label,p,h1,h2,h3{overflow-wrap:anywhere}:focus-visible{outline:3px solid #005fcc;outline-offset:3px}@media(forced-colors:active){:focus-visible{outline-color:Highlight}}</style></head><body><main><h1>Layout accessibility fixture</h1><div id="react-root"></div><div id="vue-root"></div></main><script type="module" src="/fixture.js"></script></body></html>';
const routes = new Map([
  ['/',()=>fixture],
  ['/fixture.js',()=>bundle.outputFiles[0].text],
  ['/inputs',()=>'<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Input fixture</title></head><body><div id="root"></div><script type="module" src="/inputs.js"></script></body></html>'],
  ['/inputs.js',()=>inputsBundle.outputFiles[0].text],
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
  try {res.setHeader('Content-Type',path.endsWith('.js')?'text/javascript':path.endsWith('.css')?'text/css':'text/html');res.end(await routes.get(path)());}
  catch {res.writeHead(500);res.end('Fixture failed');}
}).listen(Number(process.env.A11Y_FIXTURE_PORT || 4382),'127.0.0.1');
