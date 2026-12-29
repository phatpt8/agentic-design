# Icon

**Status:** An initial unstyled React web wrapper and native SVG markup are available. No icon artwork, icon catalog, or native-mobile implementation is bundled. See the [iconography foundation](../../foundation/iconography.md) for family and licensing policy.

## Anatomy

A native `svg` contains caller-supplied shapes. Decorative icons are hidden from assistive technology; meaningful icons need a clear accessible name.

## Purpose and semantics

Icon displays consumer-supplied SVG shapes. It does not choose, fetch, or generate an icon by name. Use reviewed artwork from the consuming project or an appropriately licensed family; the simple circles below illustrate geometry and are not an icon set. Do not copy third-party artwork without preserving its applicable notices. The foundation selects Lucide for new web glyphs when the consumer has not already chosen a reviewed family; the wrapper does not install or include Lucide.

Decorative SVGs, including those accompanying a visible label or inside a separately named button, are hidden from assistive technology by default. For meaningful standalone artwork, supply one nonempty, localized `aria-label` or a valid `aria-labelledby` reference; the wrapper exposes it as an image. Give an icon-only button its own accessible action name and hide the icon. Do not put links, buttons, focusable descendants, or event-only actions inside SVG artwork. Icons alone must not convey status without a textual equivalent.

## Component API

Import `Icon` and `IconProps` from `agentic-design/content` after `npm run build`. The wrapper renders `svg` and forwards its native SVG attributes and ref. No SVG assets are bundled.

| Prop | Type and default | Contract |
| --- | --- | --- |
| `children` | `ReactNode`; optional in the type | SVG artwork supplied by the consumer, such as a `path` or `circle`. |
| `viewBox` | `string`; default `'0 0 24 24'` | Coordinate system of the supplied artwork; override it when its source requires another view box. |
| `width`, `height` | Native SVG `number \| string`; default `20` each | Dimensions in CSS pixels for numeric values, following the foundation's ordinary web reference. Set both when resizing. |
| `fill` | Native SVG fill value; default `'currentColor'` | Inherits text color. For stroke-based artwork, supply the appropriate `fill`, `stroke`, and stroke attributes. |
| `aria-label` **or** `aria-labelledby` | `string`; optional | A meaningful accessible name; the wrapper adds `role="img"`. Provide at most one. A label must be nonempty and referenced IDs must exist. |
| `className`, `style`, other SVG attributes | Native React SVG attributes | Forwarded. Do not use the icon as an interactive control. |
| `ref` | `Ref<SVGSVGElement>`; optional | Ref to the native SVG element. |

When neither name is supplied, the wrapper sets `aria-hidden="true"`. It sets `focusable="false"` for both cases and controls `aria-hidden`, `role`, and `focusable`; `tabIndex` is not part of the TypeScript API. TypeScript validates prop shapes but cannot verify that names are meaningful or referenced IDs exist. Adapt directional artwork for RTL only when its meaning requires it; check contrast, resizing, and assistive-technology behavior in context.

## Examples

### HTML

```html
<p>
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
    <circle cx="12" cy="12" r="4"></circle>
  </svg>
  Draft
</p>
```

### React

```tsx
import { Icon } from 'agentic-design/content';

export function DraftStatus() {
  return <p><Icon><circle cx="12" cy="12" r="4" /></Icon> Draft</p>;
}
```

To provide a standalone name, use `<Icon aria-label="Online">...</Icon>` with appropriate SVG children. See the [shared web rendering guidance](../../foundation/semantic-html.md#shared-web-rendering) and the [standalone example](../../../examples/icons-divider.html).
