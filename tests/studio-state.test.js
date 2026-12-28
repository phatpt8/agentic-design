import {test} from 'node:test';
import assert from 'node:assert/strict';
import '../src/studio/state.js';
const api=globalThis.AgenticStudioState;

test('Studio invalid drafts preserve accepted and saved values until corrected, across categories and reset',()=>{
  const original=api.create({gap:16,radius:12});
  let state=api.edit(original,{key:'gap',value:100,valid:false});
  state=api.edit(state,{key:'radius',value:100,valid:false});
  assert.deepEqual(state.values,original.values);assert.deepEqual(state.saved,original.saved);
  assert.equal(api.canExport(state),false);
  state=api.category(state,'color');
  state=api.edit(state,{key:'gap',value:20,valid:true});
  assert.deepEqual(state.invalidKeys,['radius']);assert.equal(api.canExport(state),false);
  state=api.persist(state,true);
  assert.deepEqual(state.saved,{gap:20,radius:12});
  state=api.reset(state,{gap:16,radius:12});
  assert.equal(api.canExport(state),true);assert.deepEqual(state.values,original.values);
  assert.deepEqual(original,api.create({gap:16,radius:12}));
});

test('Studio failed persistence retains saved snapshot while valid preview remains exportable',()=>{
  const original=api.create({gap:16});
  const edited=api.edit(original,{key:'gap',value:20,valid:true});
  const state=api.persist(edited,false);
  assert.deepEqual(state.saved,{gap:16});assert.deepEqual(state.values,{gap:20});
  assert.equal(state.storageAvailable,false);assert.equal(api.canExport(state),true);
  assert.deepEqual(api.persist(state,true).saved,{gap:20});
});

test('Studio old clipboard completions cannot announce success or fallback after an edit or newer attempt',()=>{
  const first=api.beginCopy(api.create({gap:16}));
  const second=api.beginCopy(first.state);
  let state=api.finishCopy(second.state,second.ticket,'copied');
  assert.equal(state.notice,'copied');
  assert.equal(api.finishCopy(state,first.ticket,'fallback'),state);
  assert.equal(api.currentCopy(state,first.ticket),false);
  state=api.edit(state,{key:'gap',value:100,valid:false});
  assert.equal(state.notice,'none');
  assert.equal(api.finishCopy(state,second.ticket,'copied'),state);
  assert.equal(api.beginCopy(state).ticket,null);
  state=api.reset(state,{gap:16});
  assert.equal(api.finishCopy(state,second.ticket,'fallback'),state);
});
