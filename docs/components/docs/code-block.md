# Code Block

**Status:** Initial unstyled React web wrapper and native HTML. Syntax highlighting, a copy button, and native-mobile implementations are not provided.

Code Block presents literal preformatted source as `pre` containing `code`. The React wrapper treats `code` as text, so markup in the string is escaped rather than executed. Preserve whitespace and ensure long lines are readable at narrow widths. If consumer CSS makes the block scroll, provide an accessible name and keyboard-reachable scrolling where needed.

## API

Import `CodeBlock` and `CodeBlockProps` from `agentic-design/docs`. Native `pre` attributes, events, and the ref are forwarded; `children` and `dangerouslySetInnerHTML` are excluded.

| Prop | Type | Meaning |
| --- | --- | --- |
| `code` | `string`; required | Literal source text. |
| `ref` | `Ref<HTMLPreElement>` | The native `pre`. |
| `className`, `style`, `aria-*` | Native pre attributes | Forwarded; no language detection or styling is added. |

## Examples

```html
<pre><code>const value = 1;</code></pre>
```

```tsx
import { CodeBlock } from 'agentic-design/docs';
export function Example() {
  return <CodeBlock code="const value = 1;" />;
}
```

See [shadcn.io Code Block](https://www.shadcn.io/ui/code-block) for the reference's richer features and [shared web rendering](../../foundation/semantic-html.md#shared-web-rendering).
