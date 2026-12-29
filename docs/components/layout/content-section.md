# Content Section

**Status:** Initial HTML and React web implementation with optional CSS. Vue and native mobile wrappers are not implemented. Accessibility depends on the surrounding page and content.

## Anatomy

A native `section` groups related, always-visible content. A caller-provided heading explains the group's purpose, and can name the section when a region landmark helps people navigate.

## At a glance

| Question | Decision |
| --- | --- |
| Purpose | Group a meaningful part of a page, such as a feature or contact section. |
| Web element | A native `<section>`; the caller provides its heading and content. |
| Layout | Fluid width with a theme-adjustable maximum and spacing. |
| Interaction | Content stays visible; HTML and server-rendered React work without JavaScript. |

## Semantics and accessibility

Use a section for a meaningful group of related content, normally with a visible heading at the appropriate level in the page hierarchy. Choose a neutral `div` when content is grouped only for styling. When a region landmark would help navigation, connect the section to its visible heading with a unique ID and `aria-labelledby`, or supply another appropriate accessible name. A section without an accessible name is not exposed as a region landmark. Avoid creating so many named regions that landmarks become difficult to use.

Content Section does not create a heading or name automatically. Preserve meaningful source order, visible focus, contrast and readable content at narrow widths, zoom, increased text sizes and in different writing directions. Test the actual page and assistive technologies; a section alone does not establish accessibility conformance.

For content people should reveal or hide, use the separate [Section disclosure](../content/section.md). Content Section does not toggle or conceal its children.

## React component API

Build the repository and import `ContentSection` and `ContentSectionProps` from `agentic-design/layout`. Import `agentic-design/content-section.css` for the optional sizing. The ref targets `HTMLElement` (the native `<section>`).

| Prop | Type and default | Contract |
| --- | --- | --- |
| `children` | `ReactNode`, optional | Caller-supplied heading and related content in source order. |
| `id`, `aria-labelledby`, `aria-label` | Native attributes, optional | The caller supplies unique IDs and an appropriate accessible name when a region landmark is useful. |
| `className`, `lang`, `dir`, events, other native attributes | Native React section attributes | Forwarded. `ad-content-section` is added to the class name. |
| `ref` | `Ref<HTMLElement>` | Forwarded to the native element. |
| `role`, `dangerouslySetInnerHTML` | Not accepted | The native element supplies its semantics; supply content as children. |

The component adds no heading, name, background, routing, animation, focus handling or disclosure state. It does not choose a heading level or make its children responsive automatically.

## Theme and responsive behavior

The optional stylesheet uses `--ad-space-32` (fallback `32px`) for block padding and `--ad-space-16` (fallback `16px`) for inline padding. Its width fills available space up to `--ad-content-section-max-width` (fallback `75rem`), with automatic inline margins. `--ad-content-section-max-width` is a consumer-defined CSS property; it is not currently exported or configurable in Studio. The fluid width adapts without fixed viewport breakpoints. Long text may wrap, but child layouts and media must also be responsive.

Without the stylesheet, native browser styles apply. To make a full-width background with a constrained content area, compose the section with [Background](../content/background.md) or [Container](container.md) without duplicating section semantics.

## HTML example

```html
<section class="ad-content-section" aria-labelledby="features-title">
  <h2 id="features-title">Features</h2>
  <p>Explore what this product can do.</p>
</section>
```

Include the optional stylesheet for sizing. The content remains visible without JavaScript.

## React example

```tsx
import { ContentSection } from 'agentic-design/layout';
import 'agentic-design/content-section.css';

export function Features() {
  return (
    <ContentSection aria-labelledby="features-title">
      <h2 id="features-title">Features</h2>
      <p>Explore what this product can do.</p>
    </ContentSection>
  );
}
```

Use a unique heading ID for each section and select an appropriate heading level. Server-render or statically render React output for its content to be available without JavaScript.

## Verification

Check the section's heading and, when intended, its accessible region name. Verify source order, readable focus, narrow widths, enlarged text, long content, direction, forced colors and no-JavaScript behavior. Automated checks alone do not establish conformance.
