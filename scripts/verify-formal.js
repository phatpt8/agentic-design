import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {mkdtemp,readFile,readdir,rm,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {tlcJar,verifyTlc} from './setup-tlc.js';
import {checkHarnessConformance} from '../formal/harness-conformance.js';
import {tokenCases,checkTokenConformance,checkJavaScriptNumbers} from '../formal/token-conformance.js';

const root = fileURLToPath(new URL('../',import.meta.url));
const leanDir = join(root,'formal/lean');
const java = process.env.JAVA || 'java';
const lake = process.env.LAKE || 'lake';
const jar = process.env.TLA2TOOLS_JAR ? resolve(process.env.TLA2TOOLS_JAR) : tlcJar;
function run(command,args,options={}) {
  const result = spawnSync(command,args,{cwd:root,encoding:'utf8',timeout:120000,maxBuffer:16*1024*1024,...options});
  if (result.error) throw new Error(`Cannot run ${command}: ${result.error.message}`,{cause:result.error});
  return result;
}
function passed(result,label) {
  assert.equal(result.status,0,`${label}\n${result.stdout}\n${result.stderr}`);
  return result.stdout;
}

const temporary = await mkdtemp(join(tmpdir(),'agentic-formal-'));
try {
  verifyTlc(await readFile(jar));
  const tlc = (config,...extra) => run(java,['-XX:+UseParallelGC','-Xmx512m','-cp',jar,'tlc2.TLC',
    '-workers','1','-noGenerateSpecTE','-metadir',join(temporary,config),
    '-config',`${config}.cfg`,...extra,'Harness.tla'],{cwd:join(root,'formal/tla')});
  let fullStates;
  for (const config of ['Harness.small','Harness']) {
    const output = passed(tlc(config,...(config==='Harness' ? ['-dump',join(temporary,'states')] : [])),config);
    assert.match(output,/Model checking completed\. No error has been found/);
    if (config==='Harness') fullStates = Number(output.match(/(\d+) distinct states found/)?.[1]);
    console.log(output.split('\n').filter(line=>/states generated|distinct states found|queue/.test(line)).join('\n'));
  }
  const negative = tlc('Harness.legacy');
  assert.equal(negative.status,12,`Legacy guard must violate an invariant, not fail to start:\n${negative.stdout}\n${negative.stderr}`);
  assert.match(negative.stdout,/Invariant TurnBudget is violated/);
  console.log('TLC negative control: historical guard violates TurnBudget as expected');
  const harness = await checkHarnessConformance(await readFile(join(temporary,'states.dump'),'utf8'));
  assert.equal(harness.states,fullStates,'Replay must cover the complete TLC state dump');
  console.log(`JavaScript/TLC conformance: ${harness.witnesses} transition witnesses across ${harness.states} model states`);

  const version = passed(run(lake,['env','lean','--version'],{cwd:leanDir}),'Lean version');
  assert.match(version,/version 4\.19\.0[, )]/);
  passed(run(lake,['build'],{cwd:leanDir}),'Lean build');
  let declarations = 0;
  for (const file of (await readdir(join(leanDir,'AgenticDesign'))).filter(name=>name.endsWith('.lean')).sort()) {
    const relative = `AgenticDesign/${file}`;
    const source = await readFile(join(leanDir,relative),'utf8');
    const names = [...source.matchAll(/^theorem (\w+)/gm)].map(match=>match[1]);
    assert.ok(names.length,`No theorems checked in ${file}`);
    const output = passed(run(lake,['env','lean','-DwarningAsError=true',relative],{cwd:leanDir}),relative);
    const audits = [...output.matchAll(/'([^']+)' (?:does not depend on any axioms|depends on axioms: \[([^\]]*)\])/g)];
    assert.equal(audits.length,names.length,`Every theorem in ${file} must print its axiom dependencies`);
    for (const name of names) {
      const audit = audits.find(match=>match[1]===`AgenticDesign.${name}`);
      assert.ok(audit,`Missing axiom audit: ${name}`);
      for (const axiom of (audit[2]||'').split(',').map(value=>value.trim()).filter(Boolean)) {
        assert.ok(['propext','Quot.sound','Classical.choice'].includes(axiom),`Unapproved axiom in ${name}: ${axiom}`);
      }
    }
    declarations += names.length;
  }
  const falseClaim = join(temporary,'FalseClaim.lean');
  await writeFile(falseClaim,'import AgenticDesign\nopen AgenticDesign\nexample : normalizeNumeric .gap 33 = 33 := by decide\n');
  const rejected = run(lake,['env','lean',falseClaim],{cwd:leanDir});
  assert.equal(rejected.status,1,`Lean must reject the false normalization claim:\n${rejected.stdout}\n${rejected.stderr}`);
  assert.match(rejected.stdout,/tactic 'decide' proved that the proposition/);
  console.log(`Lean: ${declarations} kernel-checked theorems; axiom allowlist passed; false-claim control rejected`);

  const cases = tokenCases();
  const output = passed(run(lake,['env','lean','--run','Main.lean'],{
    cwd:leanDir,input:cases.map(value=>JSON.stringify(value)).join('\n')+'\n',
  }),'Lean differential oracle');
  console.log(`JavaScript/Lean conformance: ${checkTokenConformance(cases,output)} token cases`);
  checkJavaScriptNumbers();
  console.log('JavaScript-only non-finite/fractional number regressions passed');
  console.log('Formal checks passed. Scope and refinement limits: formal/README.md');
} finally {
  await rm(temporary,{recursive:true,force:true});
}
