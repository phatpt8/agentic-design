import '../src/tokens.js';
import { escapeHtml, renderSelectField, selectedValue, activeControlId, renderErrorSummary } from './select-fields.js';

const tokens = globalThis.AgenticTokens;
const fields = [
  ['accent', 'Primary color', 'color'], ['surface', 'Surface color', 'color'],
  ['text', 'Text color', 'color'], ['muted', 'Muted text', 'color'],
  ['gap', 'Content spacing (px)', 'number', 8, 32], ['radius', 'Corner radius (px)', 'number', 0, 24],
  ['fontScale', 'Base text size (px)', 'number', 12, 22], ['elevation', 'Elevation level', 'number', 0, 3],
  ['blur', 'Background blur (px)', 'number', 0, 24], ['duration', 'Transition duration (ms)', 'number', 0, 600],
];

export function renderNoJs(input = tokens.defaults, message = '', errors = [], submitted) {
  const values = tokens.normalize(input);
  const json = JSON.stringify(values, null, 2) + '\n';
  const css = tokens.css(values);
  const sections = [
    ['color', 'Color', ['accent', 'surface', 'text', 'muted']],
    ['spacing', 'Spacing', ['gap', 'radius']],
    ['typography', 'Typography', ['fontScale']],
    ['effects', 'Effects', ['elevation', 'blur']],
    ['motion', 'Motion', ['duration']],
  ];
  const report = tokens.contrastReport(values);
  const contrast = `<section aria-labelledby="foundation-contrast-title"><h3 id="foundation-contrast-title">Color contrast</h3><ul>${report.map(item=>`<li>${item.label}: ${item.ratio.toFixed(2)}:1 — ${item.passes ? 'meets' : 'below'} 4.5:1 for normal text on the selected surface.</li>`).join('')}</ul><p>These pair checks do not assess every final usage context.</p></section>`;
  const renderColor=(key,label)=>{
    const raw=submitted ? selectedValue(submitted,key)??'' : values[key];
    const error=errors.find(error=>error.name===key);
    const attrs=error ? ` aria-invalid="true" aria-describedby="${key}-error"` : '';
    const type=/^#[0-9a-f]{6}$/i.test(raw) ? 'color' : 'text';
    return `<p class="field color-field"><label for="${key}">${escapeHtml(label)}</label><br><input id="${key}" name="${key}" type="${type}" value="${escapeHtml(raw)}"${attrs}><br><label for="${key}-hex">${escapeHtml(label)} hex value (updates after submission)</label><br><input id="${key}-hex" type="text" value="${escapeHtml(raw)}" readonly><br><small>Select the hex value and use your browser's copy command.</small>${error?`<span id="${key}-error" class="field-error">${escapeHtml(error.message)}</span>`:''}</p>`;
  };
  const inputs = sections.map(([id, title, keys]) => `<details class="settings-panel"${errors.some(error=>keys.includes(error.name))?' open':''}><summary>${title}</summary><section id="${id}" aria-label="${title}">${fields.filter(([key]) => keys.includes(key)).map(([key, label, type, min, max]) => type === 'color' ? renderColor(key,label) : renderSelectField({name:key,label,type,value:submitted ? selectedValue(submitted,key)??'' : values[key],defaultValue:tokens.defaults[key],min,max,step:key === 'elevation' ? 1 : 'any',submitted,error:errors.find(error=>error.name===key)})).join('\n')}</section></details>`).join('\n');
  return `<section id="configuration" aria-labelledby="no-js-title"><h2 id="no-js-title">Foundation values</h2><p>JavaScript is disabled. Change values and select Update values to regenerate the output. Start the Studio server described in the README to use this form.</p>${message ? `<p role="status">${message}</p>` : ''}${renderErrorSummary('foundation-errors','Check your foundation values',errors)}<form aria-label="Foundation settings" action="/configure#configuration" method="post"><fieldset><legend>Foundation settings</legend>${inputs}<button type="submit">Update values</button></fieldset></form><h2 id="preview">Token output</h2>${errors.length ? '<p>Changes were not applied. The preview below shows default foundation values; downloads are unavailable until errors are corrected.</p>' : contrast}<p>CSS custom properties</p><details class="output-panel"><summary>Show foundation CSS</summary><pre role="region" tabindex="0" aria-label="Generated foundation CSS"><code>${css}</code></pre></details>${errors.length ? '<p id="exports">Downloads are unavailable. Correct the foundation values above and select Update values to regenerate them.</p>' : `<p id="exports"><a download="foundation.tokens.json" href="data:application/json;charset=utf-8,${encodeURIComponent(json)}">Download tokens JSON</a> <a download="foundation.css" href="data:text/css;charset=utf-8,${encodeURIComponent(css)}">Download CSS</a></p>`}<p>These downloads contain the values shown above. Check color contrast and accessibility in the finished interface.</p></section>`;
}

export function validateValues(params) {
  const values = {};
  const errors = [];
  for (const [key, label, type, min, max] of fields) {
    const raw = selectedValue(params,key);
    const value=type === 'number' ? Number(raw) : raw;
    const valid=raw !== null && raw.trim() !== '' && (type === 'color' ? /^#[0-9a-f]{6}$/i.test(raw) : Number.isFinite(value) && value>=min && value<=max && (key!=='elevation' || Number.isInteger(value)));
    if (!valid) errors.push({name:key,id:type==='color' ? key : activeControlId(params,key),message:type==='color' ? `${label}: enter a six-digit hexadecimal color.` : `${label}: enter ${key==='elevation'?'a whole number':'a number'} from ${min} to ${max}.`});
    else values[key]=value;
  }
  return errors.length ? {errors} : {values:tokens.normalize(values),errors:[]};
}
export function parseValues(params) {
  return validateValues(params).values ?? null;
}

export function renderNoJsParts(...args) {
  const html = renderNoJs(...args);
  const separator = '</form><h2 id="preview">Token output</h2>';
  const split = html.indexOf(separator);
  if (split < 0) throw new Error('Foundation markup is missing its output boundary');
  const settings = html.slice(0, split + '</form>'.length).replace('<section id="configuration" aria-labelledby="no-js-title"><h2 id="no-js-title">Foundation values</h2>', '<div>') + '</div>';
  const preview = '<div>' + html.slice(split + separator.length).replace(/<\/section>$/, '') + '</div>';
  return {settings, preview};
}
