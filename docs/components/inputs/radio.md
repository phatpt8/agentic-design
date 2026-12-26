# Radio buttons

**Status:** Initial unstyled React web implementation: `Radio` from `agentic-design/inputs`. Native HTML works independently. Owner, version, comprehensive support matrix, theme mappings and native-platform adapters remain open.

## At a glance

| Question | Decision |
| --- | --- |
| Purpose | Choose at most one option from a small, visible set. |
| Native elements | `<fieldset>` and `<legend>` for the question, with labeled `<input type="radio">` options. |
| State | Browser-managed selection; React uses `defaultChecked` for an initially selected uncontrolled option. |
| Naming | Each option has a unique ID and label; options in one group share the form-data `name` and use distinct `value`s. |

## Contract

Write the group question as a visible legend and give each choice a specific label. Use a single shared nonempty `name` for the same form owner so the browser treats choices as mutually exclusive. Different logical groups need distinct names or separate form owners; unique IDs alone do not form a group. Each option has a distinct explicit value. With no selected option, the group contributes no entry; otherwise it contributes the selected enabled option's name/value. Do not assume a choice is made unless it is explicitly selected or required and validated.

Set at most one default `checked` option in HTML or `defaultChecked` option in uncontrolled React. A radio's `value` is the submitted choice, not its current checked state. For a required group, use native `required` on at least one same-named radio and visibly communicate the requirement at the group. The browser requires a selection from that group; the server must still validate. Do not use a preselected option for consent when an explicit choice is necessary.

Use native focus and keyboard interaction; keyboard details can vary by browser, and arrow-key navigation within a group should be verified in supported environments. Do not add a custom radio role, roving Tab index or key handler to native radios. Preserve `disabled`, `required`, native events, form association and `HTMLInputElement` ref in a future implementation. Communicate a group validation error visibly and associate it with the relevant controls or group without losing each individual label. Follow the [shared input rules](README.md).


## React component API

Import `Radio` and its exported `RadioProps` type from `agentic-design/inputs` after `npm run build`. The unstyled wrapper forwards native React attributes, events, and an `HTMLInputElement` ref. HTML uses native attribute casing; React uses `className`, `htmlFor`, `defaultValue`, and other standard React spellings. Labels and contextual accessibility are the consumer's responsibility.

| Prop | Type and default | Contract |
| --- | --- | --- |
| `id`, `name`, `value`, `form` | Native React input attributes | Associate a label and give each option a value; group options by shared `name` and form owner. |
| `defaultChecked`, `checked` | `boolean`; optional | Initial uncontrolled state or React-controlled state. |
| `required`, `disabled`, `onChange`, `aria-*` | Native React input attributes | Forwarded; `type` is fixed to `radio`. |
| `children`, `dangerouslySetInnerHTML` | Not accepted | The input is a void element; use a separate label. |

No visual variants or theme styling are included. Use native HTML without a framework; server-rendered HTML preserves native form behavior without JavaScript when the form endpoint exists.

## Native HTML example

```html
<fieldset>
  <legend>Delivery method (required)</legend>
  <input id="delivery-email" type="radio" name="delivery" value="email" required>
  <label for="delivery-email">Email</label>
  <input id="delivery-post" type="radio" name="delivery" value="post">
  <label for="delivery-post">Post</label>
</fieldset>
```

Place this in a working form. The group starts unselected, and browser validation requires a choice. Native interaction and form submission need no client script.

## React uncontrolled example

```tsx
<fieldset>
  <legend>Preferred format</legend>
  <input id="format-text" type="radio" name="format" value="text" defaultChecked />
  <label htmlFor="format-text">Text</label>
  <input id="format-html" type="radio" name="format" value="html" />
  <label htmlFor="format-html">HTML</label>
</fieldset>
```

This example uses native JSX; the React wrapper is available as `Radio` from `agentic-design/inputs`. Give repeated groups unique IDs and distinct names unless they intentionally belong to the same selection group and form owner.

## Acceptance and references

Apply the [shared acceptance checks](README.md#shared-acceptance-checks), including group legend and labels, keyboard selection, independent groups, selected and unselected form data, required validation, disabled choices, reset and failed-submission recovery. See [MDN radio inputs](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/radio) and [W3C grouping controls](https://www.w3.org/WAI/tutorials/forms/grouping/).
