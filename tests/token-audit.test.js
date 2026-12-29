import {test} from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync,spawnSync} from 'node:child_process';
import {findColorLiterals} from '../scripts/token-audit.js';

test('advisory token scan reports common literals with lines while ignoring comments and strings',()=>{
  const css='/* #abc\n rgb(1 2 3) */\n.a { color: #123456; background: rgb(1 2 3 / .5); content: "#fff"; }\n.b { color: var(--ad-color-text); border-color: oklch(0.5 0.1 30); }';
  assert.deepEqual(findColorLiterals(css),[{line:3,value:'#123456'},{line:3,value:'rgb(1 2 3 / .5)'},{line:4,value:'oklch(0.5 0.1 30)'}]);
  assert.deepEqual(findColorLiterals('.x { color: #abcdef00; }'),[{line:1,value:'#abcdef00'}]);
  assert.deepEqual(findColorLiterals('.x { color: #abc123; other: var(--color); }'),[{line:1,value:'#abc123'}]);
  const output=execFileSync(process.execPath,['scripts/token-audit.js','src/content/card.css'],{encoding:'utf8'});
  assert.match(output,/Advisory only/);
  const missing=spawnSync(process.execPath,['scripts/token-audit.js'],{encoding:'utf8'});
  assert.equal(missing.status,1);assert.match(missing.stderr,/Provide one or more/);
});
