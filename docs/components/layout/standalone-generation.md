# Generate standalone React layout code

This guidance applies when an agent is asked to generate source for a consumer to copy, rather than import the existing package. Follow the [shared layout contract](README.md) and the specific component contract. A generated artifact must identify its dependencies, browser and React/TypeScript assumptions, required CSS, fallback values, setup, and validation actually performed. A plausible snippet alone is not a completed deliverable.

## Token and fallback reference

These are the current default web values, not semantic aliases for future themes. The component must prefer a supplied custom property over its fallback.

| Role | CSS custom property | Default fallback |
| --- | --- | --- |
| Nonzero spacing key `N` | `--ad-space-N` | `Npx` for `N` in 4, 8, 12, 16, 24, 32 |
| Nonzero radius key `N` | `--ad-radius-N` | `Npx` for `N` in 4, 8, 12 |
| Zero spacing or radius | none | `0` |
| Box surface | `--ad-color-surface` | `#ffffff` |

Use logical properties for inline and block padding. Prevent nested components from inheriting internal utility state. Ordinary `hidden` must remain hidden even when display utilities are set. [The shared rules](README.md#native-state-and-logical-axes) distinguish `hidden="until-found"`.

## Custom breakpoint CSS

A complete theme-aware standalone deliverable must generate CSS for the consumer's validated breakpoints. A stylesheet with fixed default media queries is a **default-breakpoints-only** output, and must not be presented as supporting customized breakpoints. CSS variables cannot substitute into media-query conditions.

One copyable build-time approach is to ship the generated CSS as a template, using the exact markers `__SM__`, `__MD__`, `__LG__`, and `__XL__` in the respective media-query minimum widths, alongside this Node script as `generate-breakpoints.mjs`:

```js
import { readFile, writeFile } from 'node:fs/promises';

// Change these values together with the consuming theme.
const points = { xs: 0, sm: 600, md: 900, lg: 1200, xl: 1536 };
const values = Object.values(points);
if (values.some((v, i) => !Number.isInteger(v) || v < 0 || v > 10000 || (i > 0 && v <= values[i - 1]))) {
  throw new Error('Breakpoints must be increasing whole numbers from 0 to 10000.');
}
let css = await readFile('box.template.css', 'utf8');
for (const name of ['sm', 'md', 'lg', 'xl']) {
  const marker = `__${name.toUpperCase()}__`;
  if (!css.includes(marker)) throw new Error(`Missing breakpoint marker ${marker}`);
  css = css.replaceAll(marker, String(points[name]));
}
if (/__[A-Z]+__/.test(css)) throw new Error('Unresolved breakpoint marker');
await writeFile('box.css', css);
```

For example, the template may contain `@media (min-width: __MD__px) { ... }`. Supply the **complete** template and the generator with the component; the example above is a mechanism, not a component stylesheet. Run `node generate-breakpoints.mjs` in the directory containing the template, then load the generated `box.css`. `xs` is the unconditional base even if its reference value differs from zero. Use the same values in the consumer's theme, and regenerate CSS when they change. Test a non-default configuration immediately below and at a changed threshold. Equivalent deterministic approaches are acceptable if their complete setup and validation are supplied.

## React and TypeScript setup

Provide source, CSS or CSS template, any generator, and an example consumer. Specify React and type package versions actually tested. A bundler must support the output's module and JSX syntax. If the component imports a CSS file, some TypeScript setups already declare CSS imports; a strict consumer without that support can add this file to its TypeScript project:

```ts
// css.d.ts — include this file in tsconfig.json
declare module '*.css';
```

Alternatively, instruct the consumer to load a separately generated stylesheet and avoid importing CSS from TypeScript. This declaration only describes the import to TypeScript; a bundler or HTML stylesheet link must still load the CSS. Never claim compilation was verified unless it was run against the delivered files.

If the copyable usage example imports CSS, include the declaration above in the handoff or explicitly require an existing equivalent, even if the component file itself does not import CSS. Compile the exact usage example with that setup; compiling the component alone does not verify the example. If a stylesheet link is the documented path, show the link instead of an unsupported TypeScript import.

## Agent handoff and checks

Before calling output ready, run and report the commands and results against the actual delivered artifacts in a clean consumer fixture:

1. Strict TypeScript compilation, including native attributes, a correctly typed ref, and expected rejection of unsupported props and token values.
2. Render a semantic element with children and native attributes; verify themed token resolution, responsive inheritance, logical-axis precedence, nested defaults, and `hidden` behavior.
3. Generate CSS with a non-default breakpoint set and verify behavior on both sides of a changed threshold. If generation is absent, mark the custom-theme requirement unmet.
4. Identify setup assumptions and any untested browsers, no-JavaScript and assistive-technology scenarios. A browser or automated scan does not establish WCAG conformance.

Do not silently repair a failing check or call an unsupported capability available. Report missing tools and failures so the recipient can decide whether the code is ready to copy.
