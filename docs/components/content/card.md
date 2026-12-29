# Card

**Status:** Initial HTML and React web implementation with optional CSS. Vue and native mobile wrappers are not implemented. Accessibility depends on the complete page and content.

## Anatomy

A neutral `div` or meaningful `article` groups related content. Headings, links, and actions remain separate children, so each keeps its own purpose.

## At a glance

| Question | Decision |
| --- | --- |
| Purpose | Visually group related content into a surface. |
| Web element | A neutral `<div>` by default, or an `<article>` for independently meaningful content. |
| Interaction | Static container; children supply native links and buttons. No script is needed for HTML. |
| Elevation | Flat by default; `raised` opts into the theme elevation token. |

## Semantics and accessibility

Use `article` only when the content makes sense independently, such as a self-contained article or product listing; otherwise use `div`. Provide a meaningful heading when the content needs one and choose its level in the surrounding page outline. Do not make the entire card a button or nest interactive elements inside a link. Use native links for navigation and buttons for actions, with meaningful names and visible focus. The card does not provide an accessible name, landmark, keyboard behavior, or interactive state by itself.

Maintain readable text and adequate contrast against the actual surface. Do not rely on the shadow alone to convey a boundary or state: the supplied CSS includes a border. Test focus indicators, forced colors, text resizing, long content, right-to-left languages, and narrow layouts in the consuming interface. A card alone cannot guarantee accessibility conformance.

## React component API

Build the repository and import `Card`, `CardProps`, `CardElement`, and `CardElevation` from `agentic-design/content`. Import `agentic-design/card.css` for the optional surface styles. `Card<E>` selects native props and the forwarded ref for `E`.

| Prop | Type and default | Contract |
| --- | --- | --- |
| `as` | `'div'` (default) or `'article'` | Selects the native element. When explicitly using `Card<'article'>`, provide `as="article"`. Invalid runtime values throw `TypeError`. |
| `elevation` | `'none'` (default) or `'raised'` | Selects whether the stylesheet applies the theme shadow. Invalid values throw `TypeError`. |
| `children` | `ReactNode`, optional | Caller-supplied content in source order. |
| `className`, `id`, `lang`, `dir`, `aria-*`, events, other native attributes | Attributes for the selected element | Forwarded. `ad-card` is added to the class name. |
| `ref` | Ref for the selected element | Forwarded to the native element. |
| `dangerouslySetInnerHTML` | Not accepted | Supply content as children. |

The component sets `data-ad-card-elevation` from `elevation`; do not set it separately. It does not add a link, click handler, animation, padding wrappers, or image treatment.

## Theme and responsive behavior

The optional stylesheet uses `--ad-space-16` (fallback `16px`) for padding, `--ad-radius-8` (`8px`) for radius, `--ad-color-surface` (`#fff`) and `--ad-color-text` (`inherit`). Its `1px` border uses `--ad-card-border-color` (fallback `currentColor`); this card-specific property is not currently exported by Studio. Raised cards use `--ad-elevation` (fallback `0 2px 6px rgb(0 0 0 / 15%)`). Choose border and text colors that remain visible on the chosen surface, including in forced colors.

Content wraps naturally; size and placement are controlled by the parent layout. No fixed width, breakpoint, hover effect, or JavaScript is required. Without the stylesheet, native browser styling applies.

## HTML example

```html
<article class="ad-card" data-ad-card-elevation="raised">
  <h2>Account settings</h2>
  <p>Manage your profile and preferences.</p>
  <a href="/settings/">Open settings</a>
</article>
```

Include the optional stylesheet, or provide equivalent styles. The link works without JavaScript.

## React example

```tsx
import { Card } from 'agentic-design/content';
import 'agentic-design/card.css';

export function SettingsCard() {
  return (
    <Card<'article'> as="article" elevation="raised">
      <h2>Account settings</h2>
      <p>Manage your profile and preferences.</p>
      <a href="/settings/">Open settings</a>
    </Card>
  );
}
```

`as="article"` also infers the generic type without explicitly writing `<'article'>`. Server-render or statically render React output to make the content and link available without JavaScript.

## Verification

Check the selected semantics, heading hierarchy, link destinations, focus and contrast in context. Test long content and translations at narrow widths and enlarged text, forced colors, keyboard and touch, and without JavaScript. Automated checks alone do not establish conformance.
