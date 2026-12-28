import React from 'react';
import {CodeBlock,CodeEditor,LiveSandbox} from '../../dist/docs/index.js';
const h=React.createElement;
const labels=(name)=>({copy:`Copy ${name}`,copied:`${name} copied.`,failed:`Could not copy ${name}.`});
export const initialHtml='<style>p{color:rgb(0, 100, 0)}</style><p>Initial preview</p>';
export function App() {
  const editorRef=React.useRef(null);
  return h('main',null,h('h1',null,'Code enhancements'),
    h('h2',null,'Code block'),h(CodeBlock,{code:'const value = "hello";',language:'javascript',copy:true,copyLabels:labels('block')}),
    h('h2',null,'Code editor'),h('form',null,h('label',{htmlFor:'editor'},'Edit code'),h(CodeEditor,{id:'editor',ref:editorRef,name:'code',defaultValue:'const value = 1;',language:'javascript',copy:true,copyLabels:labels('editor'),onInput:event=>{event.currentTarget.dataset.forwarded='yes';}}),h('button',{type:'reset'},'Reset editor'),h('button',{type:'button',onClick:()=>editorRef.current?.focus()},'Focus editor')),
    h('h2',null,'Live preview'),h('form',null,h(LiveSandbox,{id:'sandbox-editor',name:'html',label:'Edit HTML and CSS',previewTitle:'Live preview',defaultValue:initialHtml,copyLabels:labels('sandbox')}),h('button',{type:'reset'},'Reset sandbox')));
}
