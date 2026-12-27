# Table

**Status:** Native HTML and an initial unstyled React web wrapper are available. Virtualized tables, Vue, and native-mobile implementations are not provided.

## Purpose and semantics

Table displays data with genuine row and column relationships. It renders a native `table`; callers compose the appropriate `caption`, `thead`, `tbody`, `tr`, `th`, and `td` elements. The [shadcn Table reference](https://ui.shadcn.com/docs/components/base/table) demonstrates composable table parts; this implementation keeps the native elements directly available rather than adding wrappers for every part. The [W3C table tutorial](https://www.w3.org/WAI/tutorials/tables/) explains header and cell associations.

Give the table a meaningful caption where appropriate and mark column and row headers with `th` and `scope` or the explicit associations required for complex headers. Preserve source order and let content reflow; if horizontal scrolling is needed, make the scroll container discoverable and keyboard accessible. Check zoom, small screens, and actual assistive technology. Do not apply grid roles, add keyboard navigation, or use a table for layout without a separate contract.

## Component API

Import `Table` and `TableProps` from `agentic-design/collections` after `npm run build`. `TableProps` is React's `ComponentPropsWithoutRef<'table'>`; native attributes, events, and refs are forwarded.

| Prop | Type and default | Contract |
| --- | --- | --- |
| `children` | `ReactNode`; optional in the type | Valid native table structure, including an appropriate caption and headers. |
| `id`, `className`, `style`, `aria-*`, events | Native React table attributes | Forwarded; consumers own semantics and presentation. |
| `ref` | `Ref<HTMLTableElement>`; optional | Ref to the native table. |

No styles, sorting, selection, filtering, virtualization, data fetching, or pagination state are supplied. Use the independent [Pagination](../navigation/pagination.md) with the same page model used by a list; callers fetch or slice the appropriate rows.

## Examples

### HTML

```html
<table>
  <caption>Project status</caption>
  <thead><tr><th scope="col">Project</th><th scope="col">Status</th></tr></thead>
  <tbody><tr><td>Atlas</td><td>Active</td></tr></tbody>
</table>
```

### React

```tsx
import { Table } from 'agentic-design/collections';

export function ProjectsTable() {
  return <Table><caption>Project status</caption><thead><tr><th scope="col">Project</th><th scope="col">Status</th></tr></thead><tbody><tr><td>Atlas</td><td>Active</td></tr></tbody></Table>;
}
```

Native table markup works without JavaScript. For large datasets, start with server pagination or measured rendering improvements; a future virtualized table must separately preserve table relationships, focus, and an accessible nonvirtualized alternative. The [virtualized table reference](https://www.shadcn.io/blocks/tables-virtualized) illustrates windowed rendering and its implementation scope; it is not included here.
