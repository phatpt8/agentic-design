# Grid

**Status:** Initial React and HTML/CSS web implementation. Native and Vue implementations remain future work.

## Anatomy

Grid arranges direct children in responsive columns. Keeping source order meaningful helps reading and keyboard navigation when the layout changes.

## Purpose

Grid arranges direct children in equal-width columns with a consistent gap. It adapts the number of columns to the viewport while keeping source order meaningful.

## Props

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `as` | HTML element type | `div` | Choose an appropriate wrapper element. |
| `columns` | `Responsive<1 \| 2 \| 3 \| 4 \| 6 \| 12>` | `1` | Number of equal-width columns. |
| `gap` | `Responsive<Space>` | `'16'` | Gap between rows and columns. |
| `alignItems` | `Responsive<'start' \| 'center' \| 'end' \| 'stretch'>` | `'stretch'` | Cross-axis alignment of items. |

Every direct child occupies one column in source order. Column spanning, dense placement, masonry, and automatic minimum-width tracks are not part of this initial implementation. It uses CSS Grid for these two-dimensional tracks; the project's default flexbox approach remains suitable for one-dimensional composition.

## Theme and responsive behavior

`gap` resolves from `--ad-space-*`; `columns`, `gap`, and alignment follow the [shared responsive rules](README.md#shared-values-and-responsive-rules). Columns must allow their contents to shrink when possible; long unbreakable content requires a documented overflow strategy. A narrow or zoomed viewport uses the applicable lower breakpoint value without dropping content.

## Accessibility

This is visual layout, not an ARIA grid or a data table. Use a semantic table for tabular data and the proper interactive pattern if keyboard grid navigation is required. Do not visually reorder content in a way that changes its meaning relative to DOM or keyboard order. If `as="ul"` is used, children must be valid list items.

## Usage

### Native HTML

Load the built `dist/layout.css` in the page; see the [layout setup](README.md). The layout does not require JavaScript.

```html
<ul class="ad-grid" data-ad-columns-xs="1" data-ad-columns-md="2" data-ad-gap-xs="16">
  <li>First item</li>
  <li>Second item</li>
</ul>
```

### React

```tsx
import { Grid } from 'agentic-design/layout';
import 'agentic-design/layout.css';

export function GridExample() {
  return (
    <Grid as="ul" columns={{ xs: 1, md: 2, lg: 3 }} gap="16">
      <li>First item</li>
      <li>Second item</li>
      <li>Third item</li>
    </Grid>
  );
}
```

## Evaluation and open decisions

Check column counts and gap resolution at boundaries, custom breakpoint themes, large content, RTL, and DOM/focus order. Verify native element, props, and refs. The initial column set and CSS Grid implementation are selected. Item spanning, additional track strategies, and semantic list reset behavior remain future design decisions.
