export type Breakpoint = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type Breakpoints = Record<Breakpoint, number>;
export const defaultBreakpoints: Readonly<Breakpoints> = Object.freeze({ xs: 0, sm: 600, md: 900, lg: 1200, xl: 1536 });
export const breakpointNames: readonly Breakpoint[] = ['xs', 'sm', 'md', 'lg', 'xl'];

const space = ['0', '4', '8', '12', '16', '24', '32'] as const;
const radii = ['0', '4', '8', '12'] as const;
export type Space = typeof space[number];
export type Radius = typeof radii[number];
export type Responsive<T> = T | ({ xs: T } & Partial<Record<Exclude<Breakpoint, 'xs'>, T>>);

type Rule = { attribute: string; property: string; values: Readonly<Record<string, string>> };
const spaceValues = Object.fromEntries(space.map(k => [k, k === '0' ? '0px' : `var(--ad-space-${k}, ${k}px)`]));
const radiusValues = Object.fromEntries(radii.map(k => [k, k === '0' ? '0px' : `var(--ad-radius-${k}, ${k}px)`]));
const choices = (values: readonly string[]): Record<string, string> => Object.fromEntries(values.map(v => [v, v]));
const rules: Rule[] = [
  {attribute:'padding',property:'--ad-layout-padding',values:spaceValues},
  {attribute:'padding-inline',property:'--ad-layout-padding-inline',values:spaceValues},
  {attribute:'padding-block',property:'--ad-layout-padding-block',values:spaceValues},
  {attribute:'margin',property:'--ad-layout-margin',values:spaceValues},
  {attribute:'display',property:'display',values:choices(['block','flex','inline-flex'])},
  {attribute:'width',property:'width',values:{auto:'auto',full:'100%'}},
  {attribute:'radius',property:'border-radius',values:radiusValues},
  {attribute:'gutter',property:'--ad-container-gutter',values:spaceValues},
  {attribute:'columns',property:'--ad-grid-columns',values:choices(['1','2','3','4','6','12'])},
  {attribute:'gap',property:'--ad-layout-gap',values:spaceValues},
  {attribute:'align-items',property:'align-items',values:choices(['start','center','end','stretch'])},
  {attribute:'direction',property:'flex-direction',values:choices(['row','column'])},
  {attribute:'align',property:'align-items',values:choices(['start','center','end','stretch'])},
  {attribute:'justify',property:'justify-content',values:{start:'flex-start',center:'center',end:'flex-end',between:'space-between'}},
  {attribute:'wrap',property:'flex-wrap',values:{true:'wrap',false:'nowrap'}},
];

/** Generate a standalone stylesheet. Breakpoints are embedded in media queries. */
export function createLayoutCss(breakpoints: Breakpoints = defaultBreakpoints): string {
  const numbers = breakpointNames.map(k => breakpoints[k]);
  if (numbers.some((n,i) => !Number.isInteger(n) || n < 0 || n > 10000 || (i > 0 && n <= numbers[i-1]!))) throw new RangeError('Breakpoints must be nonnegative and strictly increase to at most 10000px.');
  const base = `/* Agentic Design layout primitives */
.ad-box { --ad-layout-padding: 0px; --ad-layout-padding-inline: var(--ad-layout-padding); --ad-layout-padding-block: var(--ad-layout-padding); --ad-layout-margin: 0px; box-sizing: border-box; display: block; padding-block: var(--ad-layout-padding-block); padding-inline: var(--ad-layout-padding-inline); margin: var(--ad-layout-margin); }
.ad-box[data-ad-background="surface"] { background: var(--ad-color-surface, #ffffff); }
.ad-container { box-sizing: border-box; width: 100%; margin-inline: auto; padding-inline: var(--ad-container-gutter, var(--ad-space-16, 16px)); }
.ad-grid { --ad-grid-columns: 1; --ad-layout-gap: var(--ad-space-16, 16px); display: grid; grid-template-columns: repeat(var(--ad-grid-columns, 1), minmax(0, 1fr)); gap: var(--ad-layout-gap, var(--ad-space-16, 16px)); align-items: stretch; }
.ad-stack { --ad-layout-gap: var(--ad-space-16, 16px); display: flex; flex-direction: column; gap: var(--ad-layout-gap, var(--ad-space-16, 16px)); align-items: stretch; justify-content: flex-start; flex-wrap: nowrap; }
/* Preserve ordinary HTML hiding despite layout display rules. Keep until-found native. */
:is(.ad-box, .ad-container, .ad-grid, .ad-stack)[hidden]:not([hidden="until-found" i]) { display: none !important; }
`;
  const maxWidths = (['sm','md','lg','xl'] as const).map(k=>`.ad-container[data-ad-max-width="${k}"] { max-width: ${breakpoints[k]}px; }`).join('\n');
  const responsive = breakpointNames.map((bp, i) => {
    const body = rules.flatMap(rule => Object.entries(rule.values).map(([v,result]) => `[data-ad-${rule.attribute}-${bp}="${v}"] { ${rule.property}: ${result}; }`)).join('\n');
    return i === 0 ? body : `@media (min-width: ${breakpoints[bp]}px) {\n${body}\n}`;
  }).join('\n');
  return `${base}${maxWidths}\n${responsive}\n`;
}
