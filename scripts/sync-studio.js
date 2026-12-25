import {readFile,writeFile} from 'node:fs/promises';
import {renderNoJsParts} from './no-js.js';
import {renderThemeParts} from './theme-form.js';

// Keep file:// and no-JavaScript defaults aligned with the server renderers.
const file = new URL('../index.html',import.meta.url);
let html = await readFile(file,'utf8');
const theme=renderThemeParts(), foundation=renderNoJsParts();
for(const [marker,content] of [['theme',theme.settings],['theme-output',theme.preview],['no-js',foundation.settings],['no-js-output',foundation.preview]]) {
  const pattern = new RegExp(`<!-- ${marker}-start -->[\\s\\S]*?<!-- ${marker}-end -->`);
  if(!pattern.test(html)) throw new Error(`Missing ${marker} markers`);
  html = html.replace(pattern,()=>`<!-- ${marker}-start -->${content}<!-- ${marker}-end -->`);
}
await writeFile(file,html);
