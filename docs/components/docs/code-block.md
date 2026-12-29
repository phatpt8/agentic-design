# Code Block

**Status:** Native HTML and a React web component are available. Optional client-side highlighting and copy controls are available; native-mobile implementations are not provided.

Code Block presents literal source as `pre` containing `code`. React renders source as text, so markup in it is escaped rather than executed. Preserve whitespace and ensure long lines are readable at narrow widths. When highlighting is requested, the block defaults to a keyboard-focusable region named “Code” so overflow can be scrolled; supply a distinct localized `aria-label` or `aria-labelledby` when needed. For a plain block made scrollable by consumer CSS, provide equivalent keyboard and naming behavior. Highlight color is supplemental and must remain readable against the actual background.

## Anatomy

A `pre` contains literal `code`; optional copy controls sit alongside it. Preserved formatting and text rendering make examples easier to read and reuse safely.

## API

Import `CodeBlock`, `CodeBlockProps`, `CodeLanguage`, and `CopyLabels` from `agentic-design/docs` after `npm run build`. Native `pre` attributes, events, and the ref are forwarded; `children` and `dangerouslySetInnerHTML` are excluded.

| Prop | Type and default | Meaning |
| --- | --- | --- |
| `code` | `string`; required | Literal source text. |
| `language` | `'text' \| 'html' \| 'css' \| 'javascript' \| 'typescript'`; default `'text'` | Request optional highlighting for a supported language. |
| `copy` | `boolean`; default `false` | Add an optional copy control after hydration. The control wraps the `pre` in a `div`; the forwarded ref and native props still target `pre`. |
| `copyLabels` | `{ copy: string; copied: string; failed: string }`; optional | Localize the control and live feedback; defaults are English. |
| `ref` | `Ref<HTMLPreElement>` | The native `pre`. |
| `className`, `style`, `aria-*` | Native pre attributes | Forwarded. For highlighted blocks, `tabIndex=0`, `role="region"`, and name “Code” are defaults; native props can override them. |

Import optional `agentic-design/docs.css` for token colors. Local `--ad-code-keyword`, `--ad-code-string`, and `--ad-code-comment` overrides are not Studio-exported tokens. The stylesheet falls back to `currentColor` and uses weight, underline, and italic styling to distinguish token types. Check any custom colors against the actual background, including forced colors. Without CSS the code is still readable as plain text.

Highlighting uses [lowlight](https://github.com/wooorm/lowlight) and [highlight.js](https://highlightjs.org/) with only the listed grammars. The highlighter is dynamically imported after hydration, waits 150ms after changes, and renders text until ready. Inputs over 20,000 UTF-16 code units and failed or unsupported highlights remain plain text. Tokenization still occurs on the main thread: measure with representative content and devices; this limit is not a universal performance guarantee. A host bundler may or may not split the dynamically imported code.

Copy requires JavaScript, a secure context, and browser clipboard permission. The button appears only after hydration; success or failure is reported in a polite status, including on repeated attempts. The optional stylesheet gives it the foundation’s preferred 44 × 44 CSS-pixel minimum; without the stylesheet, supply an equivalent target in the host. If it fails, select and copy manually. The server-rendered code remains available without JavaScript.

## Examples

```html
<pre><code>const value = 1;</code></pre>
```

```tsx
import { CodeBlock } from 'agentic-design/docs';
import 'agentic-design/docs.css';
export function Example() {
  return <CodeBlock code="const value = 1;" language="javascript" copy />;
}
```

The stylesheet import requires a host build that handles CSS imports. See [shared web rendering](../../foundation/semantic-html.md#shared-web-rendering).
