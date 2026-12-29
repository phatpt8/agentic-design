# Link

**Status:** Native HTML and an initial unstyled React web wrapper are available. Vue and native mobile wrappers are not implemented. Accessibility depends on the destination and surrounding page.

## Anatomy

A native anchor combines a destination with a meaningful name. It keeps browser navigation, keyboard behavior, and link semantics available.

## Purpose and semantics

Use a link to navigate to a real URL or fragment; use a button for an action. Provide a clear accessible name that describes the destination. An `href` gives the native anchor its link semantics and browser keyboard behavior. Do not nest interactive elements inside the link or replace navigation with a click handler. Verify the destination exists and preserve a visible focus indicator.

## Component API

Import `Link` and `LinkProps` from `agentic-design/content` after `npm run build`. The unstyled React wrapper renders a native `<a>` and forwards native attributes and events. `LinkProps` is React's anchor props with `href` required as a string.

| Prop | Type and default | Contract |
| --- | --- | --- |
| `href` | `string`; required | Destination URL or fragment. Supply a meaningful, valid destination. |
| `children` | `ReactNode`; optional in the type | Supply descriptive visible link text, or another valid accessible name. |
| `target`, `rel`, `download` | Native React anchor attributes; optional | Preserve browser behavior. The caller chooses any new-context and relationship policy. |
| `aria-current`, `aria-describedby`, `className`, `style`, events | Native React anchor attributes | Forwarded; the caller owns current-location state and styling. |
| `ref` | `Ref<HTMLAnchorElement>`; optional | Ref to the native anchor. |

No routing integration, automatic external-link behavior, disabled state, typography, or theme styling is added. Consumer CSS should distinguish links without color alone and retain visible focus and sufficient contrast. If a link opens a new context or downloads a file, make that behavior clear when needed.

## Examples

### HTML

```html
<a href="/help">Read the help guide</a>
```

### React

```tsx
import { Link } from 'agentic-design/content';

export function HelpLink() {
  return <Link href="/help">Read the help guide</Link>;
}
```

Replace `/help` with a real destination. See the [shared web rendering guidance](../../foundation/semantic-html.md#shared-web-rendering) and [standalone example](../../../examples/content.html).
