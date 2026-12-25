import {HtmlValidate} from 'html-validate';
import assert from 'node:assert/strict';

// Lowercase doctypes are valid. A labelled, focusable <pre role=region> is
// intentional: it preserves preformatted code and names its scroll region.
const validator=new HtmlValidate({extends:['html-validate:recommended'],rules:{
  'doctype-style':'off',
  'prefer-native-element':['error',{exclude:['region']}]
}});
export async function assertValidHtml(html,filename) {
  const report=await validator.validateString(html,filename);
  assert.equal(report.valid,true,JSON.stringify(report.results.flatMap(result=>result.messages).map(({ruleId,line,column,message})=>({ruleId,line,column,message})),null,2));
}
