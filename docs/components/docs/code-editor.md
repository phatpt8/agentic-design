# Code Editor

**Status:** A native textarea and an optional React web enhancement are available. It does not execute code, intercept Tab, or provide a full IDE, line numbers, or native-mobile implementations.

The browser owns textarea editing, selection, undo, keyboard navigation, and form behavior. Provide a persistent visible label, a unique ID, and a form name when submitting. A placeholder is not a label. Native form submission without JavaScript requires a working endpoint. See the [shared input rules](../inputs/README.md).

## Anatomy

A labeled `textarea` remains the editing surface. Optional syntax preview and copy controls add support without replacing native text editing.

## API

Import `CodeEditor`, `CodeEditorProps`, `CodeLanguage`, and `CopyLabels` from `agentic-design/docs`. Native React textarea attributes and events are forwarded; `children` and `dangerouslySetInnerHTML` are excluded.

| Prop | Type and default | Meaning |
| --- | --- | --- |
| `id`, `name`, `form` | `string`; optional | Label association, submission key, and form owner. |
| `defaultValue`, `value` | Native React textarea values | Use `defaultValue` for uncontrolled input; `value` requires controlled state. Do not switch modes. |
| `language` | `'text' \| 'html' \| 'css' \| 'javascript' \| 'typescript'`; default `'text'` | Adds a separate visual syntax preview after hydration when not `text`. The textarea remains the accessible editor. |
| `copy` | `boolean`; default `false` | Shows a copy control after hydration that reads the current textarea value. |
| `copyLabels` | `{ copy: string; copied: string; failed: string }`; optional | Localized button and status text; default English. |
| `previewLabel` | `string`; default `'Syntax preview'` | Visible label for the separate, accessibility-hidden mirror. |
| `previewLimitMessage` | `string`; optional | Localizable notice shown instead of the mirror when the source exceeds 20,000 UTF-16 code units. |
| `spellCheck` | Native React `Booleanish`; default `false` | May be overridden. |
| `rows`, `cols`, `required`, `disabled`, `readOnly`, `onChange`, `onInput` | Native textarea attributes | Forwarded; reset restores the textarea and updates the mirror. |
| `ref` | `Ref<HTMLTextAreaElement>` | The native textarea, including when enhancements add a wrapping `div`. |

The syntax preview is separate from the editable control, not an overlay; it is hidden from assistive technology to avoid repeating the same content. It appears only after hydration, so no stale mirror appears when JavaScript is unavailable. For source over 20,000 UTF-16 code units, the mirror is replaced by a notice to avoid duplicating a large document on every edit; the textarea and copy control remain usable. Highlighting, size limits, CSS, clipboard behavior, and fallback match [Code Block](code-block.md). Copy failure leaves manual selection available. A client-only React page still needs server-rendered or static markup for no-JavaScript use.

## Examples

```html
<label for="code">Code</label>
<textarea id="code" name="code" spellcheck="false">const value = 1;</textarea>
```

```tsx
import { CodeEditor } from 'agentic-design/docs';
import 'agentic-design/docs.css';
export function Example() {
  return <><label htmlFor="code">Code</label><CodeEditor id="code" name="code" defaultValue="const value = 1;" language="javascript" copy /></>;
}
```

For advanced editing needs, evaluate a dedicated editor against the project’s accessibility and platform requirements.
