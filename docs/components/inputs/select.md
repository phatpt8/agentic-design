# Select

**Status:** Initial unstyled React web implementation: `Select` from `agentic-design/inputs`. Native HTML works independently. Owner, version, comprehensive support matrix, theme mappings and native-platform adapters remain open.

## At a glance

| Question | Decision |
| --- | --- |
| Purpose | Select one value from a list of known options. |
| Native element | `<select>` with a visible associated label and native `<option>` elements. |
| State | Browser-managed selection; React uses `defaultValue` on the select for an uncontrolled initial value. |
| Naming | Label and unique ID name the control; `name` is the submitted key and each option's `value` is its submitted choice. |
| Scope | Native single select. Multi-select and custom searchable/composite dropdowns need separate contracts. |

## Contract

Give the select a visible `<label>` and meaningful option labels; provide an explicit, stable `value` for every option. Use a nonempty `name` for form submission. An enabled named select submits an eligible selected option's value; a disabled select or disabled selected option is omitted. Do not use the first option's visible wording as a substitute for the select's label. Use `<optgroup label="…">` only when it clarifies a longer list.

Make the initial selection deliberate. HTML `selected` marks a default option; React uncontrolled JSX uses `defaultValue` on `<select>`, not `selected` on `<option>`. For a required unanswered state, a single-select can use a first option with `value=""`, and `required` makes that placeholder invalid until a valid nonempty option is selected. If the placeholder is disabled, users generally cannot return to it after making a selection; choose this behavior intentionally. Server validation still applies. `readonly` is not a native select state; use `disabled` only when unavailable and account for its omission from form data.

Keep native selection, focus and keyboard behavior; browser and operating-system menus can differ. Do not replace the select with a custom popup or duplicate its ARIA role and keys in this initial scope. Preserve `id`, `name`, `required`, `disabled`, form association, native events, descriptions and `HTMLSelectElement` ref in a future implementation. Follow the [shared input rules](README.md) for errors, labels, validation, accessibility and theming.


## React component API

Import `Select` and its exported `SelectProps` type from `agentic-design/inputs` after `npm run build`. The unstyled wrapper forwards native React attributes, events, and an `HTMLSelectElement` ref. HTML uses native attribute casing; React uses `className`, `htmlFor`, `defaultValue`, and other standard React spellings. Labels and contextual accessibility are the consumer's responsibility.

| Prop | Type and default | Contract |
| --- | --- | --- |
| `children` | `ReactNode`; optional in the type | Supply appropriate native `option` and optional `optgroup` children. |
| `id`, `name`, `form` | `string`; optional | Label association, submission key and form owner. |
| `defaultValue`, `value` | `string \| number`; optional | Initial uncontrolled selection or React-controlled selection. |
| `multiple`, `size` | `false`, `1`; optional | Single-select only; multiple selection is not supported. |
| `required`, `disabled`, `onChange`, `aria-*` | Native React select attributes | Forwarded. |

No visual variants or theme styling are included. Use native HTML without a framework; server-rendered HTML preserves native form behavior without JavaScript when the form endpoint exists.

## Native HTML example

```html
<label for="contact-method">Contact method (required)</label>
<select id="contact-method" name="contactMethod" required>
  <option value="" selected>Choose a contact method</option>
  <option value="email">Email</option>
  <option value="phone">Phone</option>
</select>
```

In a working form, the empty initial option requires a choice. Selection, native validation and submission do not require JavaScript. Users can return to the empty option and then must choose again to submit.

## React uncontrolled example

```tsx
import { Select } from 'agentic-design/inputs';

export function FormatSelect() {
  return (
    <>
      <label htmlFor="format">Report format</label>
      <Select id="format" name="format" defaultValue="text">
        <option value="text">Text</option>
        <option value="html">HTML</option>
      </Select>
    </>
  );
}
```

Give repeated instances unique IDs. `defaultValue` chooses an initial option; it does not maintain a controlled current value.

## Acceptance and references

Apply the [shared acceptance checks](README.md#shared-acceptance-checks), including labels and option names, initial and changed values, native keyboard selection, empty/required and disabled states, form submission, reset and server error recovery. Test actual native picker behavior across supported platforms and assistive technologies. See [MDN select](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/select) and [React select](https://react.dev/reference/react-dom/components/select).
