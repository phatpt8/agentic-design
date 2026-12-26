# Text field

**Status:** Initial unstyled React web implementation: `TextField` from `agentic-design/inputs`. Native HTML works independently. Owner, version, comprehensive support matrix, theme mappings and native-platform adapters remain open.

## At a glance

| Question | Decision |
| --- | --- |
| Purpose | Accept a short free-form textual value. |
| Native element | `<input>` with a suitable text-like `type`; use a separate multiline contract when needed. |
| State | Uncontrolled by default: native current value; React initial value via `defaultValue`. |
| Naming | Persistent visible `<label>` plus a unique `id`; `name` is the form-data key. |
| Initial scope | Web text, email, telephone, URL and search inputs where their native constraints are appropriate. Specialized password, numeric, date and rich-text behavior needs separate contracts. |

## Contract

Use `type="text"` unless a more appropriate native text-like type benefits the task. Select `autocomplete` tokens appropriate to the data and permit browser autofill, editing, copy and paste. Use `inputmode` as an input hint where appropriate, not as validation. Provide a visible label; placeholder text is an optional example, never the only name. Use `required`, `minlength`, `maxlength` and `pattern` only when they reflect real requirements, with instructions in plain language. Do not assume `type="tel"` validates a telephone number.

`id`, `name`, `type`, `autocomplete`, `required`, `disabled`, `readonly`, `form`, `value`/`defaultValue`, descriptions, native events and ref must preserve their applicable native semantics. In React, `defaultValue` initializes an uncontrolled text input; `value` makes it controlled. The React wrapper forwards the underlying `HTMLInputElement` ref and supported native props. A control with `readonly` is different from `disabled`: applicable read-only inputs are generally focusable and submitted, while disabled ones are not.

Associate help text and, after validation, an error with `aria-describedby`; use `aria-invalid="true"` for a known invalid value, and preserve the value on failure. Do not rely on a placeholder or color alone for instructions or errors. Let the native control handle editing keys, keyboard focus and platform behavior. Theme, focus, contrast and validation follow the [shared input rules](README.md).


## React component API

Import `TextField` and its exported `TextFieldProps` type from `agentic-design/inputs` after `npm run build`. The unstyled wrapper forwards native React attributes, events, and an `HTMLInputElement` ref. HTML uses native attribute casing; React uses `className`, `htmlFor`, `defaultValue`, and other standard React spellings. Labels and contextual accessibility are the consumer's responsibility.

| Prop | Type and default | Contract |
| --- | --- | --- |
| `type` | `'text' \| 'email' \| 'tel' \| 'url' \| 'search'`; default `'text'` | Fixed to supported text-like native types. |
| `id`, `name`, `form` | `string`; optional | Label association, submission key, and form owner. |
| `defaultValue`, `value` | `string \| number \| readonly string[]`; optional | Use `defaultValue` for uncontrolled input; `value` opts into React-controlled state. |
| `required`, `disabled`, `readOnly` | `boolean`; optional | Preserve native validation and interaction. |
| `autoComplete`, `onChange`, `aria-*` | Native React attributes | Forwarded. `children` and `dangerouslySetInnerHTML` are not accepted. |

No visual variants or theme styling are included. Use native HTML without a framework; server-rendered HTML preserves native form behavior without JavaScript when the form endpoint exists.

## Native HTML example

```html
<label for="contact-email">Email address (required)</label>
<p id="contact-email-help">We use this to send account updates.</p>
<input id="contact-email" name="email" type="email" autocomplete="email"
       required aria-describedby="contact-email-help">
```

Place this inside a form with a working server endpoint. The browser handles the current value and standard validation; the server must validate and retain values on rejection. No JavaScript is required for those native features.

## React uncontrolled example

```tsx
import { TextField } from 'agentic-design/inputs';

export function NameField() {
  return (
    <>
      <label htmlFor="display-name">Display name</label>
      <TextField id="display-name" name="displayName" defaultValue="Alex" />
    </>
  );
}
```

Ensure IDs remain unique when reused, and use an appropriate build/runtime setup. Changing props later does not make `defaultValue` a controlled current value.

## Acceptance and references

Apply the [shared acceptance checks](README.md#shared-acceptance-checks), including values with autofill, initial and changed text, reset, required and invalid input, read-only versus disabled, description association, server errors and no-JavaScript submission. Evaluate actual browser/assistive-technology combinations; no component conformance is claimed. See [MDN input](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input) and [W3C form validation](https://www.w3.org/WAI/tutorials/forms/validation/).
