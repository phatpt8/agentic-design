# Text

**Status:** Native HTML and an initial unstyled React web wrapper are available. Vue and native mobile wrappers are not implemented. Accessibility depends on the surrounding content.

## Anatomy

A native text element holds the supplied content. Choose its meaning from the surrounding sentence, so visual styling does not replace semantics.

## Purpose and semantics

Use Text for ordinary text and short passages. It defaults to an inline `span` and may render a paragraph (`p`), importance (`strong`), emphasis (`em`), or small print (`small`). Select the element for its meaning, not merely its appearance. Use native headings for document structure, a link for navigation, and a button for actions. A paragraph cannot contain another paragraph or other invalid block content.

## Component API

Import `Text` and the `TextProps` type from `agentic-design/content` after `npm run build`. The unstyled React wrapper adds no role, styling, or interaction and forwards native attributes and a ref to the chosen element.

| Prop | Type and default | Contract |
| --- | --- | --- |
| `as` | `'span' \| 'p' \| 'strong' \| 'em' \| 'small'`; default `'span'` | Selects the rendered native element and its semantics. Other elements and custom components are outside this API. |
| `children` | `ReactNode`; optional | Text or content valid inside the selected element. |
| `ref` | `Ref` to the selected DOM element; optional | For example, `HTMLParagraphElement` when `as="p"`. |
| `lang`, `dir`, `className`, `style`, `aria-*`, events | Native React attributes for the selected element | Forwarded. Supply language and direction when they differ from the surrounding text. |

`TextProps<'p'>` describes the paragraph variant. No typography variants, colors, or token mappings are supplied; browser styles or consumer CSS apply. Use theme tokens in consumer styling where appropriate, and check contrast, zoom, wrapping, and language in context.

## Examples

### HTML

```html
<p>Your changes are <strong>ready</strong> to review.</p>
```

### React

```tsx
import { Text } from 'agentic-design/content';

export function StatusText() {
  return <Text as="p">Your changes are <Text as="strong">ready</Text> to review.</Text>;
}
```

See the [shared web rendering guidance](../../foundation/semantic-html.md#shared-web-rendering) and [standalone example](../../../examples/content.html).
