import {access, mkdir, mkdtemp, readFile, rm, writeFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

// A fresh local installation checks the package artifact, not a sibling checkout.
const root=fileURLToPath(new URL('../',import.meta.url));
const npm=(args,cwd=root)=>execFileSync('npm',args,{cwd,encoding:'utf8',stdio:['ignore','pipe','pipe']});
const args=process.argv.slice(2);
if (args.length && (args.length !== 2 || args[0] !== '--from')) { console.error('Usage: npm run check:consumer -- [--from /absolute/path/to/previous.tgz]'); process.exitCode=2; }
else {
const dir=await mkdtemp(join(tmpdir(),'agentic-consumer-'));
try {
  const metadata=JSON.parse(await readFile(join(root,'package.json'),'utf8'));
  const tarball=JSON.parse(npm(['pack','--json','--ignore-scripts','--pack-destination',dir]))[0].filename;
  const fixture=join(dir,'consumer');
  await mkdir(fixture);
  await writeFile(join(fixture,'package.json'),JSON.stringify({name:'agentic-consumer-fixture',private:true,type:'module'}));
  const versions=metadata.devDependencies;
  // Offline avoids an implicit network or registry dependency; an empty cache is a reported prerequisite failure.
  const previous=args.length ? resolve(args[1]) : null;
  if (previous) await access(previous);
  const install=(archive,includeTools=false)=>npm(['install','--offline','--ignore-scripts','--no-audit','--no-fund','--strict-peer-deps',archive,...(includeTools ? [`react@${versions.react}`,`react-dom@${versions['react-dom']}`,`typescript@${versions.typescript}`,`@types/react@${versions['@types/react']}`,`@types/react-dom@${versions['@types/react-dom']}`] : [])],fixture);
  install(previous || join(dir,tarball),true);
  await writeFile(join(fixture,'consumer.tsx'),`import { Button, Select } from 'agentic-design/inputs';\nimport { Main } from 'agentic-design/layout';\nimport { createRef } from 'react';\nconst ref = createRef<HTMLButtonElement>();\nexport const sample = <Main><h1>Projects</h1><label htmlFor="format">Format</label><Select id="format" name="format" defaultValue="text"><option value="text">Text</option></Select><Button ref={ref} type="submit">Save</Button></Main>;\n`);
  await writeFile(join(fixture,'tsconfig.json'),JSON.stringify({compilerOptions:{strict:true,noEmit:true,jsx:'react-jsx',target:'ES2022',module:'NodeNext',moduleResolution:'NodeNext',skipLibCheck:false},include:['consumer.tsx']}));
  await writeFile(join(fixture,'smoke.mjs'),`import {createElement} from 'react';\nimport {renderToStaticMarkup} from 'react-dom/server';\nimport {Button,Select} from 'agentic-design/inputs';\nimport {Main} from 'agentic-design/layout';\nimport {readFileSync} from 'node:fs';\nimport {createRequire} from 'node:module';\nimport assert from 'node:assert/strict';\nconst require=createRequire(import.meta.url);\nconst html=renderToStaticMarkup(createElement(Main,null,createElement(Select,{name:'format',defaultValue:'text'},createElement('option',{value:'text'},'Text')),createElement(Button,{type:'submit'},'Save')));\nassert.match(html,/<main/);assert.match(html,/<select/);assert.match(html,/<button[^>]*type="submit"/);\nassert.match(readFileSync(require.resolve('agentic-design/controls.css'),'utf8'),/\\.ad-button/);\n`);
  async function check(stage) {
    execFileSync(process.execPath,[join(fixture,'node_modules/typescript/bin/tsc'),'-p','tsconfig.json'],{cwd:fixture,stdio:'pipe'});
    execFileSync(process.execPath,['smoke.mjs'],{cwd:fixture,stdio:'pipe'});
    const installed=JSON.parse(await readFile(join(fixture,'node_modules/agentic-design/package.json'),'utf8')).version;
    console.log(`PASS ${stage}: agentic-design@${installed}; strict TypeScript, React server rendering, and CSS export.`);
  }
  await check(previous ? 'before upgrade' : 'clean install');
  if (previous) {install(join(dir,tarball));await check('after upgrade');}
  const react=JSON.parse(await readFile(join(fixture,'node_modules/react/package.json'),'utf8')).version;
  const typescript=JSON.parse(await readFile(join(fixture,'node_modules/typescript/package.json'),'utf8')).version;
  console.log(`Environment: Node ${process.version}; React ${react}; TypeScript ${typescript}. One offline local profile; not a published compatibility matrix.`);

} catch(error) {
  const detail=error.stderr?.toString().trim() || error.message;
  console.error(`FAIL: clean consumer check did not complete. ${detail}`);
  process.exitCode=1;
} finally { await rm(dir,{recursive:true,force:true}); }

}
