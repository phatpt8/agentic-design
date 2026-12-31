import {test} from 'node:test';
import assert from 'node:assert/strict';
import {HtmlValidate} from 'html-validate';
import {loadComponentCatalog,renderComponentLibrary} from '../scripts/component-library.js';

const validator=new HtmlValidate({extends:['html-validate:recommended'],rules:{'doctype-style':'off','attribute-boolean-style':'off','prefer-native-element':['error',{exclude:['region']}]}});
test('catalog derives component pages from current category documents',async()=>{
  const catalog=await loadComponentCatalog();
  assert.deepEqual(catalog.map(category=>category.id),['actions-input','overlays-navigation','display-content','ai']);
  assert.equal(catalog.at(-1).components.length,0);
  assert.ok(catalog.some(category=>category.components.some(item=>item.slug==='inputs-field-group')));
  assert.ok(catalog.some(category=>category.components.some(item=>item.slug==='inputs-form')));
  assert.ok(catalog.some(category=>category.components.some(item=>item.slug==='content-section')));
  assert.ok(catalog.some(category=>category.components.some(item=>item.slug==='content-heading')));
  assert.ok(catalog.some(category=>category.components.some(item=>item.slug==='content-image')));
  assert.ok(catalog.some(category=>category.components.some(item=>item.slug==='content-figure')));
  assert.ok(catalog.some(category=>category.components.some(item=>item.slug==='content-video')));
  assert.ok(catalog.some(category=>category.components.some(item=>item.slug==='content-canvas')));
  assert.ok(catalog.some(category=>category.components.some(item=>item.slug==='content-card')));
  assert.ok(catalog.some(category=>category.components.some(item=>item.slug==='content-background')));
  assert.ok(catalog.some(category=>category.components.some(item=>item.slug==='navigation-navigation')));
  assert.ok(catalog.some(category=>category.components.some(item=>item.slug==='navigation-skip-link')));
  assert.ok(catalog.some(category=>category.components.some(item=>item.slug==='navigation-breadcrumbs')));
  assert.ok(catalog.some(category=>category.components.some(item=>item.slug==='navigation-header')));
  assert.ok(catalog.some(category=>category.components.some(item=>item.slug==='navigation-footer')));
  assert.ok(catalog.some(category=>category.components.some(item=>item.slug==='layout-box')));
  assert.ok(catalog.some(category=>category.components.some(item=>item.slug==='layout-main')));
  assert.ok(catalog.some(category=>category.components.some(item=>item.slug==='layout-content-section')));
  const slugs=catalog.flatMap(category=>category.components.map(item=>item.slug));
  assert.equal(new Set(slugs).size,slugs.length);
  for(const slug of [undefined,...slugs]) {
    const html=renderComponentLibrary(catalog,slug);
    assert.doesNotMatch(html,/shadcn/i);
    if(slug) {
      assert.match(html,/<h2 id="doc-anatomy">Anatomy<\/h2>/);
      assert.match(html,/href="#doc-anatomy"/);
      assert.match(html,/assistive technology, and AI/);
    }
    const report=await validator.validateString(html,slug??'index');
    assert.equal(report.valid,true,JSON.stringify(report.results.flatMap(r=>r.messages).slice(0,5)));
  }
  const formPage=renderComponentLibrary(catalog,'inputs-form');
  assert.match(formPage,/docs\/design-patterns\/secure-form\.md/);
  const page=renderComponentLibrary(catalog,'content-section');
  const versions=[...page.matchAll(/(?:styles\.css|controls\.css|aside\.css|content-section\.css|section\.css|heading\.css|figure\.css|video\.css|canvas\.css|card\.css|background\.css|navigation\.css|breadcrumbs\.css|skip-link\.css|header\.css|footer\.css|main\.css|tokens\.js|component-library\.js)\?v=([a-f0-9]{12})/g)].map(match=>match[1]);
  assert.equal(versions.length,19);
  assert.equal(new Set(versions).size,1);
  assert.equal(renderComponentLibrary(catalog,'not-a-component'),null);
});
test('component documents escape raw HTML and unsafe link schemes',async()=>{
  const catalog=await loadComponentCatalog();
  const item=catalog[0].components[0];
  item.markdown='# Button\n\n<script>alert(1)</script>\n\n[bad](javascript:alert(1))';
  const html=renderComponentLibrary(catalog,item.slug);
  assert.doesNotMatch(html,/<script>alert/);
  assert.doesNotMatch(html,/href="javascript:/i);
});
