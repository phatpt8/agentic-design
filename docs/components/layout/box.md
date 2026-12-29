# Box

**Status:** Initial React and HTML/CSS web implementation. Native and Vue implementations remain future work.

## Anatomy

Box is a neutral wrapper with optional layout utilities. Its element and content are chosen by the caller, so styling does not invent a landmark.

## Purpose

Box is a neutral, theme-aware wrapper for a region that needs a small set of layout or surface utilities. Use a more specific primitive when its responsibility better matches the task.

## Props

All props are optional. `Responsive<T>`, `Space`, and `Radius` follow the [shared rules](README.md#shared-values-and-responsive-rules).

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `as` | HTML element type | `div` | Choose the element and its native semantics. |
| `padding` | `Responsive<Space>` | `'0'` | Padding on all sides. |
| `paddingInline` | `Responsive<Space>` | Unset | Override inline padding. |
| `paddingBlock` | `Responsive<Space>` | Unset | Override block padding. |
| `margin` | `Responsive<Space>` | `'0'` | Margin on all sides. |
| `display` | `Responsive<'block' \| 'flex' \| 'inline-flex'>` | `'block'` | Layout display mode. |
| `width` | `Responsive<'auto' \| 'full'>` | `'auto'` | `full` maps to available inline width. |
| `background` | `'transparent' \| 'surface'` | `'transparent'` | Surface role. |
| `radius` | `Responsive<Radius>` | `'0'` | Corner radius role. |

Precedence: axis-specific padding overrides `padding` on that axis at the same breakpoint. Responsive inheritance is resolved per prop first; the axis prop then wins for its axis. Supported native attributes, children, events, and refs follow the selected element. Further utility props require an explicit contract rather than unrestricted CSS injection.

## Theme and responsive behavior

For standalone React generation, use the [token fallback table, breakpoint generation, setup, and verification guide](standalone-generation.md).

Spacing and radius keys use `--ad-space-*` and `--ad-radius-*`; `surface` maps to the currently available `--ad-color-surface`. A consuming implementation must document CSS fallback values and behavior when a token or theme is unavailable. Breakpoint values follow the shared viewport rules. Avoid fixed heights and permit children to wrap or grow.

## Accessibility

Box adds no role, accessible name, focusability, or keyboard behavior by default. Choose semantic elements based on the content; provide labels for landmarks when needed and avoid nesting invalid HTML. A surface color must remain usable with its foreground and focus indicators. Test at enlarged text and in forced colors.

## Usage

### Native HTML

Load the built `dist/layout.css` in the page; see the [layout setup](README.md). The layout does not require JavaScript.

```html
<section class="ad-box" data-ad-padding-xs="16" data-ad-background="surface"
         aria-labelledby="summary-title">
  <h2 id="summary-title">Summary</h2>
  <p>Current information.</p>
</section>
```

### React

```tsx
import { Box } from 'agentic-design/layout';
import 'agentic-design/layout.css';

export function BoxExample() {
  return (
    <Box as="section" aria-labelledby="summary-title" padding={{ xs: '16', md: '24' }} background="surface" radius="8">
      <h2 id="summary-title">Summary</h2>
      <p>Current information.</p>
    </Box>
  );
}
```

## Evaluation and open decisions

Verify selected element semantics and native props/ref typing; token resolution, responsive inheritance, axis precedence, and theme overrides; and overflow, contrast, zoom, and RTL. Polymorphic TypeScript props are implemented; their compatibility across declared React versions still needs an evaluation matrix. Utility expansion and non-web mappings remain open.
