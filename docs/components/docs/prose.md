# Prose

**Status:** Initial unstyled React web wrapper and native HTML. No typography stylesheet or content parser is provided.

Prose groups supplied rich text in a neutral `div`. The caller supplies meaningful headings, paragraphs, lists, and links; a generic wrapper does not create a landmark or document outline. React children are not a Markdown parser or HTML sanitizer. Use theme-aware consumer styling and check contrast, zoom, language, and reflow.

## Anatomy

A neutral `div` holds caller-supplied headings, paragraphs, lists, and links. Those children provide the structure rather than the wrapper inventing it.

## API

Import `Prose` and `ProseProps` from `agentic-design/docs`. `ProseProps` is React's `ComponentPropsWithoutRef<'div'>`; native attributes and events are forwarded.

| Prop | Type | Meaning |
| --- | --- | --- |
| `children` | `ReactNode`; optional | Semantically structured content. |
| `ref` | `Ref<HTMLDivElement>` | The native `div`. |
| `className`, `style`, `aria-*` | Native div attributes | Forwarded; no styles, roles, or parsing are added. |

## Examples

```html
<div><h2>Overview</h2><p>Read the guide.</p></div>
```

```tsx
import { Prose } from 'agentic-design/docs';
export function Example() {
  return <Prose><h2>Overview</h2><p>Read the guide.</p></Prose>;
}
```

See [shared web rendering](../../foundation/semantic-html.md#shared-web-rendering).
