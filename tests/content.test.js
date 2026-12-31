import { test } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { HtmlValidate } from 'html-validate';
import {readFile} from 'node:fs/promises';
import {assertValidHtml} from './html-validation.js';
import { Background, Card, Link, Text, Figure, Video, Canvas } from '../dist/content/index.js';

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


test('Image renders native informative and decorative images with explicit alternatives', async () => {
  const {Image}=await import('../dist/content/index.js');
  const html=renderToStaticMarkup(React.createElement('main',null,
    React.createElement(Image,{src:'/park.jpg',alt:'A path through a park',width:800,height:450,srcSet:'/small.jpg 400w, /park.jpg 800w',sizes:'(max-width: 600px) 100vw, 800px',loading:'lazy',decoding:'async'}),
    React.createElement('p',null,React.createElement(Image,{src:'/check.svg',alt:'',width:24,height:24}),' Saved')));
  assert.match(html,/<img[^>]*alt="A path through a park"/);
  assert.match(html,/<img[^>]*srcSet="\/small\.jpg 400w, \/park\.jpg 800w"/);
  assert.match(html,/<img[^>]*loading="lazy"/);
  assert.match(html,/<img[^>]*alt=""/);
  assert.throws(()=>renderToStaticMarkup(React.createElement(Image,{src:'/park.jpg'})),/explicit alt/i);
  assert.throws(()=>renderToStaticMarkup(React.createElement(Image,{src:' ',alt:'Park'})),/non-empty src/i);
  const validator=new HtmlValidate({extends:['html-validate:recommended'],rules:{'void-style':'off','attribute-boolean-style':'off','attr-case':'off'}});
  const report=await validator.validateString(html);
  assert.equal(report.valid,true,JSON.stringify(report.results));
});

test('Card preserves native semantics and forwards its content', async () => {
  const html=renderToStaticMarkup(React.createElement('main',null,
    React.createElement(Card,{id:'plain'},'Plain'),
    React.createElement(Card,{as:'article',elevation:'raised',className:'custom'},
      React.createElement('h2',null,'Account'),React.createElement('a',{href:'/settings/'},'Settings'))));
  await assertValidHtml(html,'card.html');
  assert.match(html,/<div id="plain" class="ad-card" data-ad-card-elevation="none">Plain<\/div>/);
  assert.match(html,/<article class="ad-card custom" data-ad-card-elevation="raised">/);
  assert.match(html,/<a href="\/settings\/">Settings<\/a>/);
  for(const props of [{as:'button'},{elevation:'high'}]) assert.throws(()=>renderToStaticMarkup(React.createElement(Card,props)));
});

test('Background renders semantic content with native inline image and validated options',async()=>{
  const html=renderToStaticMarkup(React.createElement(Background,{as:'main',image:'url("/scene.jpg")',size:'contain',repeat:'repeat-x',className:'custom',style:{padding:8}},React.createElement('h1',null,'Welcome')));
  const result=await new HtmlValidate({extends:['html-validate:recommended'],rules:{'no-inline-style':'off'}}).validateString(html);
  assert.equal(result.valid,true,JSON.stringify(result.results));
  assert.match(html,/<main/);
  assert.match(html,/class="ad-background custom"/);
  assert.match(html,/data-ad-background-size="contain"/);
  assert.match(html,/data-ad-background-repeat="repeat-x"/);
  assert.match(html,/background-image:url/);
  assert.match(html,/<h1>Welcome<\/h1>/);
  const basic=renderToStaticMarkup(React.createElement(Background,null,'Content'));
  assert.match(basic,/<div class="ad-background" data-ad-background-size="cover" data-ad-background-repeat="no-repeat">/);
  for(const props of [{as:'button'},{size:'stretch'},{repeat:'space'},{image:123}]) assert.throws(()=>renderToStaticMarkup(React.createElement(Background,props)));
  const override=renderToStaticMarkup(React.createElement(Background,{image:'none',style:{backgroundImage:'url(/other.jpg)'}}));
  assert.match(override,/background-image:none/);
});


test('Figure renders native content and an optional trailing caption',async()=>{
  const html=renderToStaticMarkup(React.createElement('main',null,React.createElement('h1',null,'Park'),React.createElement(Figure,{caption:'Community park',className:'custom',id:'park'},React.createElement('img',{src:'/park.jpg',alt:'A winding path'})),React.createElement(Figure,null,React.createElement('p',null,'Uncaptioned content'))));
  await assertValidHtml(html.replaceAll('/>', '>'),'figure.html');
  assert.match(html,/<figure id="park" class="ad-figure custom">/);
  assert.match(html,/<img[^>]*alt="A winding path"[^>]*\/?><figcaption>Community park<\/figcaption>/);
  assert.equal((html.match(/<figcaption>/g)||[]).length,1);
});


test('Video preserves native source and text tracks with controls enabled by default',async()=>{
  const html=renderToStaticMarkup(React.createElement(Video,{'aria-label':'Sample',className:'custom',preload:'metadata'},React.createElement('source',{src:'/sample.webm',type:'video/webm'}),React.createElement('track',{kind:'captions',src:'/captions.vtt',srcLang:'en',label:'English'}),'Playback unavailable.'));
  await assertValidHtml(html.replaceAll('/>', '>').replaceAll('controls=""','controls').replaceAll('srcLang=','srclang='),'video.html');
  assert.match(html,/<video[^>]*controls=""/);
  assert.match(html,/class="ad-video custom"/);
  assert.match(html,/<source[^>]*src="\/sample.webm"/);
  assert.match(html,/<track[^>]*kind="captions"/);
  assert.doesNotMatch(html,/autoplay/i);
  const disabled=renderToStaticMarkup(React.createElement(Video,{controls:false,src:'/sample.webm'}));
  assert.doesNotMatch(disabled,/controls=/);
});


test('Canvas renders a named native drawing surface and preserves its external description',async()=>{
  const html=renderToStaticMarkup(React.createElement('main',null,React.createElement('h1',null,'Example'),React.createElement(Canvas,{label:'Example values',width:320,height:160,'aria-describedby':'chart-description',className:'custom'},'The chart is described below.'),React.createElement('p',{id:'chart-description'},'Values increase from 20 to 40 to 60 units.')));
  await assertValidHtml(html,'canvas.html');
  assert.match(html,/<canvas[^>]*role="img"[^>]*aria-label="Example values"[^>]*class="ad-canvas custom"/);
  assert.match(html,/aria-describedby="chart-description"/);
  assert.match(html,/<p id="chart-description">Values increase/);
  for(const label of ['', '  ', null]) assert.throws(()=>renderToStaticMarkup(React.createElement(Canvas,{label})),TypeError);
});
