# Aside

**Status:** Initial HTML and React web implementation with optional CSS. Accessibility depends on the surrounding page and content.

## Anatomy

An `aside` holds content related to the page but separate from its main flow. Its native semantics help people find complementary information; a clear heading helps everyone understand why it is there.

## At a glance

| Question | Decision |
| --- | --- |
| Purpose | Present related resources, contextual help, or other complementary content. |
| Web element | A native `<aside>` with caller-provided content. |
| Layout | Fluid width and theme-based padding; the parent determines placement. |
| Interaction | Content remains visible without JavaScript. |

## Semantics and accessibility

Place content in a meaningful reading order, whether the parent displays it beside or below other content. Use an appropriate visible heading. An aside is a complementary landmark when it is not inside an article; an aside inside an article represents content related to that article and may not be exposed as a landmark. When multiple complementary landmarks exist, give each a distinct accessible name, preferably using `aria-labelledby` and a unique heading ID. Avoid unnecessary landmarks; use a neutral container for purely visual grouping.

Aside does not add a heading, accessible name, keyboard interaction, focus handling, or a navigation landmark. Use a labeled `<nav>` inside it when its content is navigation. Preserve readable contrast and visible focus for interactive children. Test the actual page, including keyboard and assistive technology behavior; the element alone does not establish accessibility conformance.

## React component API

Build the repository and import `Aside` and `AsideProps` from `agentic-design/layout`. Import `agentic-design/aside.css` for optional styling. The ref targets the native `HTMLElement`.

| Prop | Type and default | Contract |
| --- | --- | --- |
| `children` | `ReactNode`, optional | Caller-supplied complementary content. |
| `id`, `aria-labelledby`, `aria-label` | Native attributes, optional | The caller supplies unique IDs and a useful accessible name when needed. |
| `className`, `lang`, `dir`, events, other native attributes | Native React aside attributes | Forwarded; `ad-aside` is added to the class name. |
| `ref` | `Ref<HTMLElement>` | Forwarded to the aside. |
| `role`, `dangerouslySetInnerHTML` | Not accepted | Preserve native semantics and supply content as children. |

## Theme and responsive behavior

The optional stylesheet sets fluid `width: 100%`, `min-width: 0`, and padding from `--ad-space-16` (fallback `16px`). Text can wrap; children such as media and tables must also fit their container. The parent chooses the column width, breakpoints, wrapping and source order. No breakpoint is imposed by Aside. Without the stylesheet, native browser styles apply.

## HTML example

```html
<aside class="ad-aside" aria-labelledby="resources-title">
  <h2 id="resources-title">Related resources</h2>
  <p>Find more guidance for your page.</p>
  <a href="/guides">Browse guides</a>
</aside>
```

Include the optional stylesheet for theme spacing. The content is available without JavaScript.

## React example

```tsx
import { Aside } from 'agentic-design/layout';
import 'agentic-design/aside.css';

export function Resources() {
  return (
    <Aside aria-labelledby="resources-title">
      <h2 id="resources-title">Related resources</h2>
      <p>Find more guidance for your page.</p>
      <a href="/guides">Browse guides</a>
    </Aside>
  );
}
```

Use a unique heading ID per instance and a heading level appropriate to the page. Server-render or statically render React output for content to be available without JavaScript.

## Verification

Check landmark names and reading order in context, responsive reflow, enlarged text, keyboard focus, contrast and no-JavaScript behavior. Automated checks alone cannot establish conformance.
