import { readFile, writeFile } from 'node:fs/promises';
// Keep these in sync with your theme and regenerate box.css after changing them.
const points = { xs: 0, sm: 600, md: 900, lg: 1200, xl: 1536 };
const values = Object.values(points);
if (values.some((v, i) => !Number.isInteger(v) || v < 0 || v > 10000 || (i > 0 && v <= values[i - 1]))) throw new Error('Breakpoints must be increasing whole numbers from 0 to 10000.');
let css = await readFile(new URL('./box.template.css', import.meta.url), 'utf8');
for (const name of ['sm','md','lg','xl']) {
  const marker = `__${name.toUpperCase()}__`;
  if (!css.includes(marker)) throw new Error(`Missing breakpoint marker ${marker}`);
  css = css.replaceAll(marker, String(points[name]));
}
if (/__[A-Z]+__/.test(css)) throw new Error('Unresolved breakpoint marker');
await writeFile(new URL('./box.css', import.meta.url), css);
