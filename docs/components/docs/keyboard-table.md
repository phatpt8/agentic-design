# Keyboard Table

**Status:** Initial unstyled React web component and native HTML. It documents shortcuts; it does not implement them.

Keyboard Table renders a native table with a caption, column headers, and key names marked as `kbd`. Explain the action and ensure shortcuts actually work in the host product. Choose localized key names for the target platform and do not rely on a shortcut as the only way to complete an action. See the [table contract](../collections/table.md).

## Anatomy

A captioned `table` connects keyboard input, marked with `kbd`, to an action. Header relationships make the reference easier to navigate.

## API

Import `KeyboardTable`, `KeyboardTableProps`, and `KeyboardTableRow` from `agentic-design/docs`. Native table attributes and the ref are forwarded; children are generated from the rows.

| Prop | Type and default | Meaning |
| --- | --- | --- |
| `caption` | `string`; required | Meaningful table caption. |
| `rows` | `readonly { keys: string; action: string }[]`; required | Visible key and action for each row. |
| `labels` | `{ keys: string; action: string }`; default English `Keys`, `Action` | Localizable column headings. |
| `ref` | `Ref<HTMLTableElement>` | The native table. |
| `className`, `style`, native table attributes | Native React attributes | Forwarded; no styling or shortcuts are added. |

## Examples

```html
<table><caption>Keyboard commands</caption><thead><tr><th scope="col">Keys</th><th scope="col">Action</th></tr></thead><tbody><tr><th scope="row"><kbd>Enter</kbd></th><td>Submit</td></tr></tbody></table>
```

```tsx
import { KeyboardTable } from 'agentic-design/docs';
export function Example() {
  return <KeyboardTable caption="Keyboard commands" rows={[{keys:'Enter', action:'Submit'}]} />;
}
```

The caller supplies accurate, nonempty content and checks table readability in context.
