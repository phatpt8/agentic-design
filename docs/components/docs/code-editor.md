# Code Editor

**Status:** Initial unstyled native textarea wrapper for React web and native HTML. Syntax highlighting, execution, line numbers, and native-mobile implementations are not provided.

Code Editor accepts text using a native `textarea`; the browser owns editing, selection, undo, keyboard navigation, and form behavior. Provide a persistent visible label, a unique ID, and a form name when submitting. A placeholder is not a label. Native form submission without JavaScript requires a working endpoint. See the [shared input rules](../inputs/README.md).

## API

Import `CodeEditor` and `CodeEditorProps` from `agentic-design/docs`. The type is native React textarea props without `children` or `dangerouslySetInnerHTML`; native attributes and events are forwarded.

| Prop | Type and default | Meaning |
| --- | --- | --- |
| `id`, `name`, `form` | `string`; optional | Label association, submission key, and form owner. |
| `defaultValue`, `value` | Native React textarea values | Use `defaultValue` for uncontrolled input; `value` requires controlled state. Do not switch modes. |
| `spellCheck` | Native React `Booleanish`; default `false` | May be overridden by the consumer. |
| `rows`, `cols`, `required`, `disabled`, `readOnly`, `onChange` | Native textarea attributes | Forwarded; preserve native behavior. |
| `ref` | `Ref<HTMLTextAreaElement>` | The native textarea. |

## Examples

```html
<label for="code">Code</label>
<textarea id="code" name="code" spellcheck="false">const value = 1;</textarea>
```

```tsx
import { CodeEditor } from 'agentic-design/docs';
export function Example() {
  return <><label htmlFor="code">Code</label><CodeEditor id="code" name="code" defaultValue="const value = 1;" /></>;
}
```

This component does not run code or intercept Tab. [shadcn.io Code Editor](https://www.shadcn.io/ui/code-editor) describes a richer editor; choose and evaluate one separately when those capabilities are needed.
