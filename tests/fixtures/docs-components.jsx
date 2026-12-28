import React from 'react';
import {createRoot} from 'react-dom/client';
import {Anatomy,CodeBlock,CodeEditor,Kbd,KeyboardTable,Prose,Sandbox,TypeTable} from '../../dist/docs/index.js';
function App() {
  return <main><h1>Documentation components</h1>
    <Anatomy caption="Control anatomy"><p>Label and control</p></Anatomy>
    <CodeBlock code={'<script>window.injected = true</script>'} />
    <form onSubmit={event=>event.preventDefault()}><label htmlFor="code">Code</label><CodeEditor id="code" name="code" defaultValue="Initial code" /><button type="reset">Reset</button></form>
    <p>Press <Kbd>Enter</Kbd> to submit.</p>
    <KeyboardTable caption="Keyboard commands" rows={[{keys:'Enter',action:'Submit'}]} />
    <Prose><p>Documentation text.</p></Prose>
    <Sandbox title="Static preview" srcDoc={'<p>Preview content</p><script>parent.postMessage("sandbox-script-ran", "*")</script>'} />
    <TypeTable caption="Properties" rows={[{name:'value',type:'string',description:'Text'}]} />
  </main>;
}
createRoot(document.getElementById('root')).render(<App />);
