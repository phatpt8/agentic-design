import test from 'node:test';
import assert from 'node:assert/strict';
import {validateSettings,sameSettings} from '../src/patterns/settings-form/model.js';

const valid = {displayName:'Alex Morgan',email:'alex@example.com',notifications:true};
test('settings normalize supported strings without mutating the draft',() => {
  const draft=Object.freeze({...valid,displayName:'  Alex Morgan  ',email:' alex@example.com '});
  assert.deepEqual(validateSettings(draft),{values:valid,errors:{}});
  assert.equal(draft.displayName,'  Alex Morgan  ');
});
test('settings enforce the same required, type and basic email rules at either boundary',() => {
  for(const input of [null,[],{},{...valid,notifications:'false'},{...valid,displayName:42},{...valid,displayName:'Alex\nMorgan'},{...valid,email:'a\u0000@b'},{...valid,email:'a@@b'},{...valid,email:'a b@example.com'},{...valid,email:'x'.repeat(253)+'@b'},{...valid,tenant:'unexpected'}]) {
    assert.ok(Object.keys(validateSettings(input).errors).length,JSON.stringify(input));
  }
  assert.deepEqual(validateSettings({...valid,email:'a@b'}).errors,{});
  assert.equal(validateSettings({...valid,displayName:'   '}).errors.displayName,'Enter a display name.');
});
test('display-name limit counts Unicode code points, not UTF-16 units',() => {
  assert.deepEqual(validateSettings({...valid,displayName:'😀'.repeat(80)}).errors,{});
  assert.equal(validateSettings({...valid,displayName:'😀'.repeat(81)}).errors.displayName,'Use 80 characters or fewer.');
});
test('draft equality includes all editable values without normalizing away unsaved edits',() => {
  assert.equal(sameSettings(valid,{...valid}),true);
  for(const changed of [{displayName:' Alex Morgan'},{email:'other@example.com'},{notifications:false}]) assert.equal(sameSettings(valid,{...valid,...changed}),false);
});
