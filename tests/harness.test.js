import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createSession, advance} from '../src/harness/index.js';
import {loadFoundationGuidance} from '../src/harness/context.js';

test('loads foundation guidance and carries chosen tokens through a focused question and result', async () => {
  const guidance = await loadFoundationGuidance();
  assert.match(guidance,/Token architecture/);
  const initial = createSession({goal:'Create a contact form',guidance,foundation:{accent:'#aabbcc'}});
  const requests=[];
  const adapter={async complete(request) {
    requests.push(request);
    if (requests.length===1) return JSON.stringify({kind:'question',question:'Where should the form submit?'});
    return {kind:'result',summary:'A native form',html:'<form action="/contact" method="post"><button>Send</button></form>',css:'',js:'',limitations:['Server validation is required.']};
  }};
  const asked = await advance(initial,adapter);
  assert.equal(asked.status,'awaiting-answer');assert.equal(initial.messages.length,0);
  assert.match(requests[0].foundation.css,/--ad-color-primary: #aabbcc/);
  assert.match(requests[0].instructions,/semantic HTML/);
  const completed = await advance(asked,adapter,'POST to /contact');
  assert.equal(completed.status,'generated');assert.equal(completed.checks,'not-run');assert.equal(completed.result.js,'');
  assert.deepEqual(requests[1].messages.at(-1),{role:'user',content:'POST to /contact'});
  await assert.rejects(()=>advance(completed,adapter),/answer is required/i);
});

test('requires explicit valid input and rejects unsafe silent normalization', () => {
  assert.throws(()=>createSession({goal:' ',guidance:'foundation'}),/Goal/);
  assert.throws(()=>createSession({goal:'Form'}),/Foundation guidance/);
  assert.throws(()=>createSession({goal:'Form',guidance:'foundation',foundation:{accent:'not-a-color'}}),/Invalid foundation/);
  assert.throws(()=>createSession({goal:'Form',guidance:'foundation',theme:{breakpoints:{md:-1}}}),/Invalid theme/);
});

test('rejects invalid provider output without changing the prior session', async () => {
  const initial=createSession({goal:'Form',guidance:'foundation'});
  await assert.rejects(()=>advance(initial,{}),/model adapter/);
  await assert.rejects(()=>advance(initial,{complete:async()=>'{bad'}),/valid JSON/);
  await assert.rejects(()=>advance(initial,{complete:async()=>({kind:'result',summary:'done',html:'',css:'',js:'',limitations:[]})}),/HTML/);
  assert.deepEqual(initial.messages,[]);assert.equal(initial.status,'ready');
});

test('allows exactly twenty successful turns and rejects the next before calling the adapter', async () => {
  let calls = 0;
  const adapter = {async complete() {
    calls++;
    return {kind:'question',question:'What else is required?'};
  }};
  let session = createSession({goal:'Form',guidance:'foundation'});
  for (let turn = 0; turn < 20; turn++) {
    session = await advance(session,adapter,turn === 0 ? undefined : 'Continue');
    assert.equal(session.messages.length,2 * (turn + 1) - 1);
  }
  const previous = structuredClone(session);
  await assert.rejects(() => advance(session,adapter,'Continue'),/Conversation limit reached/);
  assert.equal(calls,20);
  assert.deepEqual(session,previous);
});

test('CLI asks for a goal and adapter question, then prints unverified generated output', async () => {
  const {spawnSync}=await import('node:child_process');
  const run=spawnSync(process.execPath,['scripts/harness.js','--adapter','tests/fixtures/harness-adapter.mjs'],{cwd:new URL('..',import.meta.url),input:'A contact form\n/contact\n',encoding:'utf8',timeout:10000});
  assert.equal(run.status,0,run.stderr);
  assert.match(run.stdout,/What would you like to build/);
  assert.match(run.stdout,/Where should the form submit/);
  assert.match(run.stdout,/--- HTML ---[\s\S]*action="\/contact"/);
  assert.match(run.stdout,/--- FOUNDATION CSS ---[\s\S]*--ad-color-surface:/);
  assert.match(run.stdout,/Checks: not run/);
});

test('CLI does not select or contact a model without an adapter', async () => {
  const {spawnSync}=await import('node:child_process');
  const run=spawnSync(process.execPath,['scripts/harness.js'],{cwd:new URL('..',import.meta.url),encoding:'utf8',timeout:10000});
  assert.equal(run.status,2);assert.match(run.stderr,/explicit --adapter is required/);
});
