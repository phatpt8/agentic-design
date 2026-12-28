import {test} from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {CodeBlock,CodeEditor,LiveSandbox} from '../dist/docs/index.js';
import {highlightCode,MAX_HIGHLIGHT_LENGTH} from '../dist/docs/highlight.js';

test('highlighting handles known languages as escaped React text and limits large inputs',()=>{
  const code='<script>alert("x")</script>';
  const html=renderToStaticMarkup(React.createElement('code',null,highlightCode(code,'html')));
  assert.match(html,/&lt;/);assert.doesNotMatch(html,/<script>/);
  const js=renderToStaticMarkup(React.createElement('code',null,highlightCode('const x = 1;','javascript')));
  assert.match(js,/hljs-keyword/);
  const large='x'.repeat(MAX_HIGHLIGHT_LENGTH+1);
  assert.equal(highlightCode(large,'javascript'),large);
});

test('server output retains code and editor, omits unavailable copy controls, and keeps preview sandboxed',()=>{
  const block=renderToStaticMarkup(React.createElement(CodeBlock,{code:'const n = 1;',language:'javascript',copy:true}));
  assert.match(block,/<pre[^>]*tabindex="0"[^>]*role="region"[^>]*aria-label="Code"[^>]*><code>const n = 1;<\/code><\/pre>/);
  assert.doesNotMatch(block,/<button/);
  const editor=renderToStaticMarkup(React.createElement(CodeEditor,{id:'code',defaultValue:'Initial',language:'html',copy:true}));
  assert.match(editor,/<textarea[^>]*>Initial<\/textarea>/);assert.doesNotMatch(editor,/<button|ad-code-editor__preview/);assert.match(editor,/aria-hidden="true"[^>]*ad-code-editor__placeholder/);
  const live=renderToStaticMarkup(React.createElement(LiveSandbox,{id:'example',label:'HTML',previewTitle:'Preview',defaultValue:'<p>Ready</p>'}));
  assert.match(live,/<iframe[^>]*sandbox=""/);assert.match(live,/Content-Security-Policy/);assert.match(live,/<noscript>/);
  assert.doesNotMatch(live,/<button/);
});
