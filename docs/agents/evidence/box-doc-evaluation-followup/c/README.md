Copy `Box.tsx`, `box.css`, and `generate-breakpoints.mjs` into your React TypeScript project. Load `box.css` through your bundler or an HTML stylesheet link. Requires React and its TypeScript types, JSX support, and a browser supporting CSS custom properties, logical properties, and media queries.

```tsx
import { Box } from './Box';
import './box.css';

<Box as="section" aria-labelledby="summary-title" padding={{ xs: '16', md: '24' }} background="surface" radius="8">
  <h2 id="summary-title">Summary</h2>
  <p>Current information.</p>
</Box>
```

Defaults: breakpoints 0, 600, 900, 1200, 1536 CSS pixels; spacing and radius use their numeric pixel values, zero is 0, and surface is white. Supply `--ad-space-N`, `--ad-radius-N`, and `--ad-color-surface` to override. To customize viewport thresholds, edit `points` in `generate-breakpoints.mjs`, then run `node generate-breakpoints.mjs` to regenerate the CSS. Keep values aligned with your theme. Values must be strictly increasing integers in 0–10000; xs remains unconditional.

Strict TypeScript compilation was tested with React 19.3.1, @types/react 19.3.4, and TypeScript 7.1.2, including native attributes, a ref, and expected invalid props and tokens. Browser rendering, non-default threshold behavior, no-JavaScript rendering, assistive technology, forced colors, and other React/browser versions have not been tested; validate these in your consumer before relying on them. `check.tsx` contains the compilation fixture.
