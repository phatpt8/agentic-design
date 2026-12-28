import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {mkdtemp,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';

test('Gatsby compiles a typed config through its installed Parcel pipeline',async()=>{
  const site=await mkdtemp(join(tmpdir(),'agentic-parcel-compile-'));
  try {
    await writeFile(join(site,'package.json'),JSON.stringify({name:'parcel-regression-fixture',private:true}));
    await writeFile(join(site,'fixture.ts'),'export const title: string = "Parcel pipeline smoke";\n');
    await writeFile(join(site,'gatsby-config.ts'),
      'import {title} from "./fixture";\nconst config: {siteMetadata: {title: string}} = {siteMetadata: {title}};\nexport default config;\n');
    // Gatsby normally isolates this compiler in a worker. Use a child process
    // so Parcel's worker/cache lifetime cannot leak into the Node test runner.
    const source=`
      const {createRequire}=require('node:module');
      const path=require('node:path');
      const assert=require('node:assert/strict');
      const studioRequire=createRequire(process.argv[1]);
      const gatsbyRequire=createRequire(studioRequire.resolve('gatsby/package.json'));
      const {runParcel}=gatsbyRequire('./dist/utils/parcel/compile-gatsby-files.js');
      runParcel(process.cwd()).then(bundles=>{
        const bundle=bundles.find(item=>item.mainEntryPath===path.join(process.cwd(),'gatsby-config.ts'));
        assert.ok(bundle,'Expected a compiled gatsby-config.ts bundle');
        assert.ok(bundle.filePath.startsWith(path.join(process.cwd(),'.cache','compiled')+path.sep));
        assert.match(bundle.filePath,/\\.js$/);
        const compiled=require(bundle.filePath);
        assert.equal((compiled.default??compiled).siteMetadata.title,'Parcel pipeline smoke');
        console.log('Typed Gatsby config compiled and loaded successfully');
        process.exit(0);
      }).catch(error=>{console.error(error);process.exit(1);});
    `;
    const result=spawnSync(process.execPath,['-e',source,fileURLToPath(new URL('../studio/package.json',import.meta.url))],{
      cwd:site,env:{...process.env,PARCEL_WORKERS:'1'},encoding:'utf8',timeout:60000,maxBuffer:2*1024*1024,
    });
    assert.ifError(result.error);
    assert.equal(result.status,0,`${result.stdout}\n${result.stderr}`);
    assert.match(result.stdout,/Typed Gatsby config compiled and loaded successfully/);
    assert.doesNotMatch(result.stdout+result.stderr,/not compatible with the current version of Parcel|ThrowableDiagnostic/);
  } finally {
    await rm(site,{recursive:true,force:true});
  }
});
