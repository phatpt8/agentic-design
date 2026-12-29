# List Item

**Status:** Native HTML and an initial unstyled React web wrapper are available. Other platform implementations are not available.

## Anatomy

A native `li` belongs inside a list and contains one item’s content. Links and buttons inside it keep their own native behavior.

## Purpose and semantics

List Item represents one item inside a native `ul` or `ol`. It renders `li` and should be a valid child of a list; do not use it as a generic visual container. Interactive descendants keep their own native semantics and keyboard behavior.

## Component API

Import `ListItem` and `ListItemProps` from `agentic-design/collections` after `npm run build`. `ListItemProps` is React's `ComponentPropsWithoutRef<'li'>`; attributes, events, and the ref are forwarded.

| Prop | Type and default | Contract |
| --- | --- | --- |
| `children` | `ReactNode`; optional | Content valid within `li`. |
| `value` | `number`; optional | Native ordinal override when the item belongs to an ordered list. |
| `id`, `className`, `style`, `aria-*`, events | Native React `li` attributes | Forwarded; no styling or interaction is added. |
| `ref` | `Ref<HTMLLIElement>`; optional | Ref to the native item. |

## Examples

### HTML

```html
<ul><li>Atlas</li></ul>
```

### React

```tsx
import { List, ListItem } from 'agentic-design/collections';

export function Project() {
  return <List><ListItem>Atlas</ListItem></List>;
}
```

See the [List contract](list.md) and [shared web rendering guidance](../../foundation/semantic-html.md#shared-web-rendering).
