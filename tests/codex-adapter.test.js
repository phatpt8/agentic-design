import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp, writeFile, chmod, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createCodexAdapter} from '../scripts/codex-adapter.js';

async function executable(source) {
  const dir = await mkdtemp(join(tmpdir(), 'agentic-codex-test-'));
  const path = join(dir, 'codex');
  await writeFile(path, `#!/usr/bin/env node\n${source}`);
  await chmod(path, 0o700);
  return {dir, path};
}

test('Codex adapter sends context on stdin and returns the final event', async () => {
  const fake = await executable(`
    let input = '';
    process.stdin.on('data', chunk => input += chunk);
    process.stdin.on('end', () => {
      const args = process.argv.slice(2);
      if (!args.includes('--ephemeral') || !args.includes('read-only') || !args.includes('--no-subagents') || !input.includes('My goal')) process.exit(2);
      console.log(JSON.stringify({type:'item.completed', item:{type:'agent_message', phase:'final_answer', text:JSON.stringify({kind:'question',question:'What is the label?'})}}));
      console.log(JSON.stringify({type:'turn.completed'}));
    });`);
  try {
    const response = await createCodexAdapter({command: fake.path}).complete({goal: 'My goal'});
    assert.deepEqual(JSON.parse(response), {kind:'question', question:'What is the label?'});
  } finally { await rm(fake.dir, {recursive:true, force:true}); }
});

test('Codex adapter reports a failed process without falling back', async () => {
  const fake = await executable('process.exit(3);');
  try {
    await assert.rejects(createCodexAdapter({command:fake.path}).complete({}), /Codex failed \(exit 3\)/);
  } finally { await rm(fake.dir, {recursive:true, force:true}); }
});

test('Codex adapter rejects incomplete output and timeouts', async () => {
  const incomplete = await executable("console.log('{}');");
  const slow = await executable('setTimeout(() => {}, 5000);');
  try {
    await assert.rejects(createCodexAdapter({command:incomplete.path}).complete({}), /incomplete or invalid/);
    await assert.rejects(createCodexAdapter({command:slow.path, timeoutMs:50}).complete({}), /timed out/);
  } finally {
    await rm(incomplete.dir, {recursive:true, force:true});
    await rm(slow.dir, {recursive:true, force:true});
  }
});
