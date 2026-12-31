import {readFile, writeFile, mkdir, copyFile, rm} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {dirname, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {loadComponentCatalog, renderComponentLibrary} from './component-library.js';

// Reuse the authored Studio markup and token defaults as the single source.
let html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
html = html.slice(html.indexOf('<body>') + 6, html.lastIndexOf('<script src="src/tokens.js"'));
html = html.replace(/<!-- no-js-start -->[\s\S]*?<!-- no-js-end -->/, '<!-- no-js-start --><p>Custom configuration requires JavaScript on this static site. Default values and downloads are available below.</p><!-- no-js-end -->');
html = html.replace('<button type="submit">Update theme</button>', '<button type="submit" disabled>Update theme</button>');
html = html.replace('<div id="theme">', '<div id="theme"><noscript><style>#theme form { display: none; }</style><p>Editing theme values requires JavaScript on this static site. Default theme downloads remain available.</p></noscript>');
await mkdir(new URL('../studio/src/generated/', import.meta.url), {recursive:true});
await writeFile(new URL('../studio/src/generated/studio.json', import.meta.url), JSON.stringify(html));
// Publish only tracked documentation, never local planning or generated files.
const root = fileURLToPath(new URL('../', import.meta.url));
const destination = resolve(root, 'studio/static/docs');
await rm(destination, {recursive:true, force:true});
for (const file of execFileSync('git', ['ls-files', '-z', '--', 'docs'], {cwd:root, encoding:'utf8'}).split('\0').filter(Boolean)) {
  const target = resolve(destination, file.slice('docs/'.length));
  await mkdir(dirname(target), {recursive:true});
  await copyFile(resolve(root, file), target);
}

// Produce static component documents so navigation also works without JavaScript.
const catalog = await loadComponentCatalog();
const componentRoot = resolve(root, 'studio/static/components');
await rm(componentRoot, {recursive:true, force:true});
await mkdir(componentRoot, {recursive:true});
await writeFile(resolve(componentRoot, 'index.html'), renderComponentLibrary(catalog));
for (const component of catalog.flatMap(category => category.components)) {
  const directory = resolve(componentRoot, component.slug);
  await mkdir(directory, {recursive:true});
  await writeFile(resolve(directory, 'index.html'), renderComponentLibrary(catalog, component.slug));
}
await mkdir(resolve(root, 'studio/static/src/inputs'), {recursive:true});
await mkdir(resolve(root, 'studio/static/src/content'), {recursive:true});
await mkdir(resolve(root, 'studio/static/src/navigation'), {recursive:true});
await mkdir(resolve(root, 'studio/static/src/layout'), {recursive:true});
for (const file of ['styles.css', 'component-library.js', 'src/tokens.js', 'src/inputs/controls.css', 'src/content/section.css', 'src/content/heading.css', 'src/content/figure.css', 'src/content/video.css', 'src/content/canvas.css', 'src/content/card.css', 'src/content/background.css', 'src/navigation/navigation.css', 'src/navigation/breadcrumbs.css', 'src/navigation/skip-link.css', 'src/navigation/header.css', 'src/navigation/footer.css', 'src/layout/main.css', 'src/layout/content-section.css', 'src/layout/aside.css']) {
  await copyFile(resolve(root, file), resolve(root, 'studio/static', file));
}

// Ship only the small public media evaluation fixtures referenced by the guides.
const mediaFixtures = ['preview.html', 'fixture.svg', 'two-frame.gif', 'gif-metadata.mjs'];
const mediaDestination = resolve(root, 'studio/static/examples/media-evaluation');
await mkdir(mediaDestination, {recursive:true});
for (const file of mediaFixtures) {
  await copyFile(resolve(root, 'examples/media-evaluation', file), resolve(mediaDestination, file));
}

// The scenario guide links to this standalone, non-networked fixture.
await mkdir(resolve(root, 'studio/static/examples/scenarios'), {recursive:true});
await copyFile(resolve(root, 'examples/scenarios/index.html'), resolve(root, 'studio/static/examples/scenarios/index.html'));

const annotationDestination = resolve(root, 'studio/static/examples/media-annotation');
await mkdir(annotationDestination, {recursive:true});
for (const file of ['index.html', 'annotation.js', 'sample.webm']) await copyFile(resolve(root, 'examples/media-annotation', file), resolve(annotationDestination, file));
