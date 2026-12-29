# Divider

**Status:** Native HTML and an initial unstyled React web wrapper are available. Other platform implementations are not available.

## Anatomy

A native `hr` marks a thematic break. It provides structure without pretending to be an interactive splitter.

## Purpose and semantics

Divider renders a native horizontal `<hr>`, representing a thematic break between related sections. It is not a focusable separator or a resizable splitter. Use headings and meaningful content structure as well; do not rely on a line alone to explain relationships. When a line is purely decorative and conveys no thematic break, a CSS border is often preferable; `aria-hidden="true"` is available for a noninteractive decorative rule when appropriate.

## Component API

Import `Divider` and `DividerProps` from `agentic-design/content` after `npm run build`. `DividerProps` is React's `ComponentPropsWithoutRef<'hr'>` without `children` or `dangerouslySetInnerHTML`; the native `hr` is a void element. Native attributes and events are forwarded.

| Prop | Type and default | Contract |
| --- | --- | --- |
| `className`, `style`, `id`, `aria-*` | Native React `hr` attributes; optional | Forwarded. Do not suppress a meaningful thematic break from the accessibility tree. |
| `ref` | `Ref<HTMLHRElement>`; optional | Ref to the native rule. |
| `children`, `dangerouslySetInnerHTML` | Not accepted | The `hr` element cannot contain children. |

No vertical orientation, interactive behavior, spacing, visual variants, or token mappings are supplied. Browser styles apply unless the consumer adds CSS. If the rule is necessary to distinguish content, check its contrast and readability in context.

## Examples

### HTML

```html
<p>Project summary</p>
<hr>
<p>Next steps</p>
```

### React

```tsx
import { Divider } from 'agentic-design/content';

export function Sections() {
  return <><p>Project summary</p><Divider /><p>Next steps</p></>;
}
```

See the [shared web rendering guidance](../../foundation/semantic-html.md#shared-web-rendering) and [standalone example](../../../examples/icons-divider.html).
