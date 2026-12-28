import '../src/tokens.js';
import { renderSelectField, selectedValue, activeControlId, renderErrorSummary } from './select-fields.js';

const tokens = globalThis.AgenticTokens;
const themeFields = [
  ...tokens.defaultTheme.spacing.map((n,i)=>({name:`spacing-${i}`,label:`Spacing ${n} token (px)`,group:'Spacing',min:0,max:1000,step:'any'})),
  ...tokens.defaultTheme.radius.map((n,i)=>({name:`radius-${i}`,label:`Radius ${n} token (px)`,group:'Radius',min:0,max:1000,step:'any'})),
  ...Object.keys(tokens.defaultTheme.zIndex).map(name=>({name:`z-${name}`,label:`${name[0].toUpperCase()+name.slice(1)} layer`,group:'Layer order',min:0,max:100000,step:'1'})),
  ...Object.keys(tokens.defaultTheme.breakpoints).map(name=>({name:`breakpoint-${name}`,label:`${name.toUpperCase()} breakpoint (px)`,group:'Breakpoints',min:0,max:10000,step:'1'})),
  {name:'hoverShadow',label:'Hover shadow',group:'Hover and focus effects',type:'text'},
  {name:'focusShadow',label:'Focus shadow',group:'Hover and focus effects',type:'text'},
  {name:'focusOutline',label:'Focus outline',group:'Hover and focus effects',type:'text'},
];
const escape = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function formValues(theme) {
  return Object.fromEntries([...theme.spacing.map((v,i)=>[`spacing-${i}`,v]),...theme.radius.map((v,i)=>[`radius-${i}`,v]),...Object.entries(theme.zIndex).map(([k,v])=>[`z-${k}`,v]),...Object.entries(theme.breakpoints).map(([k,v])=>[`breakpoint-${k}`,v]),...Object.entries(theme.interaction)]);
}
export function parseTheme(params) {
  const values = {};
  const failure=(message,names)=>({error:message,errors:names.map(name=>{
    const label=themeFields.find(field=>field.name===name).label;
    return {name,id:activeControlId(params,name),message:message.startsWith(label) ? message : `${label}: ${message}`};
  })});
  for (const f of themeFields) {
    const raw=selectedValue(params,f.name);
    if (raw === null || raw.trim() === '') return failure(`${f.label}: complete this field with a valid value.`,[f.name]);
    if (f.type === 'text') {
      if (raw.length > 160 || !/^(?:none|[-#(),. %a-zA-Z0-9]+)$/.test(raw)) return failure(`${f.label}: use only CSS shadow or outline characters.`,[f.name]);
      values[f.name]=raw.trim();
    } else {
      const n=Number(raw);
      if (!Number.isFinite(n) || n<f.min || n>f.max || (f.step === '1' && !Number.isInteger(n))) return failure(`${f.label}: enter ${f.step === '1' ? 'a whole number' : 'a number'} from ${f.min} to ${f.max}.`,[f.name]);
      values[f.name]=n;
    }
  }
  const spacing=tokens.defaultTheme.spacing.map((_,i)=>values[`spacing-${i}`]);
  const radius=tokens.defaultTheme.radius.map((_,i)=>values[`radius-${i}`]);
  const zIndex=Object.fromEntries(Object.keys(tokens.defaultTheme.zIndex).map(k=>[k,values[`z-${k}`]]));
  const breakpoints=Object.fromEntries(Object.keys(tokens.defaultTheme.breakpoints).map(k=>[k,values[`breakpoint-${k}`]]));
  const increasing=a=>a.every((v,i)=>!i || v>a[i-1]);
  if (!increasing(spacing)) return failure('Spacing values must increase from one token to the next.',themeFields.filter(f=>f.group==='Spacing').map(f=>f.name));
  if (!increasing(radius)) return failure('Radius values must increase from one token to the next.',themeFields.filter(f=>f.group==='Radius').map(f=>f.name));
  if (!increasing(Object.values(zIndex))) return failure('Layer order must be surface below modal below notification.',themeFields.filter(f=>f.group==='Layer order').map(f=>f.name));
  if (!increasing(Object.values(breakpoints))) return failure('Breakpoints must increase from XS to XL.',themeFields.filter(f=>f.group==='Breakpoints').map(f=>f.name));
  const interaction={hoverShadow:values.hoverShadow,focusShadow:values.focusShadow,focusOutline:values.focusOutline};
  const length='(?:0|-?\\d+(?:\\.\\d+)?px)';
  const color='(#[0-9a-f]{3}(?:[0-9a-f]{3})?|rgba?\\([\\d.,%\\s]+\\))';
  const shadow=new RegExp(`^(?:none|${length}\\s+${length}(?:\\s+(${length})(?:\\s+${length})?)?\\s+${color})$`,'i');
  const outline=new RegExp(`^(\\d+(?:\\.\\d+)?)px\\s+(?:solid|dashed|dotted|double)\\s+${color}$`,'i');
  function validColor(value, opaque = false) {
    if (!value) return true; // "none" is valid for shadows.
    if (value.startsWith('#')) return true;
    const match=value.match(/^rgba?\(([^)]+)\)$/i);
    if (!match) return false;
    const parts=match[1].split(',').map(p=>p.trim());
    const alpha=value.toLowerCase().startsWith('rgba(');
    if(parts.length !== (alpha ? 4 : 3)) return false;
    if(!parts.slice(0,3).every(p=>/^\d+(?:\.\d+)?%?$/.test(p) && Number.parseFloat(p) <= (p.endsWith('%')?100:255))) return false;
    return !alpha || (/^(?:0?(?:\.\d+)|0|1(?:\.0+)?)$/.test(parts[3]) && (!opaque || Number(parts[3])===1));
  }
  const hover=interaction.hoverShadow.match(shadow), focus=interaction.focusShadow.match(shadow), ring=interaction.focusOutline.match(outline);
  const invalidEffects=[];
  const validShadow=match=>match && (match[1]===undefined || Number.parseFloat(match[1])>=0) && validColor(match[2]);
  if(!validShadow(hover)) invalidEffects.push('hoverShadow');
  if(!validShadow(focus)) invalidEffects.push('focusShadow');
  if(!ring || Number(ring[1])<=0 || !validColor(ring[2],true)) invalidEffects.push('focusOutline');
  if(invalidEffects.length) return failure('Use one CSS shadow such as 0 2px 6px rgba(0,0,0,.2), or a visible opaque outline such as 2px solid #005fcc.',invalidEffects);
  return {theme:tokens.normalizeTheme({spacing,radius,zIndex,breakpoints,interaction})};
}
export function renderThemeForm(theme=tokens.defaultTheme, error='', submitted, updated=false, errors=[]) {
  if(error && !errors.length && submitted) errors=parseTheme(submitted).errors ?? [];
  const values=submitted ? Object.fromEntries(themeFields.map(f=>[f.name,selectedValue(submitted,f.name)??''])) : formValues(theme);
  const categories={'Spacing':'spacing','Radius':'spacing','Layer order':'layers','Breakpoints':'layout','Hover and focus effects':'effects'};
  const sections=[...new Set(themeFields.map(f=>f.group))].map(group=>`<details data-theme-category="${categories[group]}" class="settings-panel" id="theme-${group.toLowerCase().replace(/[^a-z0-9]+/g,'-')}"${error?' open':''}><summary>${escape(group)}</summary><fieldset><legend>${escape(group)} settings</legend>${group === 'Breakpoints' ? '<noscript><span id="layout"></span></noscript>' : group === 'Layer order' ? '<noscript><span id="layers"></span></noscript>' : ''}${themeFields.filter(f=>f.group===group).map(f=>renderSelectField({name:f.name,label:f.label,type:f.type||'number',value:values[f.name],defaultValue:formValues(tokens.defaultTheme)[f.name],min:f.min,max:f.max,step:f.step,submitted,error:errors.find(error=>error.name===f.name)})).join('')}</fieldset></details>`).join('');
  const css=tokens.css(tokens.defaults,':root',theme);
  const json=JSON.stringify(theme,null,2)+'\n';
  return `<div id="theme"><p>Update theme settings in the selected category. Changes apply to the theme preview after submission and last for this page only.</p><p>Spacing and radius token names remain stable when values change. Use increasing values for scales, layers and breakpoints. CSS effects use one shadow each and a visible focus outline.</p>${error?renderErrorSummary('theme-errors','Check your theme values',errors):updated?'<p role="status">Theme values updated.</p>':''}<form aria-label="Theme settings" action="/theme#theme" method="post">${sections}<p><button type="submit">Update theme</button></p></form></div><!-- theme-preview-split --><section aria-labelledby="theme-output-title"><h3 id="theme-output-title">Theme output</h3>${error?'<p>Changes were not applied. The preview below shows the default theme; downloads are unavailable until errors are corrected.</p>':''}<p>This CSS includes default base values. Existing Foundation Studio edits are exported separately.</p><details class="output-panel"><summary>Show theme CSS</summary><pre role="region" tabindex="0" aria-label="Generated theme CSS"><code id="theme-css-output">${escape(css)}</code></pre>${error?'':'<button type="button" class="copy-preview" data-copy-target="theme-css-output" hidden>Copy theme CSS</button><span class="copy-status" role="status"></span>'}</details>${error?'':`<p><a download="agentic-theme.json" href="data:application/json;charset=utf-8,${encodeURIComponent(json)}">Download theme JSON</a> | <a download="agentic-theme.css" href="data:text/css;charset=utf-8,${encodeURIComponent(css)}">Download theme CSS</a></p>`}<p>Check focus visibility, color contrast, forced colors and reduced motion in the finished interface. Browser and system zoom remain under the user's control.</p></section>`;
}

export function renderThemeParts(...args) {
  const [settings, preview] = renderThemeForm(...args).split('<!-- theme-preview-split -->');
  return {settings, preview};
}
