import {createElement, forwardRef, useEffect, useImperativeHandle, useRef, useState} from 'react';
import type {ComponentPropsWithoutRef, ReactNode} from 'react';
import {useHighlightedCode} from './use-highlight.js';
import {MAX_HIGHLIGHT_LENGTH} from './highlight-constants.js';
import type {CodeLanguage} from './highlight.js';
import {CopyControl} from './copy.js';
import type {CopyLabels} from './copy.js';
export type {CodeLanguage, CopyLabels};

export type AnatomyProps = Omit<ComponentPropsWithoutRef<'figure'>, 'dangerouslySetInnerHTML'> & {caption: ReactNode};
export const Anatomy = forwardRef<HTMLElement, AnatomyProps>(function Anatomy({caption, children, ...props}, ref) {
  return createElement('figure', {...props, ref}, children, createElement('figcaption', null, caption));
});

export type CodeBlockProps = Omit<ComponentPropsWithoutRef<'pre'>, 'children' | 'dangerouslySetInnerHTML'> & {
  code: string;
  language?: CodeLanguage;
  copy?: boolean;
  copyLabels?: CopyLabels;
};
export const CodeBlock = forwardRef<HTMLPreElement, CodeBlockProps>(function CodeBlock({code, language = 'text', copy = false, copyLabels, className, ...props}, ref) {
  const tokens=useHighlightedCode(code,language);
  const scrollProps = language !== 'text' ? {tabIndex:props.tabIndex ?? 0, role:props.role ?? 'region', 'aria-label':props['aria-label'] ?? (props['aria-labelledby'] ? undefined : 'Code')} : {};
  const pre = createElement('pre', {...props, ...scrollProps, ref, className:[language !== 'text' && 'ad-code',className].filter(Boolean).join(' ') || undefined}, createElement('code', null, tokens));
  return copy ? createElement('div', {className:'ad-code-block'}, pre, createElement(CopyControl, {getText:()=>code, resetKey:code, labels:copyLabels})) : pre;
});

export type CodeEditorProps = Omit<ComponentPropsWithoutRef<'textarea'>, 'children' | 'dangerouslySetInnerHTML'> & {
  language?: CodeLanguage;
  copy?: boolean;
  copyLabels?: CopyLabels;
  previewLabel?: string;
  previewLimitMessage?: string;
};
export const CodeEditor = forwardRef<HTMLTextAreaElement, CodeEditorProps>(function CodeEditor({spellCheck = false, language = 'text', copy = false, copyLabels, previewLabel = 'Syntax preview', previewLimitMessage = 'Syntax preview is unavailable for long content.', onInput, ...props}, ref) {
  const element = useRef<HTMLTextAreaElement | null>(null);
  const [snapshot,setSnapshot] = useState(()=>String(props.value ?? props.defaultValue ?? ''));
  const [showPreview,setShowPreview] = useState(false);
  useEffect(()=>{if(language !== 'text') setShowPreview(true);},[language]);
  const current = props.value !== undefined ? String(props.value ?? '') : snapshot;
  const tokens=useHighlightedCode(current,language);
  useEffect(()=>{if(props.value === undefined && element.current) setSnapshot(element.current.value);},[]);
  useEffect(()=>{
    const node=element.current, form=node?.form;
    if (!node || !form) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const reset=()=>{timer=setTimeout(()=>setSnapshot(node.value),0);};
    form.addEventListener('reset',reset);
    return ()=>{form.removeEventListener('reset',reset);if(timer) clearTimeout(timer);};
  },[props.form, language === 'text' && !copy]);
  useImperativeHandle(ref,()=>element.current!,[language === 'text' && !copy]);
  const textarea=createElement('textarea', {...props, spellCheck, ref:element, onInput:event=>{
    if(language !== 'text' || copy) setSnapshot(event.currentTarget.value);
    onInput?.(event);
  }});
  if (language === 'text' && !copy) return textarea;
  return createElement('div', {className:'ad-code-editor'}, textarea,
    language !== 'text' ? createElement('div', {'aria-hidden':true, className:showPreview ? 'ad-code-editor__preview' : 'ad-code-editor__placeholder', style:showPreview ? undefined : {display:'none'}},
      createElement('span', null, previewLabel),
      current.length > MAX_HIGHLIGHT_LENGTH ? createElement('p', null, previewLimitMessage) : createElement('pre', {className:'ad-code'}, createElement('code', null, tokens))) : null,
    copy ? createElement(CopyControl, {getText:()=>element.current?.value ?? current, resetKey:current, labels:copyLabels}) : null);
});

export type KbdProps = ComponentPropsWithoutRef<'kbd'>;
export const Kbd = forwardRef<HTMLElement, KbdProps>(function Kbd(props, ref) {
  return createElement('kbd', {...props, ref});
});

export type ProseProps = ComponentPropsWithoutRef<'div'>;
export const Prose = forwardRef<HTMLDivElement, ProseProps>(function Prose(props, ref) {
  return createElement('div', {...props, ref});
});

type TableAttributes = Omit<ComponentPropsWithoutRef<'table'>, 'children' | 'dangerouslySetInnerHTML'>;
export type KeyboardTableRow = {keys: string; action: string};
export type KeyboardTableProps = TableAttributes & {caption: string; rows: readonly KeyboardTableRow[]; labels?: {keys: string; action: string}};
export const KeyboardTable = forwardRef<HTMLTableElement, KeyboardTableProps>(function KeyboardTable({caption, rows, labels = {keys:'Keys', action:'Action'}, ...props}, ref) {
  return createElement('table', {...props, ref},
    createElement('caption', null, caption),
    createElement('thead', null, createElement('tr', null, createElement('th', {scope:'col'}, labels.keys), createElement('th', {scope:'col'}, labels.action))),
    createElement('tbody', null, rows.map((row,index)=>createElement('tr', {key:index}, createElement('th', {scope:'row'}, createElement('kbd', null, row.keys)), createElement('td', null, row.action)))));
});

export type TypeTableRow = {name: string; type: string; description: string; defaultValue?: string};
export type TypeTableProps = TableAttributes & {caption: string; rows: readonly TypeTableRow[]; labels?: {name: string; type: string; defaultValue: string; description: string}};
export const TypeTable = forwardRef<HTMLTableElement, TypeTableProps>(function TypeTable({caption, rows, labels = {name:'Name', type:'Type', defaultValue:'Default', description:'Description'}, ...props}, ref) {
  return createElement('table', {...props, ref},
    createElement('caption', null, caption),
    createElement('thead', null, createElement('tr', null, ...[labels.name,labels.type,labels.defaultValue,labels.description].map((label,index)=>createElement('th', {scope:'col', key:index}, label)))),
    createElement('tbody', null, rows.map((row,index)=>createElement('tr', {key:index}, createElement('th', {scope:'row'}, createElement('code', null, row.name)), createElement('td', null, createElement('code', null, row.type)), createElement('td', null, row.defaultValue ?? ''), createElement('td', null, row.description)))));
});

/** A static sandboxed HTML preview, not an isolation boundary for untrusted content. */
export type SandboxProps = Omit<ComponentPropsWithoutRef<'iframe'>, 'src' | 'srcDoc' | 'title' | 'sandbox' | 'allow' | 'children' | 'dangerouslySetInnerHTML' | 'referrerPolicy'> & {
  title: string;
  srcDoc: string;
};
export const Sandbox = forwardRef<HTMLIFrameElement, SandboxProps>(function Sandbox({title, srcDoc, ...props}, ref) {
  if (typeof title !== 'string' || !title.trim()) throw new TypeError('Sandbox requires a non-empty title');
  if (typeof srcDoc !== 'string') throw new TypeError('Sandbox requires HTML as a string');
  return createElement('iframe', {...props, src:undefined, allow:undefined, title, srcDoc, sandbox:'', referrerPolicy:'no-referrer', ref});
});


export type LiveSandboxProps = Omit<ComponentPropsWithoutRef<'div'>, 'children' | 'dangerouslySetInnerHTML'> & {
  id: string;
  label: string;
  previewTitle: string;
  defaultValue: string;
  name?: string;
  copyLabels?: CopyLabels;
  previewLabel?: string;
  previewLimitMessage?: string;
  noJsMessage?: string;
};
const previewPolicy = `<!doctype html><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:; script-src 'none'; connect-src 'none'; base-uri 'none'; form-action 'none'">`;
/** HTML/CSS only; scripts remain disabled. Only use reviewed content. */
export const LiveSandbox = forwardRef<HTMLDivElement, LiveSandboxProps>(function LiveSandbox({id, label, previewTitle, defaultValue, name, copyLabels, previewLabel = 'Syntax preview', previewLimitMessage = 'Syntax preview is unavailable for long content.', noJsMessage = 'Live preview and copy require JavaScript; the initial preview remains available.', ...props}, ref) {
  if (![id,label,previewTitle,previewLabel,previewLimitMessage,noJsMessage].every(value=>typeof value === 'string' && value.trim()) || /\s/.test(id) || typeof defaultValue !== 'string') throw new TypeError('LiveSandbox requires an id, labels, and initial HTML');
  const [draft,setDraft]=useState(defaultValue);
  const [preview,setPreview]=useState(defaultValue);
  const initialValue=useRef(defaultValue);
  const editor=useRef<HTMLTextAreaElement | null>(null);
  useEffect(()=>{
    const form=editor.current?.form;
    if(!form) return;
    const reset=(event: Event)=>{queueMicrotask(()=>{if(!event.defaultPrevented) setDraft(initialValue.current);});};
    form.addEventListener('reset',reset);
    return ()=>form.removeEventListener('reset',reset);
  },[]);
  useEffect(()=>{
    const timer=setTimeout(()=>setPreview(draft),300);
    return ()=>clearTimeout(timer);
  },[draft]);
  return createElement('div', {...props, ref, className:['ad-live-sandbox',props.className].filter(Boolean).join(' ')},
    createElement('label', {htmlFor:id}, label),
    createElement(CodeEditor, {id,name,ref:editor,value:draft,language:'html',copy:true,copyLabels,previewLabel,previewLimitMessage,onChange:event=>setDraft(event.currentTarget.value)}),
    createElement('noscript', null, noJsMessage),
    createElement(Sandbox, {title:previewTitle,srcDoc:previewPolicy+preview}));
});
