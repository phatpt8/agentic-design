# Select

**Status:** Native React web implementation with optional themeable CSS: `Select` from `agentic-design/inputs`. Native HTML works independently. Owner, version, comprehensive support matrix and native-platform adapters remain open.

## Anatomy

A native `select` contains `option` elements and is paired with a label. The browser supplies the familiar single-choice control and its keyboard behavior.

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

Keep native selection, focus and keyboard behavior; browser and operating-system menus can differ. Do not replace the select with a custom popup or duplicate its ARIA role and keys in this initial scope. The implementation forwards `id`, `name`, `required`, `disabled`, form association, native events, descriptions and the `HTMLSelectElement` ref. Follow the [shared input rules](README.md) for errors, labels, validation, accessibility and theming.


## React component API

Import `Select` and its exported `SelectProps` type from `agentic-design/inputs` after `npm run build`. The wrapper adds `ad-select` and forwards native React attributes, events, and an `HTMLSelectElement` ref. Import `agentic-design/controls.css` for optional styling. See [shared API and rendering conventions](README.md#shared-api-and-rendering-conventions).

| Prop | Type and default | Contract |
| --- | --- | --- |
| `children` | `ReactNode`; optional in the type | Supply appropriate native `option` and optional `optgroup` children. |
| `id`, `name`, `form` | `string`; optional | Label association, submission key and form owner. |
| `defaultValue`, `value` | `string \| number`; optional | Initial uncontrolled selection or React-controlled selection. |
| `multiple`, `size` | `false`, `1`; optional | Single-select only; multiple selection is not supported. |
| `required`, `disabled`, `onChange`, `aria-*` | Native React select attributes | Forwarded. |

## Theme and responsive behavior

The optional `agentic-design/controls.css` stylesheet uses shared `--ad-color-control-background`, `--ad-color-control-foreground`, `--ad-color-control-border`, `--ad-control-focus-outline`, and `--ad-control-hover-shadow` semantic aliases, with `--ad-space-8`, `--ad-space-16`, and `--ad-radius-4`. See [tokens](../../foundation/tokens.md). The platform draws the native select arrow and option menu; their appearance varies by browser and operating system. Disabled controls retain native behavior and use a dashed boundary. Without the stylesheet, native browser styling applies.

The control can shrink with its container and does not impose a fixed height. Verify labels, focus and actual contrast in the chosen theme, including forced colors and native picker behavior on target devices. The stylesheet and browser-native selection require no JavaScript.

## Native HTML example

```html
<label for="contact-method">Contact method (required)</label>
<select class="ad-select" id="contact-method" name="contactMethod" required>
  <option value="" selected>Choose a contact method</option>
  <option value="email">Email</option>
  <option value="phone">Phone</option>
</select>
```

In a working form, the empty initial option requires a choice. Selection, native validation and submission do not require JavaScript. Users can return to the empty option and then must choose again to submit.

## React uncontrolled example

```tsx
import { Select } from 'agentic-design/inputs';
import 'agentic-design/controls.css';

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
