import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,symlink,rm} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {dirname,join} from 'node:path';
import {tmpdir} from 'node:os';
import {checkParcelToolchain} from '../scripts/check-parcel-toolchain.js';

const require=createRequire(import.meta.url);
async function fixture(t,{core='2.16.4',cache=core,reporter='2.16.4',reporterRange='^2.16.4',delegatedRange='^2.16.4'}={}) {
  const root=await mkdtemp(join(tmpdir(),'gatsby-parcel-fixture-'));
  t.after(()=>rm(root,{recursive:true,force:true}));
  async function manifest(name,contents,nested='') {
    const dir=join(root,'node_modules',nested,name);
    await mkdir(dir,{recursive:true});
    await writeFile(join(dir,'package.json'),JSON.stringify({name,...contents}));
  }
  await writeFile(join(root,'package.json'),'{}');
  await manifest('gatsby',{version:'5.16.2'});
  await manifest('@parcel/core',{version:core,dependencies:{'@parcel/cache':core}});
  await manifest('@parcel/cache',{version:core});
  if(cache!==core) await manifest('@parcel/cache',{version:cache},'gatsby/node_modules');
  await manifest('gatsby-parcel-config',{version:'1.16.1',dependencies:{'@parcel/reporter-dev-server':reporter,'@parcel/namer-default':core}});
  await manifest('@parcel/reporter-dev-server',{version:reporter,engines:{parcel:reporterRange}});
  await manifest('@parcel/namer-default',{version:core,engines:{parcel:'2.x'}});
  await manifest('@gatsbyjs/parcel-namer-relative-to-cwd',{version:'2.16.1',engines:{parcel:'2.x'}});
  await manifest('@parcel/namer-default',{version:core,engines:{parcel:delegatedRange}},'@gatsbyjs/parcel-namer-relative-to-cwd/node_modules');
  // Use Gatsby's real semver implementation; the fixture only changes package
  // layout/manifests, not compatibility matching or the guard's decision logic.
  const gatsbyRequire=createRequire(require.resolve('gatsby/package.json'));
  await symlink(dirname(gatsbyRequire.resolve('semver/package.json')),join(root,'node_modules','semver'),'dir');
  return root;
}

test('Gatsby resolves a compatible installed Parcel toolchain with the patched reporter',()=>{
  const checked=checkParcelToolchain();
  assert.ok(checked.plugins.length>=12);
  assert.equal(checked.cacheVersion,checked.coreVersion);
  assert.ok(checked.plugins.some(plugin=>plugin.scope==='Gatsby relative-path namer'));
});

test('guard rejects the original newer-reporter/older-core mismatch before Gatsby can recover silently',async t=>{
  const root=await fixture(t,{core:'2.8.3'});
  assert.throws(()=>checkParcelToolchain(root),/@parcel\/reporter-dev-server 2\.16\.4.*requires Parcel \^2\.16\.4.*@parcel\/core 2\.8\.3/);
});

test('guard follows nested Gatsby namer dependencies rather than checking only hoisted plugins',async t=>{
  const root=await fixture(t,{delegatedRange:'^3.0.0'});
  assert.throws(()=>checkParcelToolchain(root),/Gatsby relative-path namer.*@parcel\/namer-default.*requires Parcel \^3\.0\.0/);
});

test('guard checks a Studio-local Gatsby install that shadows the compatible root toolchain',async t=>{
  const root=await fixture(t);
  const nested={
    gatsby:{version:'5.16.2'},
    '@parcel/core':{version:'2.8.3',dependencies:{'@parcel/cache':'2.8.3'}},
    '@parcel/cache':{version:'2.8.3'},
  };
  for (const [name,manifest] of Object.entries(nested)) {
    const dir=join(root,'studio/node_modules',name);
    await mkdir(dir,{recursive:true});
    await writeFile(join(dir,'package.json'),JSON.stringify({name,...manifest}));
  }
  assert.throws(()=>checkParcelToolchain(root),/@parcel\/reporter-dev-server 2\.16\.4.*@parcel\/core 2\.8\.3/);
});

test('guard rejects incompatible cache objects passed by Gatsby to Parcel',async t=>{
  const root=await fixture(t,{cache:'2.8.3'});
  assert.throws(()=>checkParcelToolchain(root),/@parcel\/cache 2\.8\.3.*@parcel\/core 2\.16\.4.*cache 2\.16\.4/);
});

test('compatibility cannot be restored by downgrading the security-patched reporter',async t=>{
  const root=await fixture(t,{core:'2.8.3',reporter:'2.8.3',reporterRange:'^2.8.3',delegatedRange:'^2.8.3'});
  assert.throws(()=>checkParcelToolchain(root),/GHSA-qm9p-f9j5-w83w/);
});
