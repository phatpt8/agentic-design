import {createElement, useEffect, useRef, useState} from 'react';
import type {ReactElement} from 'react';

export type CopyLabels = {copy: string; copied: string; failed: string};
export const defaultCopyLabels: CopyLabels = {copy:'Copy code',copied:'Code copied.',failed:'Copy failed. Select and copy the code manually.'};
export function CopyControl({getText, resetKey, labels = defaultCopyLabels}: {getText:()=>string; resetKey:string; labels?:CopyLabels}): ReactElement | null {
  const [ready,setReady]=useState(false);
  const [status,setStatus]=useState('');
  const revision=useRef(0);
  useEffect(()=>{setReady(true);return ()=>{revision.current++;};},[]);
  useEffect(()=>{revision.current++;setStatus('');},[resetKey]);
  if (!ready) return createElement('span', {className:'ad-copy-control--pending', 'aria-hidden':true, style:{display:'none'}});
  async function copy() {
    const attempt=++revision.current;
    setStatus('');
    let message: string;
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(getText());
      message=labels.copied;
    } catch {message=labels.failed;}
    // Update an existing live region in a later task so repeated results are announced.
    setTimeout(()=>{if(revision.current === attempt) setStatus(message);},0);
  }
  return createElement('span', {className:'ad-copy-control'},
    createElement('button', {type:'button', onClick:copy}, labels.copy),
    createElement('span', {role:'status', 'aria-live':'polite'}, status));
}
