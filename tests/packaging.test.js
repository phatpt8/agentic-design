import {test} from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFile} from 'node:fs/promises';

test('package archive includes built exports and excludes local planning and test artifacts',async()=>{
  const root=new URL('../',import.meta.url);
  const info=JSON.parse(execFileSync('npm',['pack','--dry-run','--json','--ignore-scripts'],{cwd:root,encoding:'utf8'}))[0];
  const entries=new Set(info.files.map(file=>file.path));
  const metadata=JSON.parse(await readFile(new URL('../package.json',import.meta.url),'utf8'));
  for(const entry of Object.values(metadata.exports)) {
    for(const target of typeof entry==='string' ? [entry] : Object.values(entry)) {
      assert.ok(entries.has(target.replace(/^\.\//,'')), `Missing package export ${target}`);
    }
  }
  for(const file of ['docs/foundation/README.md','docs/foundation/principles-and-platforms.md','docs/foundation/tokens.md','docs/accessibility/requirements.md','examples/media-annotation/index.html','examples/media-annotation/annotation.js','examples/media-annotation/sample.webm','examples/scenarios/index.html','examples/media-evaluation/fixture.svg','examples/media-evaluation/two-frame.gif','examples/secure-form/server.js','LICENSE']) assert.ok(entries.has(file),`Missing ${file}`);
  for(const path of entries) assert.doesNotMatch(path,/^(?:docs\/(?:superpowers|research|agents\/evidence)\/|tests\/|node_modules\/)/);
});
