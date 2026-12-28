import assert from 'node:assert/strict';
import '../src/studio/state.js';
const api = globalThis.AgenticStudioState;

// Closed flat-record grammar from Studio.tla; never evaluates source text.
function record(text) {
  return JSON.parse(text.replace(/(\w+)\s*\|->/g,'"$1":')
    .replace(/\bTRUE\b/g,'true').replace(/\bFALSE\b/g,'false')
    .replace(/^\[/,'{').replace(/\]$/,'}'));
}
function production(model) {
  return {values:{value:model.value},saved:{value:model.saved},invalidKeys:model.invalid ? ['value'] : [],
    storageAvailable:model.storage,category:model.category,revision:model.revision,attempt:model.attempt,notice:model.notice};
}
function projection(state) {
  return {value:state.values.value,saved:state.saved.value,invalid:!api.canExport(state),storage:state.storageAvailable,
    category:state.category,revision:state.revision,attempt:state.attempt,notice:state.notice};
}
function expected(model) {
  return Object.fromEntries(['value','saved','invalid','storage','category','revision','attempt','notice'].map(key=>[key,model[key]]));
}

export async function checkStudioConformance(dump) {
  const states=dump.split(/^State \d+:\s*$/m).slice(1);
  assert.ok(states.length>100,'Expected a complete Studio state dump');
  let witnesses=0;
  for(const text of states) {
    const editorText=text.match(/\/\\ editor = (\[[\s\S]*?\])/ )?.[1];
    const previousText=text.match(/\/\\ previous = (\[[\s\S]*?\])/ )?.[1];
    const action=text.match(/\/\\ lastAction = "([^"]+)"/)?.[1];
    assert.ok(editorText && previousText && action,'Unexpected Studio dump syntax');
    const model=record(editorText), before=record(previousText);
    let state=production(before);
    const source=state;
    const snapshot=structuredClone(state);
    if(action==='initial') state=api.create({value:0});
    else if(action==='invalid') state=api.edit(state,{key:'value',value:99,valid:false});
    else if(action.startsWith('valid')) {
      const [,value,stored]=action.match(/^valid([01])(Stored|Unsaved)$/) || [];
      assert.ok(value && stored,`Unexpected valid-edit action: ${action}`);
      state=api.persist(api.edit(state,{key:'value',value:Number(value),valid:true}),stored==='Stored');
    } else if(action.startsWith('reset')) state=api.persist(api.reset(state,{value:0}),action==='resetStored');
    else if(action.startsWith('category-')) state=api.category(state,action.slice('category-'.length));
    else if(action==='copy') {
      const result=api.beginCopy(state);
      assert.equal(result.ticket !== null,!before.invalid);
      if(result.ticket) assert.deepEqual(result.ticket,{revision:before.revision,attempt:before.attempt+1,requireValid:true});
      state=result.state;
    } else {
      const [,outcome,id]=action.match(/^(copied|fallback)([12])$/) || [];
      assert.ok(outcome && id,`Unexpected clipboard action: ${action}`);
      state=api.finishCopy(state,{revision:before[`ticket${id}`],attempt:Number(id),requireValid:true},outcome);
    }
    assert.deepEqual(projection(state),expected(model),`Studio/model mismatch for ${action}`);
    assert.deepEqual(source,snapshot,'The helper must not mutate supplied state');
    if(action!=='initial') witnesses++;
  }
  return {states:states.length,witnesses};
}
