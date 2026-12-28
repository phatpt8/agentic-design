import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const root=fileURLToPath(new URL('../',import.meta.url));
const readManifest=file=>JSON.parse(readFileSync(file,'utf8'));

/** Inspect the packages Gatsby actually resolves, including nested overrides.
 * Parcel internals have independent version lines, so only declared plugin
 * engine ranges and the cache API Gatsby passes to core are constrained here. */
export function checkParcelToolchain(projectRoot=root) {
  // Gatsby CLI resolves its command from the Studio working directory. Anchor
  // there too, allowing Node's normal parent lookup for root-only installs.
  const project=createRequire(resolve(projectRoot,'studio/package.json'));
  const gatsbyFile=project.resolve('gatsby/package.json');
  const gatsby=createRequire(gatsbyFile);
  const semver=gatsby('semver');
  const coreFile=gatsby.resolve('@parcel/core/package.json');
  const core=readManifest(coreFile);
  const coreRequire=createRequire(coreFile);
  const cache=readManifest(gatsby.resolve('@parcel/cache/package.json'));
  const coreCache=readManifest(coreRequire.resolve('@parcel/cache/package.json'));
  const requiredCache=core.dependencies?.['@parcel/cache'];
  if (!requiredCache || !semver.satisfies(cache.version,requiredCache) || cache.version!==coreCache.version) {
    throw new Error(`Gatsby resolves @parcel/cache ${cache.version}, but @parcel/core ${core.version} requires ${requiredCache || 'a declared cache dependency'} and resolves cache ${coreCache.version}. Align Gatsby's core/cache overrides.`);
  }
  const configFile=gatsby.resolve('gatsby-parcel-config/package.json');
  const config=readManifest(configFile);
  const configRequire=createRequire(configFile);
  const plugins=[];
  function checkPlugin(requireFrom,name,scope) {
    const file=requireFrom.resolve(`${name}/package.json`);
    const plugin=readManifest(file);
    const range=plugin.engines?.parcel;
    if (!range || !semver.satisfies(core.version,range)) {
      throw new Error(`${scope} resolves ${name} ${plugin.version}, which requires Parcel ${range || '(missing engines.parcel)'}, but Gatsby resolves @parcel/core ${core.version}. Align the Parcel toolchain; do not suppress this diagnostic or downgrade the patched reporter.`);
    }
    plugins.push({name,version:plugin.version,range,scope});
    return {file,plugin};
  }
  // The declared config dependencies are the installed plugin set. Its JSON
  // also contains a dormant *.ts packager not shipped by Gatsby's configuration.
  for (const name of Object.keys(config.dependencies || {}).filter(name=>name.startsWith('@parcel/'))) {
    checkPlugin(configRequire,name,'gatsby-parcel-config');
  }
  const namer=checkPlugin(configRequire,'@gatsbyjs/parcel-namer-relative-to-cwd','gatsby-parcel-config');
  checkPlugin(createRequire(namer.file),'@parcel/namer-default','Gatsby relative-path namer');
  const reporter=plugins.find(plugin=>plugin.name==='@parcel/reporter-dev-server');
  if (!reporter || !semver.gte(reporter.version,'2.16.4')) {
    throw new Error(`@parcel/reporter-dev-server must remain at 2.16.4 or newer for GHSA-qm9p-f9j5-w83w; resolved ${reporter?.version || 'no reporter'}. Align compatible packages instead of removing the security override.`);
  }
  return {coreVersion:core.version,cacheVersion:cache.version,reporterVersion:reporter.version,plugins};
}

if (process.argv[1] && fileURLToPath(import.meta.url)===resolve(process.argv[1])) {
  try {
    const checked=checkParcelToolchain(process.argv[2] ? resolve(process.argv[2]) : root);
    console.log(`Gatsby Parcel ${checked.coreVersion}: ${checked.plugins.length} compatible plugin resolutions, cache ${checked.cacheVersion}, patched reporter ${checked.reporterVersion}.`);
  } catch (error) {
    console.error(`Parcel toolchain check failed: ${error.message}`);
    process.exitCode=1;
  }
}
