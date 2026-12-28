import assert from 'node:assert/strict';
import {Progress,Skeleton} from '../dist/feedback/index.js';
import {parseTheme} from '../scripts/theme-form.js';

export function componentCases() {
  const cases=[];
  for (let max=-2;max<=8;max++) {
    cases.push({op:'progress',max,value:null});
    for (let value=-2;value<=10;value++) cases.push({op:'progress',max,value});
  }
  const names=['children','dangerouslySetInnerHTML','contentEditable','autoFocus','accessKey',
    'draggable','role','tabIndex','aria-hidden','aria-label','aria-labelledby',
    'onClick','onFocus','onA','onZ','on','onblur','onÄ','OnClick','className',
    'id','title','style','data-state','aria-busy'];
  cases.push({op:'skeleton',keys:[]},{op:'skeleton',keys:names});
  for (const key of names) cases.push({op:'skeleton',keys:[key]});
  for (let index=0;index<names.length;index++) cases.push({op:'skeleton',keys:names.slice(index)});
  const vectors=[[]];
  let level=[[]];
  for (let length=1;length<=4;length++) {
    level=level.flatMap(prefix=>[-2,-1,0,1,2].map(value=>[...prefix,value]));
    vectors.push(...level);
  }
  vectors.push([0,0,0,0,0]);
  for (const lengths of vectors) for (const field of ['hoverShadow','focusShadow']) {
    cases.push({op:'shadow',field,lengths});
  }
  return cases;
}
function themeParams() {
  const theme=globalThis.AgenticTokens.defaultTheme;
  return new URLSearchParams([
    ...theme.spacing.map((value,index)=>[`spacing-${index}`,value]),
    ...theme.radius.map((value,index)=>[`radius-${index}`,value]),
    ...Object.entries(theme.zIndex).map(([key,value])=>[`z-${key}`,value]),
    ...Object.entries(theme.breakpoints).map(([key,value])=>[`breakpoint-${key}`,value]),
    ...Object.entries(theme.interaction),
  ]);
}
export function checkComponentConformance(cases,output) {
  const lines=output.trim().split('\n');
  assert.equal(lines.length,cases.length,'Every component/Studio input needs an oracle result');
  const counts={progress:0,skeleton:0,shadow:0};
  for (const [index,input] of cases.entries()) {
    const expected=JSON.parse(lines[index]);
    let actual;
    if (input.op==='progress') {
      const props={max:input.max,...(input.value===null ? {} : {value:input.value})};
      try {
        const element=Progress.render(props,null);
        actual=true;
        assert.equal(element.type,'progress');
        assert.equal(element.props.max,input.max);
        assert.equal(element.props.value,input.value===null ? undefined : input.value);
      } catch (error) {
        if (!(error instanceof RangeError)) throw error;
        actual=false;
      }
    } else if (input.op==='skeleton') {
      const props=Object.fromEntries(input.keys.map(key=>[key,key==='aria-hidden' ? false : 'test']));
      const element=Skeleton.render(props,null);
      assert.equal(element.type,'span');
      assert.equal(element.props['aria-hidden'],true);
      assert.equal(element.props.children,undefined);
      // className is reconstructed; aria-hidden is forced, not retained input.
      actual=input.keys.filter(key=>key!=='aria-hidden' && Object.hasOwn(element.props,key));
    } else {
      const params=themeParams();
      params.set(input.field,input.lengths.map(value=>`${value}px`).join(' ')+' #000000');
      actual=!parseTheme(params).error;
    }
    assert.deepEqual(actual,expected,`Production/Lean mismatch: ${JSON.stringify(input)}`);
    counts[input.op]++;
  }
  return counts;
}
