# Sandbox

**Status:** A static HTML preview and an HTML/CSS-only live React web composition are available. JavaScript execution, compilation, file management, and native-mobile implementations are not provided.

`Sandbox` renders trusted HTML into a named `iframe` with an empty `sandbox` attribute. `LiveSandbox` composes a labeled Code Editor, copy control, and the same restricted frame. It updates the preview 300ms after the last edit and adds a restrictive Content Security Policy before the supplied markup. Inline CSS and data-URI images are allowed; scripts and external resource requests are blocked by the intended policy. Frame sandboxing also disables scripts, forms, popups, and same-origin access.

**Only supply trusted, reviewed HTML.** An iframe sandbox and a meta Content Security Policy are not a complete isolation boundary for untrusted content: browser support and navigation behavior vary. This component does not sanitize HTML, impose resource limits, or guarantee that no data can leave through every possible browser behavior. A host that needs untrusted or executable previews needs separately designed origin, network, isolation, content-security, and lifecycle controls.

## Anatomy

A titled, sandboxed `iframe` presents trusted HTML; the live composition adds a labeled editor and controls. The boundary and its limits stay explicit.

## Static Sandbox API

Import `Sandbox` and `SandboxProps` from `agentic-design/docs`. The wrapper fixes `sandbox=""` and `referrerPolicy="no-referrer"`; it does not accept a URL or permission overrides.

| Prop | Type and default | Meaning |
| --- | --- | --- |
| `title` | `string`; required and nonempty | Accessible name for the frame. Whitespace-only values throw `TypeError`. |
| `srcDoc` | `string`; required | Trusted static HTML; a non-string throws `TypeError`. |
| `width`, `height`, `loading`, `className`, `style` | Native React iframe attributes | Forwarded; caller owns layout and readability. |
| `ref` | `Ref<HTMLIFrameElement>` | The native iframe. |
| `src`, `sandbox`, `allow`, `referrerPolicy`, `children` | Not accepted | The wrapper controls the source and restrictions. It also overrides `src`, `sandbox`, `allow`, and `referrerPolicy` for untyped callers. |

`Sandbox` does not add the live composition's Content Security Policy; static `srcDoc` can request external resources. Preview only trusted content.

## LiveSandbox API

Import `LiveSandbox` and `LiveSandboxProps` from `agentic-design/docs`.

| Prop | Type and default | Meaning |
| --- | --- | --- |
| `id` | `string`; required | Unique HTML ID without whitespace, used to associate the editor label. |
| `label`, `previewTitle` | `string`; required and nonempty | Visible editor label and accessible frame name. |
| `defaultValue` | `string`; required | Initial trusted HTML/CSS; used once at mount and restored on form reset. Remount with a new key to replace the initial value. |
| `name` | `string`; optional | Textarea form submission key. The host owns the form endpoint. |
| `previewLabel`, `previewLimitMessage`, `noJsMessage` | `string`; optional | Localize the syntax preview, long-content notice, and JavaScript-free explanation; defaults are English. |
| `copyLabels` | `{ copy: string; copied: string; failed: string }`; optional | Localize copy and feedback text. |
| `className`, `style`, `id`-independent div attributes | Native React div attributes | Forwarded to the wrapper; `ref` targets the outer `HTMLDivElement`. |

An invalid ID, blank label, or non-string initial HTML throws `TypeError`. The optional `agentic-design/docs.css` stylesheet supports the layout and syntax colors. Highlighting and copy follow [Code Block](code-block.md) and [Code Editor](code-editor.md). With JavaScript disabled, the textarea and initial static preview remain available, but edits do not update the frame; a `noscript` message explains this. Copy is then available through normal text selection.

## Examples

```html
<iframe title="Static preview" srcdoc="&lt;p&gt;Preview&lt;/p&gt;" sandbox="" referrerpolicy="no-referrer"></iframe>
```

```tsx
import { LiveSandbox } from 'agentic-design/docs';
import 'agentic-design/docs.css';
export function Example() {
  return <LiveSandbox id="example" label="Edit HTML and CSS" previewTitle="Preview" defaultValue="<style>p { color: green }</style><p>Hello</p>" />;
}
```

The stylesheet import requires a host build that handles CSS imports. Test the actual preview, keyboard behavior, contrast, viewport, and browser security policy. See [shared web rendering](../../foundation/semantic-html.md#shared-web-rendering).
