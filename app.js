const { defaults, normalize, css, contrastReport } = globalThis.AgenticTokens;
let values = {...defaults};
let storageAvailable = true;
let initialStatus = 'No saved settings in this browser';
try {
  const saved = localStorage.getItem('agentic-foundations');
  if (saved !== null) { values = normalize(JSON.parse(saved)); initialStatus = 'Saved settings loaded'; }
} catch { storageAvailable = false; initialStatus = 'Saved settings could not be loaded'; }
const groups = {
  color: {title:'Color palette', description:'Give your interface its personality with a few essential colors.', fields:[['accent','Primary color','Buttons, highlights, and interactive elements.','color'],['surface','Surface color','Cards and elevated content areas.','color'],['text','Text color','Primary text and headings.','color'],['muted','Muted text','Supporting text and secondary information.','color']]},
  spacing: {title:'Spacing & shape', description:'Create a comfortable rhythm between elements.', fields:[['gap','Content spacing','Padding inside cards and content surfaces.','number',8,32,'px'],['radius','Corner radius','Roundness of cards and surfaces.','number',0,24,'px']]},
  typography: {title:'Typography', description:'Set a clear, readable foundation for your content.', fields:[['fontScale','Base text size','Sets the base text size.','number',12,22,'px'],['text','Text color','Primary text and headings.','color'],['muted','Muted text','Supporting text and secondary information.','color']]},
  effects: {title:'Depth & materials', description:'Add separation and softness where it helps the interface.', fields:[['elevation','Elevation','Shadow depth for raised surfaces.','number',0,3,''],['blur','Background blur','Softness behind translucent surfaces.','number',0,24,'px'],['radius','Corner radius','Roundness of cards and surfaces.','number',0,24,'px']]},
  layout: {title:'Layout & breakpoints', description:'Set responsive breakpoint values for your theme.', fields:[]},
  layers: {title:'Layer order', description:'Set the ordering of surfaces, modals, and notifications.', fields:[]},
  motion: {title:'Motion', description:'Tune how quickly visual changes settle into place.', fields:[['duration','Transition duration','Sets the base duration for transitions.','number',0,600,'ms']]}
};
const drafts = new Map();
const studioState = globalThis.AgenticStudioState;
const escapeHtml = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let active = Object.hasOwn(groups, location.hash.slice(1)) ? location.hash.slice(1) : 'color';
let editor = studioState.create(values,storageAvailable,active);
function changeDraft(key,value,valid) {
  editor = studioState.edit(editor,{key,value,valid});
  values = editor.values;
  document.querySelectorAll('.copy-status').forEach(status=>{status.textContent='';});
}
function updatePalette() {
  for (const [property,key] of [['accent','accent'],['source-surface','surface'],['source-text','text'],['source-muted','muted']]) {
    document.documentElement.style.setProperty(`--studio-${property}`, values[key]);
  }
}
function showContrast() {
  const markup = contrastReport(values).map(({label,ratio,passes}) =>
    `<li>${label}: ${ratio.toFixed(2)}:1 — ${passes ? 'meets' : 'below'} 4.5:1 for normal text.</li>`).join('');
  const output = document.querySelector('#contrast-results');
  if (output.innerHTML !== markup) output.innerHTML = markup;
}
function updateExportState() {
  const errors = [...drafts.entries()].filter(([,draft]) => draft.error);
  document.querySelectorAll('#export-json, #export-css').forEach(button => { button.disabled = errors.length > 0; });
  document.querySelector('[data-copy-target="token-output"]').disabled = errors.length > 0;
  document.querySelector('#export-help').textContent = errors.length
    ? 'Exports are unavailable until invalid edits are corrected. The preview still shows the last valid values.'
    : 'Exports contain the valid values shown in the preview.';
  const invalidEdits = document.querySelector('#invalid-edits');
  invalidEdits.hidden = errors.length === 0;
  invalidEdits.innerHTML = errors.length ? `<p>Return to an invalid edit:</p><ul>${errors.map(([key]) => {
    const [category,group] = Object.entries(groups).find(([,group]) => group.fields.some(field => field[0] === key));
    const label = group.fields.find(field => field[0] === key)[1];
    return `<li><button type="button" data-edit-category="${category}" data-edit-key="${key}">Fix ${label.toLowerCase()}</button></li>`;
  }).join('')}</ul>` : '';
  invalidEdits.querySelectorAll('button').forEach(button => button.addEventListener('click', () => {
    const {editCategory,editKey} = button.dataset;
    active = editCategory;
    document.querySelector(`[name=foundation-category][value=${active}]`).checked = true;
    history.replaceState(null,'',`#${active}`);
    render();
    document.getElementById(`${editKey}-custom`).focus();
  }));
  if (errors.length) document.querySelector('.status').textContent = `Correct ${errors.length} invalid ${errors.length === 1 ? 'value' : 'values'} before exporting. Invalid edits are not saved.`;
  return studioState.canExport(editor);
}
function apply() {
  updatePalette();
  document.querySelector('#token-output').textContent = css(values);
  showContrast();
  try { localStorage.setItem('agentic-foundations', JSON.stringify(values)); storageAvailable = true; }
  catch { storageAvailable = false; }
  editor = studioState.persist(editor,storageAvailable);
  document.querySelector('.status').textContent = storageAvailable ? 'Saved valid values in this browser' : 'Changes are not saved in this browser';
  updateExportState();
}
function download(name, content, type) {
  if (!updateExportState()) return;
  const url = URL.createObjectURL(new Blob([content], {type}));
  const link = document.createElement('a'); link.href = url; link.download = name; link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
document.querySelector('#export-json').addEventListener('click', () => download('foundation.tokens.json', JSON.stringify(normalize(values),null,2)+'\n', 'application/json'));
document.querySelector('#export-css').addEventListener('click', () => download('foundation.css', css(values), 'text/css'));
const componentSelect = document.querySelector('#agent-component');
const agentMessage = document.querySelector('#agent-message');
const agentTemplate = agentMessage.textContent;
componentSelect.addEventListener('change', () => {
  const component = componentSelect.value;
  agentMessage.textContent = agentTemplate.replace('Box', component[0].toUpperCase() + component.slice(1)).replace('/box.md', `/${component}.md`);
});
document.querySelector('#agent-controls').hidden = false;
document.querySelectorAll('.copy-preview').forEach(button => {
  button.hidden = false;
  button.addEventListener('click', async () => {
    const target = document.getElementById(button.dataset.copyTarget);
    const status = button.nextElementSibling;
    const {state,ticket} = studioState.beginCopy(editor,button.dataset.copyTarget === 'token-output');
    editor = state;
    if (!ticket) { updateExportState(); return; }
    const text = target.textContent;
    status.textContent = '';
    const current = () => !button.disabled && studioState.currentCopy(editor,ticket) && target.isConnected && target.textContent === text;
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(text);
      if (!current()) return;
      editor = studioState.finishCopy(editor,ticket,'copied');
      status.textContent = 'Copied.';
    } catch {
      if (!current()) return;
      editor = studioState.finishCopy(editor,ticket,'fallback');
      const range = document.createRange(); range.selectNodeContents(target);
      const selection = window.getSelection(); selection.removeAllRanges(); selection.addRange(range);
      status.textContent = 'Copy unavailable. The text is selected; use your browser copy command.';
    }
  });
});
function fieldPresets(key,type,min,max) {
  const common = type === 'color' ? ['#596e53','#ffffff','#202a24',defaults.muted,'#1976d2','#000000'] : key === 'duration' ? [0,150,200,250,300,375,600] : key === 'elevation' ? [0,1,2,3] : [0,4,8,12,16,24,32,40,48,64];
  const choices = [...new Set([String(defaults[key]),...common.map(String)])].filter(v => type === 'color' || (Number(v) >= min && Number(v) <= max));
  return type === 'color' ? choices : choices.sort((a,b) => Number(a)-Number(b));
}
function render() {
  editor = studioState.category(editor,active);
  const group = groups[active];
  const showAllThemeErrors = Boolean(document.querySelector('#theme [data-error-summary]'));
  const theme = document.querySelector('#theme');
  let visibleThemePanels = 0;
  theme.querySelectorAll('[data-theme-category]').forEach(panel => {
    panel.hidden = !showAllThemeErrors && panel.dataset.themeCategory !== active;
    if (!panel.hidden) visibleThemePanels++;
  });
  theme.hidden = visibleThemePanels === 0 && !showAllThemeErrors;
  theme.querySelector('form').action = `/theme#${active}`;
  document.querySelector('#controls').innerHTML = `<div class="panel"><div class="panel-title"><h3 id="${active}" tabindex="-1">${group.title}</h3><p>${group.description}</p></div>${group.fields.map(([key,label,description,type,min,max,unit]) => {
    const draft = drafts.get(key);
    if (type === 'color') {
      const current = draft?.raw ?? String(values[key]);
      const error = draft?.error ?? '';
      return `<p class="field color-field"><label for="${key}-picker">${label}</label><br><small id="${key}-description">${description}</small><br><input id="${key}-picker" type="color" value="${escapeHtml(values[key])}" aria-describedby="${key}-description"><br><label for="${key}-custom">${label} hex value</label><br><input id="${key}-custom" type="text" inputmode="text" spellcheck="false" maxlength="7" value="${escapeHtml(current)}" aria-describedby="${key}-description ${key}-error"${error ? ' aria-invalid="true"' : ''}> <button type="button" data-copy-color="${key}" aria-label="Copy ${label} hex value">Copy</button><br><span id="${key}-error" class="field-error" role="status">${escapeHtml(error)}</span><span id="${key}-copy-status" role="status"></span></p>`;
    }
    const choices = fieldPresets(key,type,min,max);
    const current = draft?.raw ?? String(values[key]);
    const choice = draft?.choice ?? (choices.includes(current) ? current : 'custom');
    const error = draft?.error ?? '';
    const options = choices.map(v => `<option value="${v}"${choice===v ? ' selected' : ''}>${v}${type==='color' ? '' : unit}</option>`).join('');
    return `<p class="field select-field"><label for="${key}">${label}</label><br><small id="${key}-description">${description}${type==='number' ? ` Enter ${min}–${max}${unit}${key==='elevation' ? ' (whole numbers)' : ''}.` : ''}</small><br><select id="${key}" aria-describedby="${key}-description">${options}<option value="custom"${choice==='custom' ? ' selected' : ''}>Custom</option></select><span class="custom-value"><br><label for="${key}-custom">Custom ${label}</label><br><input id="${key}-custom" type="${type}" value="${escapeHtml(current)}"${type==='number' ? ` min="${min}" max="${max}" step="${key==='elevation' ? 1 : 'any'}"` : ''} aria-describedby="${key}-description ${key}-error"${error ? ' aria-invalid="true"' : ''}><br><span id="${key}-error" class="field-error" role="status">${escapeHtml(error)}</span></span></p>`;
  }).join('')}<div class="hint"><b>Using these values</b><br>Export these values for your UI library. Check color contrast and accessibility in the finished interface.</div></div>`;
  group.fields.forEach(([key,label,,type,min,max,unit]) => {
    const select = document.getElementById(key), input = document.getElementById(`${key}-custom`);
    if (type === 'color') {
      const picker = document.getElementById(`${key}-picker`), errorNode = document.getElementById(`${key}-error`), copyStatus = document.getElementById(`${key}-copy-status`);
      const updateColor = raw => {
        const valid = /^#[0-9a-f]{6}$/i.test(raw);
        const error = valid ? '' : 'Enter a hex color with # followed by six digits.';
        drafts.set(key, {raw, error});
        input.setCustomValidity(error);
        if (error) input.setAttribute('aria-invalid','true'); else input.removeAttribute('aria-invalid');
        errorNode.textContent = error; copyStatus.textContent = '';
        changeDraft(key,raw.toLowerCase(),valid);
        if (!valid) { updateExportState(); return; }
        picker.value = values[key]; apply();
      };
      input.setCustomValidity(drafts.get(key)?.error ?? '');
      input.addEventListener('input', () => updateColor(input.value));
      picker.addEventListener('input', () => { input.value = picker.value; updateColor(input.value); });
      document.querySelector(`[data-copy-color="${key}"]`).addEventListener('click', async () => {
        if (!/^#[0-9a-f]{6}$/i.test(input.value)) { copyStatus.textContent = 'Enter a valid hex value first.'; input.focus(); return; }
        const {state,ticket} = studioState.beginCopy(editor,false); editor = state;
        const text = input.value;
        copyStatus.textContent = '';
        const current = () => studioState.currentCopy(editor,ticket) && input.isConnected && input.value === text;
        try {
          if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
          await navigator.clipboard.writeText(text);
          if (!current()) return;
          editor = studioState.finishCopy(editor,ticket,'copied'); copyStatus.textContent = 'Hex value copied.';
        } catch {
          if (!current()) return;
          editor = studioState.finishCopy(editor,ticket,'fallback'); input.focus(); input.select(); copyStatus.textContent = 'Copy unavailable. The hex value is selected; use your browser copy command.';
        }
      });
      return;
    }
    const update = raw => {
      const value = type === 'color' ? raw : Number(raw);
      const candidate = normalize({...values, [key]:value});
      const invalid = raw.trim() === '' || String(candidate[key]).toLowerCase() !== String(value).toLowerCase();
      const error = invalid ? `Enter ${label.toLowerCase()} between ${min} and ${max}${unit}${key==='elevation' ? ' using a whole number' : ''}.` : '';
      drafts.set(key, {choice:select.value, raw, error});
      input.setCustomValidity(error);
      if (error) input.setAttribute('aria-invalid','true'); else input.removeAttribute('aria-invalid');
      document.getElementById(`${key}-error`).textContent = error;
      changeDraft(key,value,!invalid);
      if (invalid) updateExportState(); else apply();
    };
    input.setCustomValidity(drafts.get(key)?.error ?? '');
    select.addEventListener('change', () => {
      if (select.value !== 'custom') { input.value = select.value; update(select.value); }
      else { update(input.value); input.focus(); }
    });
    input.addEventListener('input', () => { if (select.value === 'custom') update(input.value); });
  });
  updateExportState();
}
function syncCategory() {
  const category = location.hash.slice(1);
  if (Object.hasOwn(groups,category)) {
    active = category;
    document.querySelector(`[name=foundation-category][value=${category}]`).checked = true;
    render();
    document.getElementById(category).focus();
  }
}
document.querySelectorAll('[name=foundation-category]').forEach(option => option.addEventListener('change', () => {
  if (option.checked) { active = option.value; render(); history.replaceState(null,'',`#${active}`); option.focus({preventScroll:true}); }
}));
window.addEventListener('hashchange', event => { if (new URL(event.newURL).hash === location.hash) syncCategory(); });
document.querySelector('#reset').addEventListener('click', () => {
  editor = studioState.reset(editor,defaults); values = editor.values; drafts.clear();
  document.querySelectorAll('.copy-status').forEach(status=>{status.textContent='';});
  apply(); render(); document.querySelector('.status').textContent = storageAvailable ? 'Defaults restored and saved in this browser' : 'Defaults restored; changes are not saved in this browser';
});
updatePalette();
document.querySelectorAll('[data-anchor]').forEach(element => { element.id = element.dataset.anchor; });
document.querySelector('#token-output').textContent = css(values);
document.querySelector('.status').textContent = initialStatus;
render(); showContrast();
document.querySelector('#interactive-studio').hidden = false;
document.querySelector('#interactive-preview').hidden = false;
document.querySelector('#reset').hidden = false;
document.querySelector('.status').hidden = false;
syncCategory();
if (location.hash && !Object.hasOwn(groups,location.hash.slice(1))) document.getElementById(location.hash.slice(1))?.scrollIntoView();
const summary = document.querySelector('[data-error-summary]');
if (summary) {
  // Wait until fragment navigation has settled before choosing the error focus.
  window.addEventListener('load', () => requestAnimationFrame(() => summary.focus()), {once:true});
}

// WebKit scrolls these regions with PageDown but can ignore unmodified arrows.
// Keep precise scrolling available without intercepting shortcuts or Tab.
document.querySelectorAll('pre[tabindex="0"]').forEach(output => {
  output.addEventListener('keydown', event => {
    if (event.defaultPrevented || event.target !== output || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const directions = {ArrowDown:[0,40],ArrowUp:[0,-40],ArrowRight:[40,0],ArrowLeft:[-40,0]};
    const delta = directions[event.key];
    if (!delta) return;
    const before = [output.scrollLeft,output.scrollTop];
    output.scrollBy({left:delta[0],top:delta[1],behavior:'instant'});
    if (output.scrollLeft !== before[0] || output.scrollTop !== before[1]) event.preventDefault();
  });
});
