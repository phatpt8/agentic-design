import {useEffect, useState} from 'react';
import type {ReactNode} from 'react';
import type {CodeLanguage} from './highlight.js';
import {MAX_HIGHLIGHT_LENGTH} from './highlight-constants.js';

/** Keep literal code readable on the server and while optional highlighting loads. */
export function useHighlightedCode(code: string, language: CodeLanguage): ReactNode {
  const [result,setResult]=useState<{code:string; language:CodeLanguage; tokens:ReactNode} | null>(null);
  useEffect(()=>{
    if (language === 'text' || !code || code.length > MAX_HIGHLIGHT_LENGTH) {setResult(null);return;}
    let cancelled=false;
    const timer=setTimeout(()=>{
      import('./highlight.js').then(({highlightCode})=>{
        if(!cancelled) setResult({code,language,tokens:highlightCode(code,language)});
      }).catch(()=>{});
    },150);
    return ()=>{cancelled=true;clearTimeout(timer);};
  },[code,language]);
  return result?.code === code && result.language === language ? result.tokens : code;
}
