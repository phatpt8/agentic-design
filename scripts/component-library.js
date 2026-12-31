import {readFile} from 'node:fs/promises';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {Marked, Renderer} from 'marked';

const root = fileURLToPath(new URL('../', import.meta.url));
// GitHub Pages caches static files; content-addressed queries prevent stale styles or scripts.
const assets = ['styles.css', 'src/inputs/controls.css', 'src/content/section.css', 'src/content/heading.css', 'src/content/figure.css', 'src/content/video.css', 'src/content/canvas.css', 'src/content/card.css', 'src/content/background.css', 'src/navigation/navigation.css', 'src/navigation/breadcrumbs.css', 'src/navigation/skip-link.css', 'src/navigation/header.css', 'src/navigation/footer.css', 'src/layout/main.css', 'src/layout/content-section.css', 'src/layout/aside.css', 'src/tokens.js', 'component-library.js'];
const assetVersion = createHash('sha256');
for (const file of assets) assetVersion.update(readFileSync(path.join(root, file)));
const assetQuery = `?v=${assetVersion.digest('hex').slice(0, 12)}`;
const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const slugFor = file => file.replace(/^docs\/components\//,'').replace(/\.md$/,'').replaceAll('/','-');
const headingSlug = text => String(text).toLowerCase().replace(/[`*_~]/g,'').replace(/[^\p{L}\p{N}\s-]/gu,'').trim().replace(/\s+/g,'-');
async function readComponent(file) {
  if (!file.startsWith('docs/components/') || !file.endsWith('.md') || file.includes('..')) throw new Error(`Invalid component path: ${file}`);
  return readFile(path.join(root, file), 'utf8');
}
function bulletLinks(source, dir) {
  return source.split('\n').filter(line => /^- /.test(line)).flatMap(line => [...line.matchAll(/\[([^\]]+)\]\(([^)#]+)(?:#[^)]*)?\)/g)]
    .map(match => ({label:match[1], file:path.posix.normalize(path.posix.join(dir, match[2]))})));
}
export async function loadComponentCatalog() {
  const overview=await readFile(path.join(root,'docs/components/categories/README.md'),'utf8');
  const definitions=[...overview.matchAll(/^\| \[([^\]]+)\]\(([a-z0-9-]+)\.md\) \|/gm)].map(match=>[match[2],match[1]]);
  if (!definitions.length) throw new Error('No component categories found in category overview');
  const categories=[];
  for (const [id,label] of definitions) {
    const source=await readFile(path.join(root,`docs/components/categories/${id}.md`),'utf8');
    const body=source.split(/^## Components\s*$/m)[1]?.split(/^## /m)[0] ?? '';
    const links=bulletLinks(body,'docs/components/categories');
    const entries=[];
    for (const link of links) {
      if (link.file==='docs/components/layout/README.md') {
        const layout=await readComponent(link.file);
        entries.push(...bulletLinks(layout.split(/^## /m)[0],'docs/components/layout'));
      } else entries.push(link);
    }
    const components=[];
    for (const entry of entries) {
      const markdown=await readComponent(entry.file);
      const title=markdown.match(/^#\s+(.+)$/m)?.[1]?.trim() ?? entry.label;
      const slug=slugFor(entry.file);
      if (categories.some(category=>category.components.some(item=>item.slug===slug)) || components.some(item=>item.slug===slug)) throw new Error(`Duplicate component: ${entry.file}`);
      components.push({slug,title,file:entry.file,markdown});
    }
    categories.push({id,label,components});
  }
  return categories;
}
function renderMarkdown(item, catalog) {
  const renderer=new Renderer();
  const ids=new Map();
  renderer.html=({text})=>esc(text);
  renderer.heading=function({tokens,depth,text}) {
    if(depth===1) return '';
    const base=headingSlug(text);
    const count=ids.get(base) ?? 0; ids.set(base,count+1);
    return `<h${depth} id="doc-${esc(base)}${count ? `-${count}` : ''}">${this.parser.parseInline(tokens)}</h${depth}>\n`;
  };
  renderer.link=function({href,title,tokens}) {
    const text=this.parser.parseInline(tokens);
    if (/^(?:javascript|data|vbscript):/i.test(href.replace(/[\u0000-\u0020]/g,''))) return text;
    let target=href;
    if (href.startsWith('#')) target=`#doc-${href.slice(1)}`;
    else if (!/^(?:https?:|mailto:)/i.test(href)) {
      const [pathname,fragment='']=href.split('#');
      const dest=path.posix.normalize(path.posix.join(path.posix.dirname(item.file),pathname));
      const linked=catalog.flatMap(category=>category.components).find(component=>component.file===dest);
      target=linked ? `../${linked.slug}/${fragment ? `#doc-${fragment}` : ''}` : dest.startsWith('docs/') ? `../../${dest}${fragment ? `#${fragment}` : ''}` : `https://github.com/phatpt8/agentic-design/blob/main/${dest}${fragment ? `#${fragment}` : ''}`;
    }
    return `<a href="${esc(target)}"${title ? ` title="${esc(title)}"` : ''}>${text}</a>`;
  };
  renderer.image=({text})=>esc(text);
  const markdown=new Marked({renderer, gfm:true});
  let count=0, codeCount=0;
  return markdown.parse(item.markdown).replace(/<pre>([\s\S]*?)<\/pre>/g,(_match,content)=>{
    const number=++codeCount;
    return `<div class="component-code"><pre id="doc-code-${number}" role="region" tabindex="0" aria-label="${esc(item.title)} code example ${number}">${content}</pre><button type="button" class="copy-component-code" data-copy-target="doc-code-${number}" aria-label="Copy code example ${number}" hidden>Copy</button><span role="status"></span></div>`;
  }).replace(/<table>/g,()=>`<div class="component-table" role="region" tabindex="0" aria-label="${esc(item.title)} reference table ${++count}"><table>`).replace(/<\/table>/g,'</table></div>');
}
function interactiveExample(item) {
  if (item.file==='docs/components/button.md') return '<section aria-labelledby="demo-title"><h2 id="demo-title">Example button</h2><form action="#demo-title" method="get"><p>Submitting reloads this page; no information is collected.</p><button class="ad-button" type="submit">Continue</button></form></section>';
  if (item.file==='docs/components/inputs/select.md') return '<section aria-labelledby="demo-title"><h2 id="demo-title">Example select</h2><form action="#demo-title" method="get"><label for="demo-format">Report format</label> <select class="ad-select" id="demo-format" name="format"><option value="text">Text</option><option value="html">HTML</option></select> <button class="ad-button" type="submit">Apply</button><p>Submitting reloads this page with the choice in the URL.</p></form></section>';
  if (item.file==='docs/components/content/canvas.md') return '<section aria-labelledby="demo-title"><h2 id="demo-title">Example canvas</h2><canvas id="canvas-demo" class="ad-canvas" width="320" height="160" role="img" aria-label="Three example bars" aria-describedby="canvas-demo-description">Drawing is unavailable; the data is described below.</canvas><p id="canvas-demo-description">Three bars increase from left to right: 20, 40 and 60 units.</p><p>The canvas drawing needs JavaScript. The description remains available.</p></section>';
  if (item.file==='docs/components/content/video.md') return '<section aria-labelledby="demo-title"><h2 id="demo-title">Example video</h2><p>This silent sample shows a square moving across a pale background.</p><video class="ad-video" aria-label="Moving square sample" controls preload="metadata" width="320" height="180"><source src="../../examples/media-annotation/sample.webm" type="video/webm"><p>Video playback is unavailable. A green square moves across a pale background.</p></video><p><a href="../../examples/media-annotation/">Open the annotation example</a></p></section>';
  if (item.file==='docs/components/content/figure.md') return '<section aria-labelledby="demo-title"><h2 id="demo-title">Example figure</h2><figure class="ad-figure"><svg role="img" aria-labelledby="figure-demo-title" viewBox="0 0 160 60" width="160" height="60"><title id="figure-demo-title">Three bars increasing in height</title><rect x="10" y="40" width="30" height="20" fill="currentColor"></rect><rect x="60" y="20" width="30" height="40" fill="currentColor"></rect><rect x="110" y="5" width="30" height="55" fill="currentColor"></rect></svg><figcaption>Example: values rise from left to right.</figcaption></figure></section>';
  if (item.file==='docs/components/navigation/breadcrumbs.md') return '<section aria-labelledby="demo-title"><h2 id="demo-title">Example breadcrumbs</h2><nav class="ad-breadcrumbs" aria-label="Example breadcrumb"><ol><li><a href="#demo-title">Home</a></li><li><a href="#doc-anatomy">Components</a></li><li><span aria-current="page">Breadcrumbs</span></li></ol></nav></section>';
  if (item.file==='docs/components/navigation/skip-link.md') return '<section aria-labelledby="demo-title"><h2 id="demo-title">Example skip link</h2><p>Follow the link to move to the example destination.</p><a class="ad-skip-link" href="#skip-demo-target">Skip to example content</a><h3 id="skip-demo-target" tabindex="-1">Example destination</h3><p>This destination can receive focus without joining the normal Tab sequence.</p></section>';
  if (item.file==='docs/components/layout/aside.md') return '<section aria-labelledby="demo-title"><h2 id="demo-title">Example aside</h2><aside class="ad-aside" aria-labelledby="aside-demo-title"><h3 id="aside-demo-title">Related resources</h3><p>Find more guidance for your page.</p><a href="#doc-react-component-api">Explore the Aside API</a></aside></section>';
  if (item.file==='docs/components/layout/content-section.md') return '<section aria-labelledby="demo-title"><h2 id="demo-title">Example section</h2><section class="ad-content-section content-section-demo" aria-labelledby="content-section-demo-title"><h3 id="content-section-demo-title">Features</h3><p>Explore what this product can do.</p><a href="#doc-react-component-api">Explore the Content Section API</a></section></section>';
  if (item.file==='docs/components/inputs/form.md') return '<section aria-labelledby="demo-title"><h2 id="demo-title">Try native validation</h2><p>Submitting reloads this page with the example text in the URL. Studio does not process it; do not enter sensitive information.</p><form action="#demo-title" method="get"><label for="demo-form-query">Example text (required)</label><br><input id="demo-form-query" name="example" type="text" required><br><button type="submit">Submit example</button></form></section>';
  if (item.file==='docs/components/layout/main.md') return '<section aria-labelledby="demo-title"><h2 id="demo-title">Example layout</h2><p>This neutral preview shows the spacing; the examples below use a native main landmark.</p><div class="ad-main main-demo"><h3>Overview</h3><p>Primary content belongs here.</p><a href="#doc-react-component-api">Explore the Main API</a></div></section>';
  if (item.file==='docs/components/navigation/footer.md') return '<section aria-labelledby="demo-title"><h2 id="demo-title">Example footer</h2><footer class="ad-footer"><p>Example project</p><nav class="ad-navigation" aria-label="Example footer links"><ul><li><a href="#doc-anatomy">Anatomy</a></li><li><a href="#doc-react-component-api">Component API</a></li></ul></nav></footer></section>';
  if (item.file==='docs/components/navigation/header.md') return '<section aria-labelledby="demo-title"><h2 id="demo-title">Example header</h2><header class="ad-header"><a href="#demo-title">Example home</a><nav class="ad-navigation" aria-label="Example header links"><ul><li><a href="#demo-title" aria-current="page">Home</a></li><li><a href="#doc-react-component-api">Component API</a></li></ul></nav></header></section>';
  if (item.file==='docs/components/content/background.md') return '<section aria-labelledby="demo-title"><h2 id="demo-title">Example background</h2><div class="ad-background background-demo" data-ad-background-size="cover"><div class="background-demo-content"><h3>Welcome</h3><p>Content stays readable on an opaque surface.</p><a href="#doc-react-component-api">Explore the Background API</a></div></div></section>';
  if (item.file==='docs/components/content/card.md') return '<section aria-labelledby="demo-title"><h2 id="demo-title">Example card</h2><article class="ad-card" data-ad-card-elevation="raised"><h3>Account settings</h3><p>Manage your profile and preferences.</p><a href="#doc-react-component-api">Explore the Card API</a></article></section>';
  if (item.file==='docs/components/navigation/navigation.md') return '<section aria-labelledby="demo-title"><h2 id="demo-title">Example navigation</h2><nav class="ad-navigation" aria-label="Example"><ul><li><a href="#demo-title" aria-current="page">Overview</a></li><li><a href="#doc-react-component-api">Component API</a></li></ul></nav></section>';
  if (item.file==='docs/components/content/image.md') {
    const svg='<svg xmlns="http://www.w3.org/2000/svg" width="160" height="90" viewBox="0 0 160 90"><rect width="160" height="90" fill="#dceff5"/><rect y="55" width="160" height="35" fill="#416b42"/><circle cx="120" cy="25" r="13" fill="#ffce40"/></svg>';
    const src=`data:image/svg+xml,${encodeURIComponent(svg)}`;
    return `<section aria-labelledby="demo-title"><h2 id="demo-title">Example image</h2><img class="component-demo-image" src="${esc(src)}" alt="A yellow sun above a green field" width="160" height="90"><p>This example uses a local illustration with an informative text alternative.</p></section>`;
  }
  if (item.file==='docs/components/content/heading.md') return '<section aria-labelledby="demo-title"><h2 id="demo-title">Interactive example</h2><h3 class="ad-heading" data-ad-heading-size="title">Account settings</h3><p>This heading introduces a group of settings.</p></section>';
  if (item.file==='docs/components/inputs/field-group.md') return '<section aria-labelledby="demo-title"><h2 id="demo-title">Interactive example</h2><fieldset><legend>Delivery method</legend><label><input type="radio" name="demo-delivery" value="email" checked> Email</label> <label><input type="radio" name="demo-delivery" value="post"> Post</label></fieldset></section>';
  if (item.file==='docs/components/content/section.md') return '<section aria-labelledby="demo-title"><h2 id="demo-title">Interactive example</h2><details class="ad-section"><summary>Shipping information</summary><div class="ad-section__content"><p>Orders ship within two business days.</p></div></details></section>';
  return '';
}
export function renderComponentLibrary(catalog, slug) {
  const selected=catalog.flatMap(category=>category.components.map(item=>({...item,category}))).find(item=>item.slug===slug);
  if (slug && !selected) return null;
  const prefix=selected ? '../../' : '../';
  const componentPrefix=selected ? '../' : './';
  const title=selected ? `${selected.title} · Component library` : 'Component library';
  const options=catalog.filter(category=>category.components.length).map(category=>`<optgroup label="${esc(category.label)}">${category.components.map(item=>`<option value="${componentPrefix}${esc(item.slug)}/"${selected?.slug===item.slug?' selected':''}>${esc(item.title)}</option>`).join('')}</optgroup>`).join('');
  const browse=catalog.map(category=>`<li><strong>${esc(category.label)}</strong>${category.components.length ? `<ul>${category.components.map(item=>`<li><a href="${componentPrefix}${esc(item.slug)}/"${item.slug===selected?.slug?' aria-current="page"':''}>${esc(item.title)}</a></li>`).join('')}</ul>` : '<p>No components documented yet.</p>'}</li>`).join('');
  const prompt=selected ? `Help me use ${selected.title}. First read docs/foundation/README.md, the relevant foundation documents, docs/accessibility/README.md, and ${selected.file}${selected.file==='docs/components/inputs/form.md' ? ', and docs/design-patterns/secure-form.md' : ''}. Ask focused questions to understand my requirements; do not invent them. Follow the component contract, preserve semantic and accessible behavior, and use my existing project conventions and foundation values. Start with the simplest suitable solution. When the task changes a rendered interface, inspect it early and after visual changes where tools and authorization allow; use docs/agents/visual-validation.md. Report observed checks and anything unverified.` : '';
  const headings=selected ? [...selected.markdown.matchAll(/^##\s+(.+)$/gm)].map(match=>match[1]) : [];
  const anatomyHeading=headings.find(heading=>heading.toLowerCase()==='anatomy');
  const exampleHeading=headings.find(heading=>/example/i.test(heading));
  const apiHeading=headings.find(heading=>/\bapi\b/i.test(heading));
  const documentNav=selected ? `<nav class="component-jumps" aria-label="In this document">${anatomyHeading ? `<a href="#doc-${esc(headingSlug(anatomyHeading))}">Anatomy</a> ` : ''}${exampleHeading ? `<a href="#doc-${esc(headingSlug(exampleHeading))}">Examples</a> ` : ''}${apiHeading ? `<a href="#doc-${esc(headingSlug(apiHeading))}">Component API</a> ` : ''}<a href="#prompt-title">AI prompt</a></nav>` : '';
  const approach='<p class="component-approach">We start with familiar platform elements and clear structure, so people, assistive technology, and AI can understand how each component fits together. Accessibility depends on how it is used and tested.</p>';
  const article=selected ? `<article aria-labelledby="component-title"><h1 id="component-title">${esc(selected.title)}</h1>${approach}<p><a href="${prefix}${esc(selected.file)}">View source document</a></p>${documentNav}${interactiveExample(selected)}<div class="component-document"><noscript><p>Select code examples and use your browser’s copy command.</p></noscript>${renderMarkdown(selected,catalog)}</div><section aria-labelledby="prompt-title"><h2 id="prompt-title">AI prompt</h2><p>Share this prompt with your coding agent and add your requirements.</p><div class="component-code"><pre role="region" tabindex="0" aria-label="${esc(selected.title)} AI prompt"><code id="component-prompt">${esc(prompt)}</code></pre><button type="button" class="copy-component-code" id="copy-component-prompt" data-copy-target="component-prompt" aria-label="Copy AI prompt" hidden>Copy</button><span id="copy-component-status" role="status"></span></div><noscript><p>Select the prompt and use your browser’s copy command.</p></noscript></section></article>` : `<h1>Component library</h1>${approach}<p>Choose a component to view its anatomy, examples, and API.</p>`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(title)} · Agentic Design</title><link rel="icon" href="data:,"><link rel="stylesheet" href="${prefix}styles.css${assetQuery}"><link rel="stylesheet" href="${prefix}src/inputs/controls.css${assetQuery}"><link rel="stylesheet" href="${prefix}src/content/section.css${assetQuery}"><link rel="stylesheet" href="${prefix}src/content/heading.css${assetQuery}"><link rel="stylesheet" href="${prefix}src/content/figure.css${assetQuery}"><link rel="stylesheet" href="${prefix}src/content/video.css${assetQuery}"><link rel="stylesheet" href="${prefix}src/content/canvas.css${assetQuery}"><link rel="stylesheet" href="${prefix}src/content/card.css${assetQuery}"><link rel="stylesheet" href="${prefix}src/content/background.css${assetQuery}"><link rel="stylesheet" href="${prefix}src/navigation/navigation.css${assetQuery}"><link rel="stylesheet" href="${prefix}src/navigation/breadcrumbs.css${assetQuery}"><link rel="stylesheet" href="${prefix}src/navigation/skip-link.css${assetQuery}"><link rel="stylesheet" href="${prefix}src/navigation/header.css${assetQuery}"><link rel="stylesheet" href="${prefix}src/navigation/footer.css${assetQuery}"><link rel="stylesheet" href="${prefix}src/layout/main.css${assetQuery}"><link rel="stylesheet" href="${prefix}src/layout/content-section.css${assetQuery}"><link rel="stylesheet" href="${prefix}src/layout/aside.css${assetQuery}"></head><body><a class="skip-link" href="#main">Skip to main content</a><header><p><strong>Agentic Design</strong> | Component library</p><nav aria-label="Project"><a href="${prefix}">Foundation Studio</a> · <a href="https://github.com/phatpt8/agentic-design#readme">GitHub documentation</a></nav></header><main id="main" tabindex="-1"><div class="component-library"><nav aria-label="Component library"><a href="${componentPrefix}">Component library</a> / ${selected ? esc(selected.title) : 'Browse'}</nav><div id="component-picker" hidden><p><label for="component-choice">Component</label><br><select id="component-choice" aria-describedby="component-picker-help"><option value="">Choose a component</option>${options}</select><br><small id="component-picker-help">Selecting a component opens its document.</small></p></div><noscript><p>Choose a component from the links below.</p></noscript><details class="component-directory"><summary>Browse components by category</summary><nav aria-label="All documented components"><ul>${browse}</ul></nav></details>${article}</div></main><footer class="studio-footer"><hr><p>Foundation Studio | Agentic Design</p></footer><script src="${prefix}src/tokens.js${assetQuery}"></script><script src="${prefix}component-library.js${assetQuery}"></script></body></html>`;
}
