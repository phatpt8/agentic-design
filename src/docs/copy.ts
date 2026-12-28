import {createElement, useEffect, useState} from 'react';
import type {ReactElement} from 'react';

export type CopyLabels = {copy: string; copied: string; failed: string};
export const defaultCopyLabels: CopyLabels = {copy:'Copy code',copied:'Code copied.',failed:'Copy failed. Select and copy the code manually.'};
export function CopyControl({getText, resetKey, labels = defaultCopyLabels}: {getText:()=>string; resetKey:string; labels?:CopyLabels}): ReactElement | null {
  const [ready,setReady]=useState(false);
  const [status,setStatus]=useState('');
  useEffect(()=>{setReady(true);},[]);
  useEffect(()=>{setStatus('');},[resetKey]);
  if (!ready) return null;
  async function copy() {
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(getText());
      setStatus(labels.copied);
    } catch {setStatus(labels.failed);}
  }
  return createElement('span', {className:'ad-copy-control'},
    createElement('button', {type:'button', onClick:copy}, labels.copy),
    createElement('span', {role:'status', 'aria-live':'polite'}, status));
}
