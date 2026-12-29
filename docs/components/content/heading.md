# Heading

**Status:** Initial web implementation: `Heading` from `agentic-design/content`, with optional `agentic-design/heading.css`. Native HTML works without a framework. Vue and native mobile wrappers are not implemented. Accessibility depends on the surrounding page.

## Anatomy

A native heading from `h1` to `h6` identifies the level in the page hierarchy. Visual size can change independently, so appearance does not dictate structure.

## At a glance

| Question | Decision |
| --- | --- |
| Purpose | Label a page or content section in the document hierarchy. |
| Web element | A native `<h1>` through `<h6>`, chosen by the required `level`. |
| Visual size | `display`, `heading`, or `title`, independently selectable with `size`. |
| State and interaction | Static content; no JavaScript is required for native headings. |

## Semantics and accessibility

Select `level` from the actual document outline, not the desired font size. Use a meaningful page-level heading and organize subsequent sections under the appropriate levels. An accessible heading needs meaningful text or equivalent accessible content. Avoid placing buttons, links, or other controls inside a heading unless the page's specific interaction pattern requires it and has been evaluated. Do not assign a conflicting role or `aria-level`; the native heading element already supplies its semantics.

Use `size` to change appearance without changing the native level. Let headings wrap and grow with zoom, text resizing, long translations and different writing directions; do not truncate essential text. Check actual text/background contrast and typography in the chosen theme. A heading does not by itself establish accessibility conformance for a page.

## React component API

Build the repository and import `Heading`, `HeadingProps`, `HeadingLevel`, and `HeadingSize` from `agentic-design/content`. The ref targets `HTMLHeadingElement`.

| Prop | Type and default | Contract |
| --- | --- | --- |
| `level` | `1 \| 2 \| 3 \| 4 \| 5 \| 6`, required | Renders the corresponding native heading element. Invalid values throw `RangeError` at runtime. |
| `size` | `'display' \| 'heading' \| 'title'`, optional | Sets typography independently of the level. Defaults to `display` for level 1, `heading` for level 2, and `title` for levels 3–6. Invalid values throw `RangeError`. |
| `children` | `ReactNode`, required | The heading's meaningful content. |
| `id`, `lang`, `dir`, `className`, `style`, `aria-*`, events | Native React heading attributes | Forwarded; the component adds `ad-heading` and sets `data-ad-heading-size`. |
| `role`, `aria-level`, `dangerouslySetInnerHTML` | Not accepted | The native element supplies heading semantics and the component renders its children. |
| `ref` | `Ref<HTMLHeadingElement>` | Forwarded to the native heading. |

The `data-ad-heading-size` attribute belongs to the component and is determined by `size`; do not set it separately on the React wrapper. The wrapper does not manage focus or page navigation.

## Theme and responsive behavior

Import `agentic-design/heading.css` to apply the optional typography styles. The CSS uses `--ad-color-text` when provided and the following component-level properties, with scalable reference fallbacks from the [typography foundation](../../foundation/typography.md):

| Role | Size token and fallback | Line-height token and fallback |
| --- | --- | --- |
| `display` | `--ad-heading-display-size`: `2.25rem` | `--ad-heading-display-line-height`: `2.75rem` |
| `heading` | `--ad-heading-size`: `1.75rem` | `--ad-heading-line-height`: `2.25rem` |
| `title` | `--ad-heading-title-size`: `1.25rem` | `--ad-heading-title-line-height`: `1.75rem` |

`--ad-heading-font-family` defaults to the system UI stack, and `--ad-heading-font-weight` defaults to `600`. The component removes default heading margin; use layout spacing tokens around it. Override paired sizes and line heights together and use scalable units when preserving user text-size preferences.

These heading-specific custom properties can be supplied by a consuming theme, but they are **not currently exported or configurable by Foundation Studio**. The existing base font-size token does not automatically alter these role sizes. The stylesheet requires no JavaScript and adds no breakpoint-dependent sizing. Without it, native browser heading styles apply.

## HTML example

```html
<h1 class="ad-heading" data-ad-heading-size="display">Account</h1>
<h2 class="ad-heading" data-ad-heading-size="title">Notification preferences</h2>
```

Include `heading.css`, or provide equivalent styles. This example uses a smaller visual role on the second heading without changing its semantic level. Use a suitable hierarchy for the surrounding page.

## React example

```tsx
import { Heading } from 'agentic-design/content';
import 'agentic-design/heading.css';

export function PreferencesHeading() {
  return <Heading level={2} size="title">Notification preferences</Heading>;
}
```

React output must be server-rendered or statically rendered for its heading to be available without JavaScript. No hydration is required for the native heading itself.

## Verification

Check native heading levels and order, meaningful names, custom typography values, wrapping, zoom, root text-size changes, contrast, language and direction in context. Test the actual page and assistive technologies where applicable; automated tests alone do not prove conformance.
