# Avatar

**Status:** Native HTML and an initial unstyled React web wrapper are available. No images, fallback artwork, or native-mobile implementation are bundled.

## Anatomy

A native `img` presents a consumer-supplied identity image. Its alternative text depends on whether the image adds information in context.

## Purpose and semantics

Avatar displays a consumer-provided image representing a person, team, or entity. It renders a native `img`; the caller provides its source and explicit `alt` text. Use `alt=""` when adjacent visible text already conveys the same identity and the image adds no information. When the image provides information not otherwise available, provide a concise meaningful alternative. Avoid repeating a person's name unnecessarily, and never rely on the image alone for an action's accessible name.

The browser handles image selection, loading, and failures. The wrapper does not fetch an image itself, replace a failed source, infer initials, or manage a fallback state. A broken image may be rendered differently across browsers; a meaningful alternative or adjacent text must remain available. Applications needing a specific placeholder or retry behavior must implement and test it separately, including without JavaScript.

## Component API

Import `Avatar` and `AvatarProps` from `agentic-design/content` after `npm run build`. The unstyled wrapper forwards native image attributes, events, and the ref. `AvatarProps` derives from `ComponentPropsWithoutRef<'img'>`, requires `src` and `alt`, and excludes `children` and `dangerouslySetInnerHTML` because `img` is a void element.

| Prop | Type and default | Contract |
| --- | --- | --- |
| `src` | `string`; required | Image URL supplied by the consumer. Use an appropriate, authorized source. |
| `alt` | `string`; required, may be empty | Text alternative or `""` for a decorative image with equivalent nearby content. |
| `width`, `height` | `number \| string`; optional | Native dimension attributes; supplying both can reserve space while loading. |
| `srcSet`, `sizes`, `loading`, `decoding`, `onError` | Native React image attributes; optional | Forwarded. Error handlers require JavaScript and are not an automatic fallback. |
| `className`, `style`, `aria-*` | Native React image attributes; optional | Forwarded; consumers own presentation and must preserve the correct alternative. |
| `ref` | `Ref<HTMLImageElement>`; optional | Ref to the native image. |

No shape, size variant, theme token mapping, initials, or visual fallback is added. Consumer styles should preserve image proportions, avoid clipping essential information, and work with zoom and different themes.

## Examples

### HTML

```html
<p><img src="/images/alex.jpg" alt="" width="40" height="40"> Alex</p>
```

### React

```tsx
import { Avatar } from 'agentic-design/content';

export function TeamMember() {
  return <p><Avatar src="/images/alex.jpg" alt="" width={40} height={40} /> Alex</p>;
}
```

Replace the example URL with an available image. If the image conveys information beyond the adjacent text, supply an appropriate nonempty `alt`. See [shared web rendering](../../foundation/semantic-html.md#shared-web-rendering) and the [standalone example](../../../examples/avatar-spinner.html).
