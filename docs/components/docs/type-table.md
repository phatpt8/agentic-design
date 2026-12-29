# Type Table

**Status:** Initial unstyled React web component and native HTML. No TypeScript parser or automatic API extraction is included.

Type Table renders caller-provided API descriptions as a native table with a caption, column headers, and a row header for each name. The caller must keep names, types, defaults, and descriptions accurate and localized where needed. See the [table contract](../collections/table.md).

## Anatomy

A captioned `table` connects API names, types, defaults, and descriptions. Clear headers help people and tools read the reference as structured data.

## API

Import `TypeTable`, `TypeTableProps`, and `TypeTableRow` from `agentic-design/docs`. Native table attributes and the ref are forwarded; children are generated from rows.

| Prop | Type and default | Meaning |
| --- | --- | --- |
| `caption` | `string`; required | Meaningful table caption. |
| `rows` | `readonly { name: string; type: string; description: string; defaultValue?: string }[]`; required | Explicit textual API records. Missing defaults render as empty cells. |
| `labels` | `{ name: string; type: string; defaultValue: string; description: string }`; optional | Localizable headings; default English `Name`, `Type`, `Default`, `Description`. |
| `ref` | `Ref<HTMLTableElement>` | The native table. |
| `className`, `style`, native table attributes | Native React attributes | Forwarded; no styling or parsing is added. |

## Examples

```html
<table><caption>Properties</caption><thead><tr><th scope="col">Name</th><th scope="col">Type</th><th scope="col">Default</th><th scope="col">Description</th></tr></thead><tbody><tr><th scope="row"><code>value</code></th><td><code>string</code></td><td></td><td>Text</td></tr></tbody></table>
```

```tsx
import { TypeTable } from 'agentic-design/docs';
export function Example() {
  return <TypeTable caption="Properties" rows={[{name:'value', type:'string', description:'Text'}]} />;
}
```

Keep the reference accurate as the API evolves.
