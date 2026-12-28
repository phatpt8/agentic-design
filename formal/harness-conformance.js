import assert from 'node:assert/strict';
import {createSession, advance} from '../src/harness/index.js';

const responses = {
  question:{kind:'question',question:'Which endpoint?'},
  result:{kind:'result',summary:'Example',html:'<main>Example</main>',css:'',js:'',limitations:[]},
  blocked:{kind:'blocked',reason:'A required capability is unavailable.'},
};

// Parse only the closed data grammar emitted by Harness.tla. Never evaluate it.
function parseRecord(text) {
  return JSON.parse(text.replace(/(\w+)\s*\|->/g,'"$1":')
    .replace(/<</g,'[').replace(/>>/g,']').replace(/\bTRUE\b/g,'true')
    .replace(/\bFALSE\b/g,'false').replace(/^\[/,'{').replace(/\]$/,'}'));
}
function projection(session,turns,foundation) {
  assert.deepEqual(session.foundation,foundation);
  return {status:session.status,messages:session.messages.map(message=>message.role),turns,
    question:session.question !== undefined,result:session.result !== undefined,
    reason:session.reason !== undefined,checks:session.checks ?? 'unset',foundation:'original'};
}

export async function checkHarnessConformance(dump) {
  const states = dump.split(/^State \d+:\s*$/m).slice(1);
  assert.ok(states.length > 100,'Expected the complete 20-turn model, not an empty/small dump');
  const representatives = new Map();
  async function representative(model) {
    const key = JSON.stringify(model);
    if (representatives.has(key)) return structuredClone(representatives.get(key));
    let session = createSession({goal:'Build a form',guidance:'Use semantic HTML.'});
    const foundation = structuredClone(session.foundation);
    for (let turn=0;turn<model.turns;turn++) {
      const last = turn === model.turns - 1;
      const kind = last ? {'awaiting-answer':'question',generated:'result',blocked:'blocked'}[model.status]
        : model.checks === 'not-run' && turn === 0 ? 'result' : 'question';
      session = await advance(session,{complete:async()=>structuredClone(responses[kind])},turn===0 ? undefined : 'An answer');
    }
    assert.deepEqual(projection(session,model.turns,foundation),model,'Representative is reachable through the actual API');
    representatives.set(key,structuredClone(session));
    return session;
  }
  let witnesses = 0;
  for (const text of states) {
    const currentText = text.match(/\/\\ session = (\[[\s\S]*?\])/)?.[1];
    const previousText = text.match(/\/\\ previous = (\[[\s\S]*?\])/)?.[1];
    const answerKind = text.match(/\/\\ lastAnswer = "([^"]+)"/)?.[1];
    const outcome = text.match(/\/\\ lastOutcome = "([^"]+)"/)?.[1];
    assert.ok(currentText && previousText && answerKind && outcome,'Unexpected TLC dump syntax');
    const expected = parseRecord(currentText);
    const before = parseRecord(previousText);
    if (outcome === 'initial') {
      await representative(expected);
      continue;
    }
    const session = await representative(before);
    const unchanged = structuredClone(session);
    let calls = 0;
    const adapter = {async complete(request) {
      calls++;
      // A caller-provided adapter may mutate its request copy without aliasing the session.
      request.foundation.values.gap = 999;
      if (request.messages[0]) request.messages[0].content.kind = 'mutated';
      request.messages.length = 0;
      if (outcome === 'adapter-error') throw new Error('Provider failed');
      if (outcome === 'invalid-response') return {kind:'unknown'};
      return structuredClone(responses[outcome]);
    }};
    const answer = {absent:undefined,valid:'An answer',invalid:'   '}[answerKind];
    let actual = session;
    if (Object.hasOwn(responses,outcome)) {
      actual = await advance(session,adapter,answer);
      assert.equal(calls,1);
      assert.notEqual(actual,session);
    } else {
      await assert.rejects(()=>advance(session,adapter,answer));
      assert.equal(calls,outcome === 'rejected' ? 0 : 1);
    }
    assert.deepEqual(session,unchanged,'advance must preserve its source session');
    for (const key of ['goal','guidance','foundation','theme','foundationCss']) {
      assert.deepEqual(actual[key],unchanged[key],`advance must preserve ${key}`);
    }
    assert.deepEqual(projection(actual,expected.turns,unchanged.foundation),expected,
      `JavaScript diverged from TLC: ${JSON.stringify({before,answerKind,outcome})}`);
    witnesses++;
  }
  return {states:states.length,witnesses};
}
