# Standalone Box

Copy `Box.tsx`, `box.template.css`, and `generate-breakpoints.mjs` into your React project. Run `node generate-breakpoints.mjs` in that directory and load the resulting `box.css` through your bundler or an HTML stylesheet link. To use different breakpoints, edit `points` in the generator to match your theme and regenerate; `xs` is always the unconditional base. Breakpoints must be increasing integers from 0 to 10000. Defaults are 0, 600, 900, 1200, and 1536 CSS pixels.

```tsx
import { Box } from './Box';
import './box.css'; // Your bundler must support CSS imports.

export function Summary() {
  return <Box as="section" aria-labelledby="summary-title" padding={{ xs: '16', md: '24' }} background="surface" radius="8">
    <h2 id="summary-title">Summary</h2><p>Current information.</p>
  </Box>;
}
```

In TypeScript setups without a CSS module declaration, add `declare module '*.css';` to a `.d.ts` included in the project. Requires React and its TypeScript types, a bundler supporting TSX, CSS custom properties and logical properties, and browsers supporting the media queries used here. Theme overrides use `--ad-space-N`, `--ad-radius-N`, and `--ad-color-surface`. Missing spacing/radius tokens fall back to their numeric pixel values, zero to `0`, and surface to white. The caller must ensure foreground and focus indicator contrast. The component adds no role, name, or keyboard behavior. `hidden="until-found"` depends on native browser support.

Validation: strict TypeScript compilation of `Box.tsx` and `check.tsx` passed using React 19.3.1, @types/react 19.3.4, and TypeScript 7.1.2 with `--ignoreConfig --noEmit --strict --skipLibCheck --jsx react-jsx --moduleResolution bundler --target es2020 --module esnext`. The generator ran for default breakpoints. Browser rendering, non-default threshold behavior, zoom, forced colors, RTL/writing modes, no-JavaScript behavior, assistive technology, and other React/browser versions have not been tested. Accessibility conformance is not established.
