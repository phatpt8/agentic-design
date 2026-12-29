# Textarea

**Status:** Native HTML and an initial unstyled React wrapper are available for web. Vue and native mobile wrappers are not implemented. Accessibility depends on the form and context.

## Anatomy

A native `textarea` holds multiline text; its label and any guidance belong to the surrounding form. This preserves familiar editing and form behavior.

## Purpose and semantics

Use a native `<textarea>` for multiline plain-text input. Associate a visible label with a unique `id`; use `name` for the submitted form key. Describe required content and limits in text. Use `required`, `minLength`, and `maxLength` only when needed. `readOnly` remains focusable and is generally submitted; `disabled` is excluded from form submission. Native validation does not replace server-side validation.

## Component API

The optional React wrapper is exported from `agentic-design/inputs` after `npm run build`. `TextareaProps` is `ComponentPropsWithoutRef<'textarea'>` without `children` or `dangerouslySetInnerHTML`; native attributes and events are forwarded. React uses `defaultValue` for an uncontrolled initial value, not textarea children.

| Prop | Type and default | Contract |
| --- | --- | --- |
| `id`, `name`, `form` | `string`; optional | Label association, submission key and form owner. |
| `defaultValue`, `value` | `string \| number \| readonly string[]`; optional | Initial uncontrolled value, or React-controlled value. Do not switch modes. |
| `rows`, `cols` | `number`; optional | Native visible-size hints; browser defaults apply. |
| `required`, `disabled`, `readOnly` | `boolean`; native default `false` | Preserve native form and validation behavior. |
| `minLength`, `maxLength`, `placeholder`, `autoComplete` | Native React textarea attributes | Native constraints and hints; placeholder is not a label. |
| `onChange`, `aria-*`, `className`, `style` | Native React textarea attributes | Forwarded without managed state or styling. |
| `ref` | `Ref<HTMLTextAreaElement>`; optional | Ref to the actual textarea. |

## Examples

```html
<label for="message">Message (required)</label>
<textarea id="message" name="message" rows="4" required>Initial text</textarea>
```

```tsx
import { Label, Textarea } from 'agentic-design/inputs';

export function MessageField() {
  return (
    <>
      <Label htmlFor="message">Message (required)</Label>
      <Textarea id="message" name="message" rows={4} defaultValue="Initial text" required />
    </>
  );
}
```

Browser editing, validation, reset, and form submission work without JavaScript with static or server-rendered markup and a working endpoint. A browser resets to its initial value. No component-specific theme tokens are supplied; consumers must test focus, contrast, resizing, and reflow in context.
