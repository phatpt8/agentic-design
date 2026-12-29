# Stack

**Status:** Initial React and HTML/CSS web implementation. Native and Vue implementations remain future work.

## Anatomy

Stack arranges direct children in a row or column with a consistent gap. Content remains in source order as the layout adapts.

## Purpose

Stack arranges direct children in a single row or column with a theme-based gap. It is suitable for common groups such as form fields, text blocks, and action rows.

## Props

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `as` | HTML element type | `div` | Choose the wrapper element. |
| `direction` | `Responsive<'row' \| 'column'>` | `'column'` | Main-axis direction. |
| `gap` | `Responsive<Space>` | `'16'` | Space between children. |
| `align` | `Responsive<'start' \| 'center' \| 'end' \| 'stretch'>` | `'stretch'` | Cross-axis alignment. |
| `justify` | `Responsive<'start' \| 'center' \| 'end' \| 'between'>` | `'start'` | Main-axis distribution. |
| `wrap` | `Responsive<boolean>` | `false` | Allow items to wrap when space is constrained. |

Use native flexbox and `gap` on the web where supported. The component should not inject margins into children. `row` follows the document's inline direction; avoid reversing visual order independently of source order.

## Theme and responsive behavior

`gap` resolves from `--ad-space-*`. All responsive props follow the [shared responsive rules](README.md#shared-values-and-responsive-rules). For an action row, consider wrapping or switching to a column at narrow widths so labels remain visible. Behavior with a single oversized unbreakable child requires a documented overflow strategy.

## Accessibility

Stack adds no interaction, role, or focus stop. Choose list semantics when children form a list and preserve a logical reading and keyboard order. Wrapping must not separate controls from their labels or obscure focus. Verify text scaling and right-to-left layouts.

## Usage

### Native HTML

Load the built `dist/layout.css` in the page; see the [layout setup](README.md). The layout does not require JavaScript.

```html
<div class="ad-stack" data-ad-gap-xs="8">
  <p>First line</p>
  <p>Second line</p>
</div>
```

### React

```tsx
import { Stack } from 'agentic-design/layout';
import 'agentic-design/layout.css';

export function StackExample() {
  return (
    <Stack as="section" aria-labelledby="actions-title" direction={{ xs: 'column', sm: 'row' }} gap="8" wrap>
      <h2 id="actions-title">Actions</h2>
      <button type="button">Save</button>
      <button type="button">Cancel</button>
    </Stack>
  );
}
```

## Evaluation and open decisions

Verify direction, wrap, gap and breakpoint fallback; native element and ref typing; focus order and visible focus; RTL and enlarged text. Alignment names are defined in the current API. Additional overflow behavior and non-web mappings remain open.
