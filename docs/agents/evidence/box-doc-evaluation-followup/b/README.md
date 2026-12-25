Copy Box.tsx, box.css, box.template.css and generate-breakpoints.mjs to your application. Load box.css with your bundler or a stylesheet link. React, React DOM, React type definitions and a JSX-capable TypeScript bundler are required. The implementation uses modern CSS custom properties, logical properties and viewport media queries.

```tsx
import { Box } from './Box';
import './box.css';
<Box as="section" aria-labelledby="heading" padding={{ xs: '16', md: '24' }} background="surface" radius="8">
  <h2 id="heading">Summary</h2>
</Box>
```

Defaults are 0 for spacing and radius, Npx for nonzero token N, and #ffffff for surface; matching --ad-space-N, --ad-radius-N and --ad-color-surface properties override them. For custom breakpoints, edit the five values in generate-breakpoints.mjs to match your theme and run `node generate-breakpoints.mjs`. It regenerates box.css from the complete template; xs always applies as the base. Defaults are 0, 600, 900, 1200, 1536 CSS pixels.

Validation: strict TypeScript compilation (React 19.3.1, @types/react 19.3.4, TypeScript 7.1.2) covered native attributes, a ref, and expected invalid props/tokens. Playwright Chromium checked server-rendered semantics, children, token overrides, responsive inheritance, logical padding precedence, nested reset, ordinary hidden, and the 900px breakpoint; a regenerated 950px breakpoint was checked at 949px and 950px. Other React versions and browsers, no-JavaScript page loading, RTL and vertical writing, zoom, forced colors and assistive technologies were not tested. Using a custom React component as `as` is accepted by the type signature but is outside the documented HTML-element contract; use HTML tags.
