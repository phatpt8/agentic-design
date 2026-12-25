export const escapeHtml = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function presetsFor(name, type, defaultValue, min, max) {
  let presets;
  if (type === 'color') presets = ['#596e53','#ffffff','#202a24','#758078','#1976d2','#000000'];
  else if (type === 'text') presets = name === 'focusOutline' ? ['2px solid #005fcc','3px solid #005fcc'] : ['none', '0 2px 6px rgba(0,0,0,.2)','0 0 0 2px #1976d2'];
  else if (name.startsWith('z-')) presets = [0,100,1000,1200,1300,1400,1500];
  else if (name.startsWith('breakpoint-')) presets = [0,480,600,768,900,1024,1200,1440,1536];
  else if (name === 'duration') presets = [0,150,200,250,300,375,600];
  else if (name === 'elevation') presets = [0,1,2,3];
  else presets = [0,4,8,12,16,24,32,40,48,64];
  const choices = [...new Set([String(defaultValue),...presets.map(String)])].filter(v => type === 'color' || type === 'text' || (Number(v) >= min && Number(v) <= max));
  return type === 'number' ? choices.sort((a,b)=>Number(a)-Number(b)) : choices;
}
export function activeControlId(params, name) {
  return params?.get(name) === 'custom' ? `${name}-custom` : name;
}
export function renderErrorSummary(id, title, errors = []) {
  if (!errors.length) return '';
  return `<section id="${id}" class="error-summary" data-error-summary tabindex="-1" aria-labelledby="${id}-title"><h3 id="${id}-title">${escapeHtml(title)}</h3><ul>${errors.map(error=>`<li><a href="#${escapeHtml(error.id)}">${escapeHtml(error.message)}</a></li>`).join('')}</ul></section>`;
}
export function renderSelectField({name,label,type='number',value,defaultValue,min,max,step,error,submitted}) {
  const choices=presetsFor(name,type,defaultValue,min,max);
  const current=String(value);
  const isPreset=submitted ? submitted.get(name) !== 'custom' && choices.includes(current) : choices.includes(current);
  const options=choices.map(v=>`<option value="${escapeHtml(v)}"${isPreset && current===v?' selected':''}>${escapeHtml(v)}${type==='number' && !name.startsWith('z-') && name !== 'elevation' ? (name === 'duration' ? ' ms' : ' px') : ''}</option>`).join('');
  // Inactive custom controls must not block submission of a valid preset.
  const attrs=type==='number'?' step="any"':type==='text'?' maxlength="160"':'';
  const errorId=`${name}-error`;
  const accessibility=id=>{
    const invalid=error?.id===id;
    const descriptions=[type==='number' ? `${name}-hint` : '',invalid ? errorId : ''].filter(Boolean).join(' ');
    return `${invalid ? ' aria-invalid="true"' : ''}${descriptions ? ` aria-describedby="${descriptions}"` : ''}`;
  };
  const customValue=submitted?.get(`${name}-custom`) ?? current;
  const hint=type==='number' ? `<small id="${name}-hint">Allowed range: ${min} to ${max}${step === 1 || step === '1' ? '; whole numbers only' : ''}.</small>` : '';
  const customType=type==='color' && !/^#[0-9a-f]{6}$/i.test(customValue) ? 'text' : type;
  return `<p class="select-field"><label for="${name}">${escapeHtml(label)}</label><br>${hint}${hint?'<br>':''}<select id="${name}" name="${name}"${accessibility(name)}>${options}<option value="custom"${isPreset?'':' selected'}>Custom</option></select><span class="custom-value"><br><label for="${name}-custom">Custom ${escapeHtml(label)}</label><br><input id="${name}-custom" name="${name}-custom" type="${customType}" value="${escapeHtml(customValue)}"${attrs}${accessibility(`${name}-custom`)}></span>${error?`<span id="${errorId}" class="field-error">${escapeHtml(error.message)}</span>`:''}</p>`;
}
export function selectedValue(params,name) {
  if(params.getAll(name).length !== 1) return null;
  const choice=params.get(name);
  if(choice !== 'custom') return choice;
  return params.getAll(`${name}-custom`).length === 1 ? params.get(`${name}-custom`) : null;
}
