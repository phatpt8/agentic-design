#!/usr/bin/env node
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';

// A deliberately small lexical scan, not a CSS parser or compliance checker.
export function findColorLiterals(css) {
  const results=[];
  let line=1, comment=false, quote='', escaped=false;
  for(let i=0;i<css.length;) {
    const c=css[i], next=css[i+1];
    if(comment) {
      if(c==='*' && next==='/') {comment=false;i+=2;continue;}
      if(c==='\n') line++;
      i++;continue;
    }
    if(quote) {
      if(c==='\n') line++;
      if(escaped) escaped=false;
      else if(c==='\\') escaped=true;
      else if(c===quote) quote='';
      i++;continue;
    }
    if(c==='/' && next==='*') {comment=true;i+=2;continue;}
    if(c==='"' || c==="'") {quote=c;i++;continue;}
    if(c==='\n') {line++;i++;continue;}
    const previous=css[i-1] || '';
    if(!/[\w-]/.test(previous)) {
      const match=css.slice(i).match(/^(?:#(?:[\da-f]{8}|[\da-f]{6}|[\da-f]{4}|[\da-f]{3})(?![\w-])|(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\([^()\n]*\))/i);
      if(match) {results.push({line,value:match[0]});i+=match[0].length;continue;}
    }
    i++;
  }
  return results;
}

async function main(paths) {
  if(!paths.length) throw new Error('Provide one or more CSS file paths.');
  for(const path of paths) {
    const css=await readFile(path,'utf8');
    const findings=findColorLiterals(css);
    if(!findings.length) console.log(`${path}: no supported color literals found`);
    else for(const {line,value} of findings) console.log(`${path}:${line}: ${value}`);
  }
  console.log('Advisory only: inspect context, exceptions, contrast, and unscanned sources.');
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2)).catch(error=>{console.error(`Token audit: ${error.message}`);process.exitCode=1;});
}
