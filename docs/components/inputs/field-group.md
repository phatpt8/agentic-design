# Field Group

**Status:** Initial unstyled React web implementation: `FieldGroup` from `agentic-design/inputs`. Native HTML works independently. Vue and native-platform adapters, a browser/assistive-technology support matrix, and component-specific theme mappings are not yet available.

## Anatomy

A `fieldset` contains a visible `legend` and related controls. Keeping the group and its name together helps people and assistive technology understand the relationship.

## At a glance

| Question | Decision |
| --- | --- |
| Purpose | Group related form controls under one visible question or heading. |
| Native elements | `<fieldset>` with a first-child `<legend>`. |
| State | Each control owns its own native state; the group adds none. |
| Use instead | A single control generally needs its own label, not a fieldset; use a heading for content that is not a form group. |

## Contract and accessibility

Provide a concise, meaningful, nonempty visible legend. It names the group; each control still needs its own associated visible label. Put group instructions or errors in visible text and link them with `aria-describedby` when appropriate. For radio buttons, use the same nonempty `name` and form owner for options in the same group, and distinct values and IDs. See the [shared input rules](README.md) for validation, error recovery and required controls.

The native fieldset does not manage focus or implement keyboard handling. It forwards native attributes and events, including `disabled`: descendant form controls are disabled except descendants of the **first legend**, per HTML. A disabled control is omitted from form submission. Form submission, reset and validation remain browser behavior. Avoid placing interactive controls inside the legend unless the exception is intentional. Do not duplicate the native group role or override its name with conflicting ARIA.

The wrapper applies no styles or tokens. Consumers may use their foundation's spacing, border, typography and color tokens while preserving readable labels, visible focus, contrast and responsive reflow. Check these in the actual context, including forced colors and zoom. This component alone does not establish WCAG conformance.

## React component API

Build the project and import `FieldGroup` and `FieldGroupProps` from `agentic-design/inputs`. The ref targets `HTMLFieldSetElement`.

| Prop | Type | Meaning |
| --- | --- | --- |
| `legend` | `string`, required | Visible group name; supply meaningful nonempty text. Rendered as the first `<legend>`. |
| `children` | `ReactNode`, required | Related controls and supporting content; each control still needs a label. |
| `disabled`, `form`, `name`, `id`, `className`, `aria-*`, events | Native React fieldset attributes, optional | Forwarded unchanged. `name` is not an accessible name. |
| `dangerouslySetInnerHTML` | Not accepted | The component owns the legend and children. |

This wrapper is unstyled and has no default state or custom events. The type requires a string but cannot ensure it is meaningful or nonempty; consumers must provide appropriate content. Do not include an additional legend as a child.

## Native HTML example

```html
<fieldset>
  <legend>Delivery method</legend>
  <input id="delivery-email" type="radio" name="delivery" value="email" checked>
  <label for="delivery-email">Email</label>
  <input id="delivery-post" type="radio" name="delivery" value="post">
  <label for="delivery-post">Post</label>
</fieldset>
```

Place the example in a form with a working endpoint. Native selection and submission need no client script.

## React example

```tsx
import { FieldGroup, Radio } from 'agentic-design/inputs';

export function DeliveryOptions() {
  return (
    <FieldGroup legend="Delivery method">
      <Radio id="delivery-email" name="delivery" value="email" defaultChecked />
      <label htmlFor="delivery-email">Email</label>
      <Radio id="delivery-post" name="delivery" value="post" />
      <label htmlFor="delivery-post">Post</label>
    </FieldGroup>
  );
}
```

Use unique IDs and a distinct group name for each independent group. React needs server-rendered or static markup for a no-JavaScript page.

## Validation and references

Verify the group name and individual labels, keyboard selection, native disabled behavior, form data, reset, errors, focus visibility and responsive layout in the consuming form. See [W3C grouping controls](https://www.w3.org/WAI/tutorials/forms/grouping/) and [MDN fieldset](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/fieldset). Manual assistive-technology evaluation remains necessary.
