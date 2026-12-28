import assert from 'node:assert/strict';
import '../src/component-library/state.js';

const {pickerState,beginCopy,isCurrentCopy}=globalThis.AgenticLibraryState;
const options=Object.freeze([{value:'button',category:'inputs'},{value:'section',category:'content'}].map(Object.freeze));
function parseRecord(text) {
  return JSON.parse(text.replace(/(\w+)\s*\|->/g,'"$1":')
    .replace(/<</g,'[').replace(/>>/g,']').replace(/\bTRUE\b/g,'true')
    .replace(/\bFALSE\b/g,'false').replace(/^\[/,'{').replace(/\]$/,'}'));
}
function witnesses(dump) {
  const states=dump.split(/^State \d+:\s*$/m).slice(1);
  assert.ok(states.length>1,'Expected a complete library model dump');
  return states.map(text=>{
    const state=text.match(/\/\\ state = (\[[\s\S]*?\])/)?.[1];
    const previous=text.match(/\/\\ previous = (\[[\s\S]*?\])/)?.[1];
    const action=text.match(/\/\\ lastAction = "([^"]+)"/)?.[1];
    assert.ok(state && previous && action,'Unexpected library model dump syntax');
    const argument=name=>text.match(new RegExp(`/\\\\ ${name} = "([^"]*)"`))?.[1];
    return {state:parseRecord(state),previous:parseRecord(previous),action,argument,
      index:Number(text.match(/\/\\ lastIndex = (\d+)/)?.[1])};
  });
}

/** Replay the selection decisions used by the actual component picker. */
export function checkLibraryPickerConformance(dump) {
  const states=witnesses(dump);
  let count=0;
  for (const {state,previous,action,argument} of states) {
    if(action==='initial') {
      assert.deepEqual(pickerState('', '', options),{choice:'',available:0,canSubmit:false,noComponents:false});
      continue;
    }
    const actual=structuredClone(previous);
    if(action==='category' || action==='silent-category') {
      actual.category=argument('lastCategory');
      if(action==='category') actual.choice=pickerState(actual.category,'',options).choice;
    } else if(action==='choice') actual.choice=pickerState(actual.category,argument('lastChoice'),options).choice;
    else if(action==='submit') {
      const decision=pickerState(actual.category,actual.choice,options);
      actual.choice=decision.choice;
      actual.destination=decision.canSubmit ? decision.choice : '';
      actual.destinationCategory=actual.category;
    } else assert.fail(`Unexpected picker action: ${action}`);
    assert.deepEqual(actual,state,`Picker decision diverged from TLA+: ${action}`);
    count++;
  }
  return {states:states.length,witnesses:count};
}

/** Replay latest-intent decisions shared by the browser's copy callbacks.
 * Browser regressions separately exercise clipboard promises, DOM selection,
 * status timers, and the actual event-handler wiring. */
export function checkLibraryCopyConformance(dump) {
  const states=witnesses(dump);
  let count=0;
  for (const {state,previous,action,argument,index} of states) {
    let current={revision:0,target:''};
    const attempts=previous.targets.map(target=>{
      const old={...current};
      const next=beginCopy(current,target);
      assert.deepEqual(current,old,'Starting a copy must not mutate an earlier intent');
      current=next; return next;
    });
    if(action==='initial') {
      assert.equal(current.revision,0);
      continue;
    }
    const actual=structuredClone(previous);
    if(action==='start') {
      const target=argument('lastTarget');
      const next=beginCopy(current,target);
      assert.equal(next.revision,previous.targets.length+1);
      assert.equal(next.target,target);
      if(attempts.length) assert.equal(isCurrentCopy(next,attempts.at(-1)),false);
      actual.targets.push(target); actual.pending.push(true);
    } else if(action==='settle') {
      assert.ok(previous.pending[index-1],'Only a pending copy can settle');
      const allowed=isCurrentCopy(current,attempts[index-1]);
      actual.pending[index-1]=false;
      if(allowed) {
        actual.effect=index; actual.effectTarget=previous.targets[index-1];
        if(argument('lastOutcome')==='fallback') actual.selection=actual.effectTarget;
        actual.stale ||= index!==previous.targets.length;
      }
    } else assert.fail(`Unexpected copy action: ${action}`);
    assert.deepEqual(actual,state,`Copy decision diverged from TLA+: ${action}`);
    count++;
  }
  return {states:states.length,witnesses:count};
}
