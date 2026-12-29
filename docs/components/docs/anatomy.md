# Anatomy

**Status:** Initial unstyled React web wrapper and native HTML. No automated diagram layout or native-mobile implementation is provided.

Anatomy presents an illustration and its caption as a native `figure` and `figcaption`. The caller provides a meaningful caption and accessible illustration or equivalent text; color and visual callouts alone are insufficient. Complex relationships may need a nearby textual explanation.

## Anatomy

A native `figure` contains an illustration and a `figcaption`. The caption gives people and tools context for the relationship being explained.

## API

Import `Anatomy` and `AnatomyProps` from `agentic-design/docs` after `npm run build`. Native figure attributes and events are forwarded.

| Prop | Type | Meaning |
| --- | --- | --- |
| `caption` | `ReactNode`; required | Meaningful `figcaption` content. |
| `children` | `ReactNode`; optional | Illustration or explanation valid in a figure. |
| `ref` | `Ref<HTMLElement>` | The native figure. |
| `className`, `style`, `aria-*` | Native figure attributes | Forwarded; no diagram or styling is generated. |

## Examples

```html
<figure><p>Label and control</p><figcaption>Control anatomy</figcaption></figure>
```

```tsx
import { Anatomy } from 'agentic-design/docs';
export function Example() {
  return <Anatomy caption="Control anatomy"><p>Label and control</p></Anatomy>;
}
```

See the [shared web rendering guidance](../../foundation/semantic-html.md#shared-web-rendering).
