# List

**Status:** Native HTML and an initial unstyled React web wrapper are available. An optional React-only [virtualized list](virtual-list.md) is available separately. Other platform implementations are not available.

## Anatomy

A native `ul` or `ol` contains list items in meaningful order. The browser exposes the grouping and whether sequence matters.

## Purpose and semantics

A List groups related items in meaningful source order. Use an unordered list (`ul`) when order is not meaningful and an ordered list (`ol`) when sequence matters. Direct children must be valid list items. Use a table for genuinely tabular data, not a list that only looks like a table. Lists contain the content supplied by the caller; they do not fetch, sort, filter, paginate, or manage selection.

## Component API

Import `List` and `ListProps` from `agentic-design/collections` after `npm run build`. The unstyled wrapper forwards native attributes and its ref.

| Prop | Type and default | Contract |
| --- | --- | --- |
| `as` | `'ul' \| 'ol'`; default `'ul'` | Choose native unordered or ordered semantics. |
| `children` | `ReactNode`; optional in the type | Supply valid list items, typically [ListItem](list-item.md). |
| `start`, `reversed`, `type` | Native ordered-list attributes | Available when `as="ol"`; follow browser semantics. |
| `id`, `className`, `style`, `aria-*`, events | Native React attributes for the selected element | Forwarded. Supply a label where needed to distinguish lists. |
| `ref` | `Ref<HTMLUListElement>` or `Ref<HTMLOListElement>` | Matches the chosen element. |

No styling, theme mapping, virtualization, or data management is added. Normal native lists include every rendered item and work in static or server-rendered HTML without JavaScript.

## Examples

### HTML

```html
<ul><li>Atlas</li><li>Beacon</li></ul>
```

### React

```tsx
import { List, ListItem } from 'agentic-design/collections';

export function Projects() {
  return <List><ListItem>Atlas</ListItem><ListItem>Beacon</ListItem></List>;
}
```

For data too large to render comfortably, measure representative content first. Paginate at the data source when appropriate; the shared [Pagination](../navigation/pagination.md) can navigate list pages. The [optional virtualized list](virtual-list.md) has important accessibility and server-rendering tradeoffs.
