import {test} from 'node:test';
import assert from 'node:assert/strict';
import {HtmlValidate} from 'html-validate';
import {loadComponentCatalog,renderComponentLibrary} from '../scripts/component-library.js';
import '../src/component-library/state.js';

const validator=new HtmlValidate({extends:['html-validate:recommended'],rules:{'doctype-style':'off','attribute-boolean-style':'off','prefer-native-element':['error',{exclude:['region']}]}});
test('catalog derives component pages from current category documents',async()=>{
  const catalog=await loadComponentCatalog();
  assert.deepEqual(catalog.map(category=>category.id),['actions-input','overlays-navigation','display-content','ai']);
  assert.equal(catalog.at(-1).components.length,0);
  assert.ok(catalog.some(category=>category.components.some(item=>item.slug==='inputs-field-group')));
  assert.ok(catalog.some(category=>category.components.some(item=>item.slug==='content-section')));
  assert.ok(catalog.some(category=>category.components.some(item=>item.slug==='layout-box')));
  const slugs=catalog.flatMap(category=>category.components.map(item=>item.slug));
  assert.equal(new Set(slugs).size,slugs.length);
  for(const slug of [undefined,...slugs]) {
    const html=renderComponentLibrary(catalog,slug);
    const report=await validator.validateString(html,slug??'index');
    assert.equal(report.valid,true,JSON.stringify(report.results.flatMap(r=>r.messages).slice(0,5)));
  }
  const page=renderComponentLibrary(catalog,'content-section');
  const versions=[...page.matchAll(/(?:styles\.css|section\.css|tokens\.js|component-library\/state\.js|component-library\.js)\?v=([a-f0-9]{12})/g)].map(match=>match[1]);
  assert.equal(versions.length,5);
  assert.equal(new Set(versions).size,1);
  assert.ok(page.indexOf('src/component-library/state.js')<page.indexOf('<script src="../../component-library.js'));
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

test('picker decisions never submit another category’s component or an unknown value',async()=>{
  const catalog=await loadComponentCatalog();
  const options=catalog.flatMap(category=>category.components.map(item=>({value:item.slug,category:category.id})));
  for(const category of ['',...catalog.map(item=>item.id),'unknown']) {
    for(const choice of ['',...options.map(item=>item.value),'unknown']) {
      const state=globalThis.AgenticLibraryState.pickerState(category,choice,options);
      const expected=options.find(option=>option.value===choice && option.category===category);
      assert.equal(state.canSubmit,Boolean(expected));
      assert.equal(state.choice,expected ? choice : '');
      assert.equal(state.available,options.filter(option=>option.category===category).length);
    }
  }
});

test('only the latest page-wide copy intent can publish status or select fallback text',()=>{
  const {beginCopy,isCurrentCopy}=globalThis.AgenticLibraryState;
  const initial={revision:0,target:''};
  const first=beginCopy(initial,'example-a');
  const second=beginCopy(first,'example-b');
  assert.deepEqual(initial,{revision:0,target:''});
  assert.equal(isCurrentCopy(second,first),false);
  assert.equal(isCurrentCopy(second,second),true);
  const third=beginCopy(second,'example-a');
  assert.equal(isCurrentCopy(third,first),false);
  assert.equal(isCurrentCopy(third,second),false);
  assert.equal(isCurrentCopy(third,third),true);
});
