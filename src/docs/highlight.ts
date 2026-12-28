import {createElement} from 'react';
import type {ReactNode} from 'react';
import {createLowlight} from 'lowlight';
import xml from 'highlight.js/lib/languages/xml';
import css from 'highlight.js/lib/languages/css';
import javascript from 'highlight.js/lib/languages/javascript';
import typescript from 'highlight.js/lib/languages/typescript';
import type {RootContent} from 'hast';
import {MAX_HIGHLIGHT_LENGTH} from './highlight-constants.js';
export {MAX_HIGHLIGHT_LENGTH} from './highlight-constants.js';

export type CodeLanguage = 'text' | 'html' | 'css' | 'javascript' | 'typescript';
const highlighter = createLowlight({xml, css, javascript, typescript});
function renderNode(node: RootContent, key: number): ReactNode {
  if (node.type === 'text') return node.value;
  if (node.type !== 'element') return null;
  const classes = Array.isArray(node.properties.className) ? node.properties.className.join(' ') : undefined;
  return createElement('span', {className:classes, key}, ...node.children.map((child,index)=>renderNode(child,index)));
}
/** Tokenize known languages without generating or inserting HTML. */
export function highlightCode(code: string, language: CodeLanguage): ReactNode {
  if (language === 'text' || code.length > MAX_HIGHLIGHT_LENGTH) return code;
  const name = language === 'html' ? 'xml' : language;
  try {return highlighter.highlight(name,code).children.map((node,index)=>renderNode(node,index));}
  catch {return code;}
}
