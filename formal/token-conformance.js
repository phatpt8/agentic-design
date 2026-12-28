import assert from 'node:assert/strict';
import '../src/tokens.js';

const tokens = globalThis.AgenticTokens;
const objectKeys = {zIndex:['surface','modal','notification'],breakpoints:['xs','sm','md','lg','xl']};

export function tokenCases() {
  const cases = [];
  const add = (op,field,value) => cases.push({op,field,value});
  const highs = {gap:32,radius:24,elevation:3,blur:24,fontScale:22,duration:600};
  const invalid = [null,true,false,'16','',{},[],[16]];
  for (const [field,high] of Object.entries(highs)) {
    for (let value=-1;value<=high+1;value++) add('normalize',field,value);
    for (const value of [...invalid,-1000000,1000000]) add('normalize',field,value);
  }
  for (const field of ['spacing','radius','zIndex','breakpoints']) {
    const base = Object.values(tokens.defaultTheme[field]);
    const high = field === 'zIndex' ? 100000 : field === 'breakpoints' ? 10000 : 1000;
    for (const value of [...invalid,base,[],base.slice(1),[...base,high]]) add('scale',field,value);
    for (let index=0;index<base.length;index++) {
      for (const value of [-1,0,1,base[index]-1,base[index],base[index]+1,high,high+1,null,'12']) {
        const values = [...base]; values[index] = value; add('scale',field,values);
      }
      for (let other=0;other<base.length;other++) {
        const values = [...base]; [values[index],values[other]] = [values[other],values[index]];
        add('scale',field,values);
      }
    }
    // Deterministic varied inputs exercise combinations without replacing the
    // all-integer Lean proofs with a claim of exhaustive JavaScript testing.
    let seed = 42;
    for (let sample=0;sample<128;sample++) {
      add('scale',field,base.map(()=>{
        seed = (Math.imul(seed,1664525) + 1013904223) >>> 0;
        return seed % (high + 3) - 1;
      }));
    }
  }
  return cases;
}

export function checkTokenConformance(cases,output) {
  const lines = output.trim().split('\n');
  assert.equal(lines.length,cases.length,'Lean must produce exactly one result per input');
  for (const [index,input] of cases.entries()) {
    let actual;
    if (input.op === 'normalize') actual = tokens.normalize({[input.field]:input.value})[input.field];
    else {
      const keys = objectKeys[input.field];
      const value = keys && Array.isArray(input.value)
        ? Object.fromEntries(keys.filter((_,i)=>i<input.value.length).map((key,i)=>[key,input.value[i]]))
        : input.value;
      actual = Object.values(tokens.normalizeTheme({[input.field]:value})[input.field]);
    }
    assert.deepEqual(actual,JSON.parse(lines[index]),`JavaScript/Lean mismatch: ${JSON.stringify(input)}`);
  }
  return cases.length;
}

export function checkJavaScriptNumbers() {
  // These are runtime tests, outside the integer theorems and Lean oracle.
  for (const field of ['gap','radius','elevation','blur','fontScale','duration']) {
    for (const value of [NaN,Infinity,-Infinity,-0,0.5,1.5,12.25,16.125,24.5,599.5,Number.MAX_VALUE]) {
      const actual = tokens.normalize({[field]:value});
      assert.deepEqual(tokens.normalize(actual),actual);
      assert.ok(Number.isFinite(actual[field]));
      if (field === 'elevation') assert.ok(Number.isInteger(actual[field]));
    }
  }
}
