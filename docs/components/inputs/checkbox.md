# Checkbox

**Status:** Initial unstyled React web implementation: `Checkbox` from `agentic-design/inputs`. Native HTML works independently. Owner, version, comprehensive support matrix, theme mappings and native-platform adapters remain open.

## At a glance

| Question | Decision |
| --- | --- |
| Purpose | Toggle an independent yes/no choice; related options may allow multiple selections. |
| Native element | `<input type="checkbox">` with an associated visible label. |
| State | Browser-managed checked state; use React `defaultChecked` for an uncontrolled initial state. |
| Naming | Each option has its own accessible label and ID. `name` and `value` define submitted data. |

## Contract

Use a positive, specific label that describes the checked choice. A standalone checkbox needs its own label; related checkboxes should be grouped in a labeled `<fieldset>` with a `<legend>`. Each remains independently selectable. Do not use a checkbox for mutually exclusive choices; use a [radio group](radio.md).

Provide a meaningful `name` and explicit `value` when submitting. A checked, enabled, named checkbox contributes its name/value; an unchecked checkbox contributes no entry. If `value` is omitted, the native value is `on`. Multiple checked boxes can share a name and submit repeated entries; the server must handle the expected list. Do not silently interpret an omitted value as a negative consent response without an explicit server contract.

In HTML, `checked` sets the default; native interaction changes the live checked property. In React, `defaultChecked` sets the uncontrolled initial state, while `value` identifies what is submitted and does **not** control checkedness. Preserve native `required`, `disabled`, form association, events and `HTMLInputElement` ref where applicable. Native `required` on a checkbox requires that particular checkbox to be checked; it does not mean “select at least one” from a group. Group minimum selection needs a separate validated flow.

The native checkbox has built-in focus, Space-key activation and accessibility semantics; do not add redundant ARIA roles or custom keyboard handlers. Indeterminate/mixed selection requires script-managed `indeterminate` and an explicit parent/child contract; it is outside this initial two-state scope. See the [shared input rules](README.md) for validation, errors, labels, contrast and no-JavaScript requirements.


## React component API

Import `Checkbox` and its exported `CheckboxProps` type from `agentic-design/inputs` after `npm run build`. The unstyled wrapper forwards native React attributes, events, and an `HTMLInputElement` ref. HTML uses native attribute casing; React uses `className`, `htmlFor`, `defaultValue`, and other standard React spellings. Labels and contextual accessibility are the consumer's responsibility.

| Prop | Type and default | Contract |
| --- | --- | --- |
| `id`, `name`, `value`, `form` | Native React input attributes | Label association, submitted key/value and form owner. |
| `defaultChecked`, `checked` | `boolean`; optional | Initial uncontrolled state or React-controlled state. |
| `required`, `disabled`, `onChange`, `aria-*` | Native React input attributes | Forwarded; `type` is fixed to `checkbox`. |
| `children`, `dangerouslySetInnerHTML` | Not accepted | The input is a void element; use a separate label. |

No visual variants or theme styling are included. Use native HTML without a framework; server-rendered HTML preserves native form behavior without JavaScript when the form endpoint exists.

## Native HTML example

```html
<input id="product-updates" name="productUpdates" type="checkbox" value="yes">
<label for="product-updates">Send me product updates</label>
```

Inside a working form, checking this submits `productUpdates=yes`; leaving it unchecked omits the entry. This opt-in example starts unchecked.

## React uncontrolled example

```tsx
<>
  <input id="weekly" name="digest" type="checkbox" value="weekly" defaultChecked />
  <label htmlFor="weekly">Send a weekly digest</label>
</>
```

This example uses native JSX; the React wrapper is available as `Checkbox` from `agentic-design/inputs`. Ensure repeated instances have unique IDs. `defaultChecked` is an initial state, not ongoing React state ownership.

## Acceptance and references

Apply the [shared acceptance checks](README.md#shared-acceptance-checks), including label activation, checked/unchecked and omitted form data, repeated-name entries, individual required behavior, reset, disabled and fieldset states. Check errors and group naming when used in a set. See [MDN checkbox](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/checkbox) and [W3C grouping controls](https://www.w3.org/WAI/tutorials/forms/grouping/).
