# Native input contracts: shared rules

**Status:** Initial unstyled React web form atoms and a standalone native HTML example. Complex composite widgets, custom option popups, Vue components and native-platform adapters are outside this implementation. Browser/version and assistive-technology support matrices remain open; no conformance is claimed.

## Shared API and rendering conventions

HTML uses native attribute casing; React uses names such as `className`, `htmlFor`, and `defaultValue`. The current React input wrappers are unstyled and forward their documented native attributes, events, and element refs. Consumers provide labels, accessible context, and any theme styling. See [shared web rendering](../../foundation/semantic-html.md#shared-web-rendering) for JavaScript-free behavior; forms also need a working server endpoint.

## Use the React controls

Build the repository with `npm install` and `npm run build`, then make the private package available to your React application as a local workspace or dependency. Import the native wrappers from `agentic-design/inputs`:

```tsx
import { TextField, Checkbox, Radio, Select } from 'agentic-design/inputs';

export function Preferences() {
  return <form action="/preferences" method="post">
    <label htmlFor="email">Email</label>
    <TextField id="email" name="email" type="email" required />
    <Checkbox id="updates" name="updates" value="yes" defaultChecked />
    <label htmlFor="updates">Product updates</label>
    <fieldset><legend>Delivery method</legend>
      <Radio id="delivery-email" name="delivery" value="email" defaultChecked />
      <label htmlFor="delivery-email">Email</label>
      <Radio id="delivery-post" name="delivery" value="post" />
      <label htmlFor="delivery-post">Post</label>
    </fieldset>
    <label htmlFor="format">Report format</label>
    <Select id="format" name="format" defaultValue="text">
      <option value="text">Text</option><option value="html">HTML</option>
    </Select>
    <button type="submit">Save</button>
  </form>;
}
```

These wrappers add no labels, state, validation messages or JavaScript keyboard handling. Button and Select add class names for their optional theme-aware stylesheet; the other controls are unstyled. The consumer must supply unique IDs, labels, group semantics, an endpoint, errors and appropriate styling. `TextField` supports `text`, `email`, `tel`, `url`, and `search`; Checkbox and Radio fix their respective types. Select's TypeScript API limits it to a single select and scalar values. The native React props are forwarded, including controlled props when deliberately used; avoid mixing modes. Refs target the native input or select. Existing local package declarations support React 18 or newer, but only installed versions covered by recorded tests are evaluated.

For plain HTML, copy [examples/inputs.html](../../../examples/inputs.html); it requires no framework, stylesheet, or client script. Its form action is illustrative and must be replaced with a working server endpoint. React output needs server-rendered or static markup to be usable without JavaScript.

## Choose and name a control

- Use a text field for free-form input, checkboxes for independent yes/no selections, a radio group for one choice from a small visible set, and a native select for one choice from a list. A select does not replace a text field merely because suggestions exist.
- Give every control a persistent visible `<label>` associated using a unique document-wide `id` and `for`, or an equivalent native wrapping label. In React use `htmlFor`. A placeholder is not a label. Avoid replacing a meaningful visible label with a different `aria-label`.
- A label is the name announced to people; the HTML `name` is a form-data key and is not an accessible name. `id` connects labels and descriptions; it is not the submitted key. A control's `value` is the submitted value, not its label. Name keys according to the receiving form contract. Use distinct stable values for choices.
- Group related choices with `<fieldset>` and a meaningful `<legend>`. Each option still needs its own label. Radio buttons in one group share the same nonempty `name` and form owner; independent groups need different names. See [W3C grouping guidance](https://www.w3.org/WAI/tutorials/forms/grouping/).

## Initial and current state

In plain HTML, `value`, `checked`, and `selected` provide initial/default state as applicable; the browser manages the live control state after user interaction. A native form reset restores defaults, not necessarily blank values. Changing a default is not a reliable way to overwrite an edited current value.

React uncontrolled text inputs use `defaultValue`; checkboxes and radios use `defaultChecked` for initial selection, while their `value` is still the submitted choice. An uncontrolled `<select>` uses `defaultValue` on the select, not `selected` on an option. Avoid passing controlled `value` to text inputs/selects or controlled `checked` to checkbox/radio controls when using the uncontrolled path; do not switch a particular control between modes during its lifetime. A change handler may observe native state without taking ownership. Refer to the [React input](https://react.dev/reference/react-dom/components/input) and [select](https://react.dev/reference/react-dom/components/select) references.

## Forms, errors and accessibility

Provide `name` on controls whose data should be submitted; values without names are omitted from form data. Distinguish an empty string, an unselected control, and an omitted disabled or unchecked control in server handling. Native `disabled` makes supported controls unavailable to normal activation and form submission; `readonly` is different and only applies to certain text-like controls, not select, checkbox, or radio. Respect form association and disabled fieldsets, including the HTML first-legend exception. `aria-disabled` alone does not implement disabled behavior.

Explain required fields visibly and use native `required` where applicable. Native validation and client feedback are helpful but do not replace server-side validation. For a known error, give a specific visible message, associate it with the relevant control or group (for example via `aria-describedby`), and set `aria-invalid` when appropriate after validation; do not mark untouched required fields invalid in advance. On rejected submissions, preserve entered values and provide a discoverable error summary or appropriate field focus. See [W3C form notifications](https://www.w3.org/WAI/tutorials/forms/notifications/) and the project's [form patterns](../../accessibility/practical-patterns.md#forms-label-explain-recover).

Use native controls and preserve platform keyboard, touch, focus, autofill, form and accessibility behavior. Do not duplicate native role or key handling, intercept ordinary editing keys, or remove visible focus. Use actual contrast, target-size geometry, zoom, forced colors, localization and screen-reader testing. Theme token roles and mappings for future input components remain **unapproved**; implementations must document actual values and fallbacks rather than implying tokens exist. Never claim WCAG conformance for a control in isolation.

The native HTML examples in the individual documents are fragments to place in a form with a real, authorized endpoint. No JavaScript is needed for native editing, validation, reset, and standard form submission when that endpoint exists. React examples demonstrate authoring semantics only; without JavaScript, an interactive React page needs server-rendered or static markup and a working server endpoint. Client enhancement, browser/OS support, strict TypeScript APIs, and error handling must be verified for each implementation.

## Shared acceptance checks

- [ ] Verify visible labels and computed accessible names, unique IDs and descriptions, keyboard/touch use, focus and disabled behavior; check group names and each option label.
- [ ] Compare actual `FormData` with the server contract for initial, changed, empty, unchecked, disabled and reset states; test duplicate names and separate form owners as relevant.
- [ ] Test uncontrolled React defaults, user editing and rerender/reset without switching control modes; verify native props/events and refs under strict TypeScript when an implementation exists.
- [ ] Test required, invalid and corrected states; preserve input after failed server validation, expose errors and recovery, and validate on the server.
- [ ] Test the static/server-rendered form without JavaScript, and evaluate supported browsers, target geometry, text scaling, reflow, RTL, forced colors, screen readers and final theme contrast. Record scope and results; do not infer conformance from automated checks.
