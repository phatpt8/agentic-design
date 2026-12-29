# Form

**Status:** Native HTML and an initial unstyled React web wrapper. Vue and native mobile wrappers are not implemented. A working endpoint and accessibility in the complete flow are the caller's responsibility.

## Anatomy

A native `form` contains labeled controls and a submit button. The browser manages form data and native validation, giving people familiar behavior without a custom interaction layer.

## At a glance

| Question | Decision |
| --- | --- |
| Purpose | Group controls for a user task and submit their values. |
| Web element | A native `<form>`; the caller provides controls and a destination. |
| Submission | Native browser behavior unless the caller deliberately intercepts an event. |
| No JavaScript | Native HTML or server-rendered React works when the destination supports the submission. |

## Semantics and accessibility

Provide a clear purpose, persistent labels for individual controls, and a visible submit button. An HTML form is exposed as a named form landmark when it has an accessible name; supply a meaningful name when a distinct landmark helps navigation, and distinguish multiple named forms. Use `name` on controls whose values should be submitted; a form's `name` identifies it for browser APIs, so provide an explicit accessible name when a named landmark is needed. Group related controls with a fieldset and legend as appropriate.

Use native `required`, input types, and constraints when they match the task. Native browser validation can block submission and identify invalid controls, but it does not replace server-side validation. Explain requirements visibly, associate relevant help and error text with controls, and return useful errors while preserving entered values when a submission fails. Ensure keyboard operation, visible focus, contrast, target sizes, reflow, and appropriate success and failure feedback in the complete flow. See the [shared input rules](README.md) and [form accessibility patterns](../../accessibility/practical-patterns.md#forms-label-explain-recover). No component alone establishes accessibility conformance.

## Native submission and validation

A URL `action` and `method` identify the receiving endpoint and submission method. If omitted, the browser's native defaults apply: the current URL and GET. GET places submitted values in the URL; do not use it for sensitive data. Use a suitable server endpoint and method for the task, with server-side validation and the application's usual security protections. Submitter attributes can override form-level settings; disabled or unnamed controls and unchecked choices follow native form-data rules.

`noValidate` deliberately disables interactive constraint validation on submission; use it only when the flow provides an appropriate alternative. A React `onSubmit` handler can call `preventDefault()` and replace native submission, but then the caller owns the enhanced behavior and fallback. React function actions are outside this wrapper's initial API; `action` is a URL string. A native reset restores default values, not necessarily empty fields.

## React component API

Build the repository and import `Form` and `FormProps` from `agentic-design/inputs`. The ref targets `HTMLFormElement`.

| Prop | Type and default | Contract |
| --- | --- | --- |
| `action` | `string`, optional | URL for native submission. If omitted, the browser uses the current URL. Function actions are not accepted; non-string values throw `TypeError` at runtime. |
| `method`, `encType`, `target`, `noValidate`, `autoComplete`, `name`, `id`, `className`, `aria-*`, events | Native React form attributes | Forwarded. Browser defaults apply when omitted. |
| `children` | `ReactNode`, optional | Caller-supplied controls, labels, submitter and instructions. Do not nest forms. |
| `ref` | `Ref<HTMLFormElement>` | Forwarded to the native form. |
| `dangerouslySetInnerHTML` | Not accepted | Supply content as children. |

The wrapper applies no styles, theme tokens, state, validation messages, submission handler, error management, or focus behavior. It does not choose an endpoint, make requests itself, or guarantee a no-JavaScript server flow. Native attributes and events remain available.

## HTML example

```html
<form action="/contact" method="post">
  <label for="contact-name">Name (required)</label>
  <input id="contact-name" name="name" type="text" required>
  <button type="submit">Send</button>
</form>
```

Replace `/contact` with a working server endpoint that validates the submission and provides a useful response. Native HTML and browser validation need no JavaScript.

## React example

```tsx
import { Form, TextField, Button } from 'agentic-design/inputs';

export function ContactForm() {
  return (
    <Form action="/contact" method="post">
      <label htmlFor="contact-name">Name (required)</label>
      <TextField id="contact-name" name="name" required />
      <Button type="submit">Send</Button>
    </Form>
  );
}
```

The endpoint is illustrative; provide a real one. Server-render or statically render React output for the native form to be available without JavaScript. Do not intercept submission if relying on the browser and server fallback.

## Secure server-backed flow

Use the [secure form contract](../../design-patterns/secure-form.md) and its local reference when designing validation, CSRF protection, error recovery, and a working no-JavaScript endpoint. The wrapper does not implement those server responsibilities.

## Verification

Check visible labels, required-field feedback, successful form data, reset, keyboard operation and the actual server response. Verify invalid input cannot bypass server validation, errors preserve recoverable data, focus and announcements make sense, and the complete flow works without JavaScript where required. Test supported browsers and assistive technologies; automated checks alone do not prove conformance.
