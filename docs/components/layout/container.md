# Container

**Status:** Initial React and HTML/CSS web implementation. Native and Vue implementations remain future work.

## Purpose

Container creates a centered boundary for a page or section, with a consistent inline gutter and an optional maximum content width. It does not choose the page's landmarks on the consumer's behalf.

## Props

Defaults in this table describe the React wrapper. In standalone HTML, explicitly include `data-ad-max-width="lg"` to reproduce its default width constraint. The `.ad-container` class alone is fluid; an absent max-width attribute does not select `lg`. See the [native HTML example](#native-html).

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `as` | HTML element type | `div` | Select a semantic element when appropriate. |
| `maxWidth` | `'sm' \| 'md' \| 'lg' \| 'xl' \| 'none'` | `'lg'` | Constrain outer container width to the selected theme breakpoint reference; `none` is fluid. |
| `gutter` | `Responsive<Space>` | `'16'` | Padding on each inline side, inside the outer width. |

The outer width is at most the available parent width and, when constrained, the selected reference value; centering uses logical inline margins. `maxWidth` uses the theme breakpoint reference as an initial convenience, not a claim that every layout should use that width. The default 16px gutter is a token key and responds to theme overrides.

## Theme and responsive behavior

Gutters resolve from `--ad-space-*`. Width references use the configured `sm`, `md`, `lg`, and `xl` breakpoint values as length values; implementation must define how these values are emitted for each target. `gutter` supports the [shared responsive rules](README.md#shared-values-and-responsive-rules). Safe-area handling is a future opt-in contract; do not assume the initial gutter automatically includes device insets.

## Accessibility

`as="main"` is appropriate only for the page's main content; avoid duplicate main landmarks. Do not clip enlarged, translated, or unbroken content, and preserve focus visibility. Evaluate at narrow widths, zoom, and different writing directions.

## Usage

### Native HTML

Load the built `dist/layout.css` in the page; see the [layout setup](README.md). The layout does not require JavaScript.

```html
<main class="ad-container" data-ad-max-width="lg" data-ad-gutter-xs="16">
  <h1>Overview</h1>
  <p>Page content.</p>
</main>
```

### React

```tsx
import { Container } from 'agentic-design/layout';
import 'agentic-design/layout.css';

export function ContainerExample() {
  return (
    <Container as="main" maxWidth="lg" gutter={{ xs: '16', md: '24' }}>
      <h1>Overview</h1>
      <p>Page content.</p>
    </Container>
  );
}
```

## Evaluation and open decisions

Check fluid and constrained widths, gutters, native props/ref typing, parent sizing, nested containers, overflow, and RTL. Whether distinct content-width tokens and automatic safe-area handling should replace the initial breakpoint-based widths remains open.
