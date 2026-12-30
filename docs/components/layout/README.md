# Layout primitives: shared contract

**Status:** Initial web implementation. React and standalone HTML/CSS are available; Vue and native iOS/Android mappings remain future work.

- [Aside](aside.md) — complementary content such as related links or contextual help.
- [Content Section](content-section.md) — an always-visible native section for related content.
- [Main](main.md) — a native main landmark and responsive content boundary.
- [Box](box.md) — a semantic wrapper with theme-aware utilities.
- [Container](container.md) — a content boundary and gutters.
- [Grid](grid.md) — a responsive arrangement of equal-width columns.
- [Stack](stack.md) — a one-dimensional arrangement of children.

## Shared values and responsive rules

The tables in these documents use the following TypeScript types. These types are exported from `agentic-design/layout`:

```ts
type Breakpoint = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
type Space = '0' | '4' | '8' | '12' | '16' | '24' | '32';
type Radius = '0' | '4' | '8' | '12';
type Responsive<T> = T | (Partial<Record<Breakpoint, T>> & { xs: T });
```

A string key such as `'4'` identifies a stable theme token (`--ad-space-4`), even when its configured value changes. `'0'` means zero without requiring a token. Radius keys resolve to `--ad-radius-*`. React rejects unknown keys; in plain HTML, unmatched data attributes have no generated styling. Neither path treats unknown keys as raw CSS. Box surface uses the existing `--ad-color-surface` token; additional size and surface roles remain future work.

A scalar applies at all viewport widths. An object uses `xs` as its required base; each provided breakpoint applies from that breakpoint upward until replaced by a later value. Initial breakpoint references are xs 0, sm 600, md 900, lg 1200, and xl 1536 CSS px. `xs` is the base at every viewport even if its reference value is customized. Values are ordered by the theme, not object insertion order. Theme customization must generate media queries from actual breakpoint values at build time or runtime; CSS custom properties cannot be used directly in media query conditions. These rules describe viewport breakpoints, not container queries.

Each component defaults to a `div`; `as` chooses an appropriate semantic HTML element. A React implementation should type native props and refs for the selected element under `strict: true`, reject incompatible props, and forward supported native attributes. Component utility props take precedence over similarly named native props. Other native attributes and refs are forwarded for the selected element. Import `agentic-design/layout.css` to provide the required layout styles.

For generated standalone React code, follow the [standalone generation guide](standalone-generation.md) for fallbacks, custom breakpoints, strict TypeScript setup, and evidence.

## Composition and validation

Use theme utilities for common layouts, with semantic HTML and native behavior. Default layout should work without JavaScript once the needed CSS is present. JSX examples use exports from `agentic-design/layout`. The [standalone HTML example](../../../examples/layout.html) uses the same CSS and requires no JavaScript. Run `npm run build` first to generate `dist/layout.css`.

Test each component with nested compositions, custom themes, breakpoints, browser zoom, text resizing, long content, right-to-left layouts, forced colors, and keyboard and screen reader behavior. Layout wrappers do not by themselves establish WCAG conformance. See [accessibility requirements](../../accessibility/requirements.md) and [platform adaptation](../../foundation/platform-adaptation.md).

## Installation and theming

Run `npm install` and `npm run build`, then import the components and stylesheet in a React application:

```tsx
import { Box, Container, Grid, Stack } from 'agentic-design/layout';
import 'agentic-design/layout.css';
```

The repository is currently private; consume it through a local workspace or local dependency. Styles use CSS custom properties with default fallbacks. `FoundationProvider` from `agentic-design/react` applies token and theme values to its subtree.

The distributed stylesheet uses the default breakpoint values. For customized breakpoints, call `createLayoutCss({ xs, sm, md, lg, xl })` during the consuming application's build and serve its returned CSS in place of `layout.css`. Pass the same breakpoint values to the provider's theme. CSS variables alone cannot change media-query thresholds. `maxWidth` uses those generated stylesheet breakpoints as well.

For plain HTML, copy the [standalone example](../../../examples/layout.html) and generated `dist/layout.css`; use the documented `ad-*` classes and `data-ad-*` attributes. No runtime JavaScript is needed for the layout.


## Native state and logical axes

Ordinary `hidden` must keep a primitive and its descendants out of layout and normal interaction even when its layout utilities set `display`. The shared stylesheet scopes that protection to the four primitives and leaves `hidden="until-found"` to native browser behavior; it does not polyfill unsupported browsers. `inert`, native disabled controls/fieldsets, and ARIA retain their distinct meanings.

Box applies `paddingInline` and `paddingBlock` along the CSS writing axes. Test writing mode and direction when composing non-horizontal content; source order stays the responsibility of the composition.
