import { writeFile } from 'node:fs/promises';
// Keep these in sync with your theme; xs is always the unconditional base.
const points = { xs: 0, sm: 600, md: 900, lg: 1200, xl: 1536 };
const numbers = Object.values(points);
if (numbers.some((v, i) => !Number.isInteger(v) || v < 0 || v > 10000 || (i > 0 && v <= numbers[i-1]))) throw new Error('Breakpoints must be increasing whole numbers from 0 to 10000');
const space = ['0','4','8','12','16','24','32'];
const roles = { padding: space, 'padding-inline': space, 'padding-block': space, margin: space, display: ['block','flex','inline-flex'], width: ['auto','full'], radius: ['0','4','8','12'] };
const token = (role, value) => {
  if (role === 'display') return value;
  if (role === 'width') return value === 'full' ? '100%' : 'auto';
  if (value === '0') return '0';
  return `var(--ad-${role === 'radius' ? 'radius' : 'space'}-${value}, ${value}px)`;
};
let css = `.ad-box { --box-padding: 0; --box-padding-inline: var(--box-padding); --box-padding-block: var(--box-padding); --box-margin: 0; --box-display: block; --box-width: auto; --box-radius: 0; padding: var(--box-padding); padding-inline: var(--box-padding-inline); padding-block: var(--box-padding-block); margin: var(--box-margin); display: var(--box-display); inline-size: var(--box-width); border-radius: var(--box-radius); background: transparent; }\n.ad-box[data-box-background="surface"] { background: var(--ad-color-surface, #ffffff); }\n.ad-box[hidden]:not([hidden="until-found" i]) { display: none; }\n`;
for (const [point, threshold] of Object.entries(points)) {
  let rules = '';
  for (const [role, values] of Object.entries(roles)) for (const value of values) rules += `.ad-box[data-box-${role}-${point}="${value}"] { --box-${role}: ${token(role, value)}; }\n`;
  css += point === 'xs' ? rules : `@media (min-width: ${threshold}px) {\n${rules}}\n`;
}
await writeFile(new URL('./box.css', import.meta.url), css);
