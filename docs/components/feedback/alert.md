# Alert

**Status:** Native HTML and an initial unstyled React web wrapper are available. Other platform implementations are not available. Live announcements require testing with the target browser and assistive technology.

## Anatomy

A plain `div` contains a message; a live role is optional when the situation calls for it. This lets the caller choose whether an update needs an announcement.

## Purpose and semantics

Alert presents a concise message in context. The component renders a plain `div` with **no live role by default**: a message already present on a page usually does not need an announcement. For an update that needs announcement, opt into `role="status"` for polite updates or reserve `role="alert"` for urgent, time-sensitive information. Do not use an alert for every change or move focus automatically. An interactive dialog requiring a response needs a separate dialog contract.

For dynamic announcements, render an initially empty live region before changing its text. Assistive technologies and browsers differ, especially for content present at load time; test announcement timing and content with the intended combinations. Keep messages clear and actionable, avoid depending on color or icon alone, and preserve a recovery path where appropriate. The component does not manage content updates, dismissal, or focus.

## Component API

Import `Alert` and `AlertProps` from `agentic-design/feedback` after `npm run build`. The unstyled wrapper forwards native div attributes, events, and its ref. `AlertProps` is React's `ComponentPropsWithoutRef<'div'>`, with `role` restricted to the values below.

| Prop | Type and default | Contract |
| --- | --- | --- |
| `children` | `ReactNode`; optional | Provide the message and any appropriate contextual content. |
| `role` | `'status' \| 'alert'`; optional, default unset | Choose a polite status or urgent alert announcement when a live region is needed. A static message needs neither. |
| `aria-atomic`, `aria-live`, `className`, `style`, events | Native React div attributes; optional | Forwarded. Avoid conflicting live settings; role defaults already establish announcement priority. |
| `ref` | `Ref<HTMLDivElement>`; optional | Ref to the native div. |

No severity variants, visual styles, token mappings, timer, dismissal, focus management, or guaranteed announcement are provided. Consumer styling should use suitable foundation tokens and maintain readable contrast and reflow.

## Examples

### HTML

```html
<div><p>Review your changes before publishing.</p></div>
```

### React

```tsx
import { Alert } from 'agentic-design/feedback';

export function ReviewMessage() {
  return <Alert>Review your changes before publishing.</Alert>;
}
```

For a dynamic status, mount `<Alert role="status" />` first, then update its children when the status changes. Test the actual announcement; a role alone does not establish accessibility conformance. See the [shared web rendering guidance](../../foundation/semantic-html.md#shared-web-rendering), [display and content category](../categories/display-content.md), and [standalone example](../../../examples/feedback.html).
