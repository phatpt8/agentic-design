# Figure

**Status:** Initial HTML and React web implementation with optional CSS. Accessibility depends on the content, its alternative and the surrounding page.

## Anatomy

A native `figure` groups self-contained content with an optional `figcaption`. The visible caption gives people context, while the native relationship helps readers and assistive technologies understand that the two belong together.

## At a glance

| Question | Decision |
| --- | --- |
| Purpose | Group a self-contained image, illustration, chart, quotation or example with its caption when useful. |
| Web elements | Native `<figure>` and, when provided, one `<figcaption>`. |
| Content | The author provides the content, caption and any text alternatives. |
| Interaction | Static HTML and server-rendered React work without JavaScript. |

## Semantics and accessibility

Use a figure when the grouped material can be referenced from the surrounding text and remains meaningful when moved away from its original position. A caption is optional, but when present it should describe or provide context for the figure rather than act as a generic label. The React component renders its caption last; raw HTML also permits a first-child caption. Include at most one `figcaption` as the first or last child, and do not add another when using the React `caption` prop.

A caption does not automatically replace an image's `alt` text or provide a complete alternative to a complex chart. Give an informative image a useful `alt` describing its purpose; use `alt=""` when the image is decorative or truly repeats adjacent information. Provide an equivalent detailed description or data table for complex visual information when needed. See [Image](image.md) and the [accessibility standard](../../accessibility/README.md).

Choose content order, links, focus and sufficient contrast in context. Figure does not create an image, description, fallback, interaction or accessibility guarantee. Test the actual content with keyboard and assistive technologies.

## React component API

Build the repository and import `Figure` and `FigureProps` from `agentic-design/content`. Import `agentic-design/figure.css` for optional styling. The ref targets `HTMLElement` (the native `<figure>`).

| Prop | Type and default | Contract |
| --- | --- | --- |
| `children` | `ReactNode`, optional | Caller-supplied self-contained content. Do not include a second `figcaption` when using `caption`. |
| `caption` | `ReactNode`, optional | When provided, renders a native `figcaption` after the children. `null`, `undefined` and boolean values render no caption. Supply meaningful visible content. |
| `id`, `className`, `lang`, `dir`, `aria-*`, events and other native attributes | Native React figure attributes | Forwarded; `ad-figure` is added to the class name. |
| `ref` | `Ref<HTMLElement>` | Forwarded to the figure. |
| `role`, `dangerouslySetInnerHTML` | Not accepted | Preserve native semantics and supply content as children. |

The component does not validate the suitability of the content, text alternatives, caption text or number of captions supplied as children. Callers must verify them in context.

## Theme and responsive behavior

The optional stylesheet removes the browser's default figure margin and uses `--ad-space-8` (fallback `8px`) before a trailing caption. Direct `img` elements and images directly inside a `picture` have a maximum inline size of 100% and automatic block size to preserve aspect ratio. Other content, including SVG, tables, nested media and charts, remains the author's responsibility. Long caption text can wrap. The parent determines figure width and layout; test zoom, narrow viewports, writing direction and enlarged text.

Without the stylesheet, native browser styles apply. No JavaScript or breakpoint is required.

## HTML example

```html
<figure class="ad-figure">
  <img src="/images/park.jpg" alt="A winding path through a park" width="800" height="450">
  <figcaption>A path through the community park.</figcaption>
</figure>
```

Include the optional stylesheet for spacing and responsive image sizing, and replace the example URL with an available image. The content is available without JavaScript.

## React example

```tsx
import { Figure, Image } from 'agentic-design/content';
import 'agentic-design/figure.css';

export function ParkFigure() {
  return (
    <Figure caption="A path through the community park.">
      <Image src="/images/park.jpg" alt="A winding path through a park" width={800} height={450} />
    </Figure>
  );
}
```

Server-render or statically render React output for the figure to be available without JavaScript. Choose alternatives and captions appropriate to the actual content.

## Verification

Check the native figure and caption relationship, text alternatives and any detailed equivalent, source order, contrast, long captions, responsive media and no-JavaScript rendering. Check actual content and representative assistive technologies; automated checks alone cannot establish conformance.
