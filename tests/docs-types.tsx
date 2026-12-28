import {createRef} from 'react';
import {Anatomy, CodeBlock, CodeEditor, Kbd, KeyboardTable, LiveSandbox, Prose, Sandbox, TypeTable} from 'agentic-design/docs';
import type {AnatomyProps, CodeBlockProps, CodeEditorProps, KbdProps, KeyboardTableProps, LiveSandboxProps, ProseProps, SandboxProps, TypeTableProps} from 'agentic-design/docs';
const figure: AnatomyProps={caption:'Parts',children:'Diagram'};
const code: CodeBlockProps={code:'const n = 1;'};
const editor: CodeEditorProps={name:'snippet',defaultValue:'example'};
const key: KbdProps={children:'Enter'};
const table: KeyboardTableProps={caption:'Keyboard',rows:[{keys:'Enter',action:'Submit'}]};
const prose: ProseProps={children:'Text'};
const sandbox: SandboxProps={title:'Preview',srcDoc:'<p>Preview</p>'};
const types: TypeTableProps={caption:'Props',rows:[{name:'value',type:'string',description:'Text'}]};
<Anatomy {...figure} ref={createRef<HTMLElement>()} />;
<CodeBlock {...code} ref={createRef<HTMLPreElement>()} />;
<CodeEditor {...editor} ref={createRef<HTMLTextAreaElement>()} />;
<Kbd {...key} />;
<KeyboardTable {...table} ref={createRef<HTMLTableElement>()} />;
<Prose {...prose} />;
<Sandbox {...sandbox} ref={createRef<HTMLIFrameElement>()} />;
<TypeTable {...types} />;
// @ts-expect-error a code string is required
<CodeBlock />;
// @ts-expect-error editor uses value or defaultValue rather than children
<CodeEditor>text</CodeEditor>;
// @ts-expect-error the table requires both a caption and rows
<KeyboardTable caption="Keys" />;
// @ts-expect-error static iframe previews require a title
<Sandbox srcDoc="<p>Preview</p>" />;
// @ts-expect-error a caller cannot relax the sandbox
<Sandbox title="Preview" srcDoc="" sandbox="allow-scripts" />;
// @ts-expect-error no remote source is accepted
<Sandbox title="Preview" srcDoc="" src="https://example.com" />;
// @ts-expect-error row type is textual
<TypeTable caption="Props" rows={[{name:'value',type:123,description:'Text'}]} />;

const live: LiveSandboxProps={id:'html',label:'HTML',previewTitle:'Preview',defaultValue:'<p>Hi</p>'};
<CodeBlock code="const x=1" language="javascript" copy />;
<CodeEditor id="code" language="html" copy />;
<LiveSandbox {...live} ref={createRef<HTMLDivElement>()} />;
// @ts-expect-error only documented highlighting languages are supported
<CodeBlock code="" language="python" />;
// @ts-expect-error the live editor needs an accessible label
<LiveSandbox id="example" previewTitle="Preview" defaultValue="" />;
