# Image

**Status:** Initial unstyled React web implementation: `Image` from `agentic-design/content`. Native HTML works independently. No images, fallback artwork, Vue wrapper, or native-mobile implementation are bundled. Accessibility depends on the image and its context.

## Anatomy

A native `img` combines a source with explicit alternative text. An empty alternative marks decoration; a useful description communicates meaningful content.

## At a glance

| Question | Decision |
| --- | --- |
| Purpose | Present a consumer-supplied image. Use [Avatar](avatar.md) when the image represents a person, team, or entity. |
| Web element | Native `<img>`; the browser selects, loads, and decodes the resource. |
| Required inputs | A nonempty `src` string and an explicit `alt` string; `alt=""` is valid for a decorative image. |
| State | Browser-managed loading and error behavior; no custom fallback or JavaScript is added. |

## Text alternatives and accessibility

Choose `alt` for the image's **purpose in context**, not its filename. For an informative image, describe the information a person needs from it in concise text. When the image is decorative or repeats adjacent text without adding information, use `alt=""`; do not omit `alt`. For an image that is the only content of a link or button, its alternative should communicate the action or destination. If visible text already names the link or button, an empty alternative may avoid repetition. Complex diagrams can need a short alternative plus an equivalent detailed description nearby.

Do not hide a meaningful image with `aria-hidden`, replace a useful alternative with generic text such as “image”, or infer a description from the URL. The type can require an explicit string but cannot determine whether it is accurate. The author must review the image, its adjacent content, the locale, and the accessible name of any enclosing link or button. A type check alone does not establish accessibility conformance.

## React component API

Build the repository and import `Image` and `ImageProps` from `agentic-design/content`. The ref targets `HTMLImageElement`.

| Prop | Type and default | Contract |
| --- | --- | --- |
| `src` | `string`, required | Consumer-supplied image URL. A missing, non-string, empty, or whitespace-only value throws `TypeError`. |
| `alt` | `string`, required | Explicit alternative. An empty string is allowed for a decorative image; a missing or non-string value throws `TypeError`. |
| `width`, `height` | Native React image attributes, optional | Intrinsic dimensions can reserve aspect ratio before the image loads and reduce layout shift. |
| `srcSet`, `sizes` | Native React image attributes, optional | Supply valid responsive candidates and a source-size hint when appropriate; the browser chooses the resource. `src` remains the required fallback. |
| `loading`, `decoding`, `fetchPriority` | Native React image attributes, optional | Forwarded. The component adds no loading or priority default. Avoid automatically lazy-loading an important above-the-fold image. |
| `onLoad`, `onError`, `className`, `style`, `aria-*` | Native React image attributes, optional | Forwarded. Event handlers need JavaScript; they do not supply automatic fallback behavior. |
| `ref` | `Ref<HTMLImageElement>`, optional | Forwarded to the native image. |
| `children`, `dangerouslySetInnerHTML` | Not accepted | `<img>` is a void element. |

The component adds no styles, theme tokens, wrapper, image optimization, placeholder, retry, or fallback artwork. It does not choose loading priority or fetch resources itself. Verify image URLs and permissions in the consuming project. For responsive sizing, a consumer can apply `max-inline-size: 100%; height: auto` when that fits the design; do not distort or crop essential information. Set both dimensions when known. If an image fails to load, browser rendering of alternatives varies; do not assume that a visual fallback or spoken announcement will appear.

## HTML examples

```html
<img src="/images/park.jpg" alt="A path through a park" width="800" height="450">
```

```html
<p><img src="/images/check.svg" alt="" width="24" height="24"> Saved</p>
```

Replace the illustrative URLs with images the project can use. The first image conveys information; the second is decorative because the adjacent text communicates the status. Native image loading needs no JavaScript.

## React example

```tsx
import { Image } from 'agentic-design/content';

export function ParkImage() {
  return <Image src="/images/park.jpg" alt="A path through a park" width={800} height={450} />;
}
```

React output must be server-rendered or statically rendered for the image to be available without JavaScript. No hydration is required for the native `<img>` itself. Depending on the React version and props, React DOM server may emit an image preload; inspect the rendered output when resource priority matters.

## Verification and references

Check informative and decorative alternatives, enclosing link/button names, resource loading and failure, `srcSet` selection where used, dimension and aspect-ratio behavior, narrow viewports, text alternatives in context, and JavaScript-free output. Test with actual assets and assistive technologies in the intended environment. See the [W3C images tutorial](https://www.w3.org/WAI/tutorials/images/) and [MDN image element](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/img).
