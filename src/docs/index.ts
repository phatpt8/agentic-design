import {createElement, forwardRef} from 'react';
import type {ComponentPropsWithoutRef, ReactNode} from 'react';

export type AnatomyProps = Omit<ComponentPropsWithoutRef<'figure'>, 'dangerouslySetInnerHTML'> & {caption: ReactNode};
export const Anatomy = forwardRef<HTMLElement, AnatomyProps>(function Anatomy({caption, children, ...props}, ref) {
  return createElement('figure', {...props, ref}, children, createElement('figcaption', null, caption));
});

export type CodeBlockProps = Omit<ComponentPropsWithoutRef<'pre'>, 'children' | 'dangerouslySetInnerHTML'> & {code: string};
export const CodeBlock = forwardRef<HTMLPreElement, CodeBlockProps>(function CodeBlock({code, ...props}, ref) {
  return createElement('pre', {...props, ref}, createElement('code', null, code));
});

export type CodeEditorProps = Omit<ComponentPropsWithoutRef<'textarea'>, 'children' | 'dangerouslySetInnerHTML'>;
export const CodeEditor = forwardRef<HTMLTextAreaElement, CodeEditorProps>(function CodeEditor({spellCheck = false, ...props}, ref) {
  return createElement('textarea', {...props, spellCheck, ref});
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
