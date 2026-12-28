# Sandbox

**Status:** Initial static HTML preview for web. It is not a code execution environment or a complete implementation of the richer [shadcn.io Sandbox](https://www.shadcn.io/ui/sandbox).

Sandbox renders caller-supplied HTML into a named `iframe` with an empty `sandbox` attribute. Scripts, forms, popups, and same-origin access are not enabled. The component does not run an editor, compile code, or synchronize a preview. The host can render new trusted `srcDoc` content after an edit; native static previews work without JavaScript.

**Only supply trusted, reviewed HTML.** An iframe sandbox is not a complete isolation boundary for untrusted content: markup can still request external resources or navigate within the frame. The component does not sanitize HTML, block network access, impose resource limits, or prevent data leakage. A host that needs to execute or preview untrusted content needs separately designed origin, network, isolation, content-security, and lifecycle controls.

## API

Import `Sandbox` and `SandboxProps` from `agentic-design/docs`. The wrapper fixes `sandbox=""` and `referrerPolicy="no-referrer"`; it does not accept a URL or permission overrides.

| Prop | Type and default | Meaning |
| --- | --- | --- |
| `title` | `string`; required and nonempty | Accessible name for the frame. Whitespace-only values throw `TypeError`. |
| `srcDoc` | `string`; required | Trusted static HTML; a non-string throws `TypeError`. |
| `width`, `height`, `loading`, `className`, `style` | Native React iframe attributes | Forwarded; caller owns layout and readability. |
| `ref` | `Ref<HTMLIFrameElement>` | The native iframe. |
| `src`, `sandbox`, `allow`, `referrerPolicy`, `children` | Not accepted | The wrapper controls the source and restrictions. It also overrides `src`, `sandbox`, `allow`, and `referrerPolicy` for untyped callers. |

## Examples

```html
<iframe title="Static preview" srcdoc="&lt;p&gt;Preview&lt;/p&gt;" sandbox="" referrerpolicy="no-referrer"></iframe>
```

```tsx
import { Sandbox } from 'agentic-design/docs';
export function Example() {
  return <Sandbox title="Static preview" srcDoc="<p>Preview</p>" />;
}
```

Test the preview's content, contrast, keyboard access, and resizing in context. See [shared web rendering](../../foundation/semantic-html.md#shared-web-rendering).
