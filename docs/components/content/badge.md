# Badge

**Status:** Native HTML and an initial unstyled React web wrapper are available. Other platform implementations are not available. Accessibility depends on the surrounding content and context.

## Anatomy

A native `span` holds a short, visible label. The words carry the meaning, so the status is not communicated by color alone.

## Purpose and semantics

A Badge presents a short, static label such as an item's status. It renders a native inline `span` and does not add a role, live announcement, interaction, or visual treatment. Include enough surrounding context to explain the label; do not rely on color, an icon, or position alone. Use a button for an action and a live region only when an update needs announcement.

## Component API

Import `Badge` and `BadgeProps` from `agentic-design/content` after `npm run build`. `BadgeProps` is React's `ComponentPropsWithoutRef<'span'>`; attributes and events are forwarded.

| Prop | Type and default | Contract |
| --- | --- | --- |
| `children` | `ReactNode`; optional in the type | Supply a concise, meaningful visible label. |
| `className`, `style`, `title`, `aria-*`, events | Native React span attributes; optional | Forwarded. Do not rely on a tooltip or color to convey the label. |
| `ref` | `Ref<HTMLSpanElement>`; optional | Ref to the native span. |

No variants, color, size, count formatting, token mappings, or announcement behavior are supplied. Consumer styles should use appropriate foundation tokens and preserve readable contrast, text resizing, and wrapping.

## Examples

### HTML

```html
<p>Status: <span>Draft</span></p>
```

### React

```tsx
import { Badge } from 'agentic-design/content';

export function ProjectStatus() {
  return <p>Status: <Badge>Draft</Badge></p>;
}
```

See the [shared web rendering guidance](../../foundation/semantic-html.md#shared-web-rendering) and [standalone example](../../../examples/feedback.html).
