# Label

**Status:** Native HTML and an initial unstyled React wrapper are available for web. Vue and native mobile wrappers are not implemented. Accessibility depends on the control and surrounding form.

## Anatomy

A native `label` names its associated control. The visible text and programmatic connection give people, browsers, and assistive technology a shared reference.

## Purpose and semantics

`Label` names a labelable form control. Use visible, concise text and connect it with a unique control `id`. A native `<label>` can also wrap one labelable control. The `name` of a form control is its submission key, not its accessible label. Group related controls with a `fieldset` and `legend`; a label does not replace a legend. Do not put unrelated interactive elements inside the label.

## Component API

For plain HTML, use native `<label>` and its `for` attribute. The optional React wrapper is exported from `agentic-design/inputs` after `npm run build`. `LabelProps` is React's `ComponentPropsWithoutRef<'label'>`; native attributes and events are forwarded.

| Prop | Type and default | Contract |
| --- | --- | --- |
| `children` | `ReactNode`; optional in the type | Supply meaningful label text; may contain its associated control. |
| `htmlFor` | `string`; optional | React spelling of HTML `for`; must match the unique ID of the intended labelable control. Omit when wrapping the control. |
| `ref` | `Ref<HTMLLabelElement>`; optional | Ref to the native element. |
| `className`, `style`, `aria-*`, events | Native React label attributes | Forwarded. The wrapper adds no styling or event behavior. |

## Examples

```html
<label for="message">Message</label>
<textarea id="message" name="message" rows="4"></textarea>
```

```tsx
import { Label, Textarea } from 'agentic-design/inputs';

export function MessageField() {
  return (
    <>
      <Label htmlFor="message">Message</Label>
      <Textarea id="message" name="message" rows={4} />
    </>
  );
}
```

Native labels and controls work without JavaScript in static or server-rendered HTML. Provide server behavior for form submission. No component-specific theme tokens are supplied; consumer styles must retain readable text and control focus visibility.
