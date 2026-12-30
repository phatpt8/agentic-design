# Breadcrumbs

**Status:** Initial HTML and React web implementation with optional CSS. Accessibility depends on the surrounding page, content and destinations.

## Anatomy

A named `nav` contains an ordered list of parent pages and the current page. Native links and a clear hierarchy help people understand where they are and return to an earlier level.

## At a glance

| Question | Decision |
| --- | --- |
| Purpose | Show a page's position in a hierarchical site. |
| Web elements | A named `<nav>` containing an `<ol>` of `<li>` items and native links. |
| Current page | The caller provides the current item; it is usually plain text with `aria-current="page"`. |
| Interaction | Native links work without JavaScript. |

## Semantics and accessibility

Provide a concise, localized landmark label such as “Breadcrumb”; distinguish it from other navigation landmarks. Order items from the highest relevant parent to the current page. Use meaningful link text and real URLs for ancestors. The last item represents the current page; use plain text with `aria-current="page"`, or a link with that attribute if a current-page link is needed. There should be at most one current item in the trail. Keep the current page visible rather than representing it only by color.

The component does not infer a site hierarchy, create links or choose the current item. Supply native `li` children and maintain the same DOM and visual order. Do not assign menu roles. Preserve visible focus, contrast and usable targets. Test long labels, localization, right-to-left text, zoom and screen readers. A landmark alone does not establish accessibility conformance.

## React component API

Build the repository and import `Breadcrumbs` and `BreadcrumbsProps` from `agentic-design/navigation`. Import `agentic-design/breadcrumbs.css` for the optional layout. The ref targets `HTMLElement` (the native `<nav>`).

| Prop | Type and default | Contract |
| --- | --- | --- |
| `label` | `string`, required | Localized landmark name. Empty or whitespace-only values throw `TypeError`. |
| `children` | `ReactNode`, required | Caller-supplied native `li` elements in hierarchy order. |
| `className`, `id`, `lang`, `dir`, events, other native nav attributes | Native React nav attributes | Forwarded; `ad-breadcrumbs` is added to the class name. |
| `ref` | `Ref<HTMLElement>` | Forwarded to the native nav. |
| `role`, `aria-label`, `aria-labelledby`, `dangerouslySetInnerHTML` | Not accepted | The component supplies native semantics and a name through `label`. |

The component wraps children in an `ol`; do not pass another list as its direct child. TypeScript cannot verify the rendered child structure, meaningful labels, unique current item, or real destinations. The caller is responsible for these requirements.

## Theme and responsive behavior

The optional stylesheet retains ordered list markers and uses a wrapping flex row with gaps from `--ad-space-8` (fallback `8px`) and `--ad-space-24` (fallback `24px`). The inline-start indentation uses `--ad-space-24`. Long item text can wrap; links and other content retain the browser or consuming theme styles. No breakpoint or JavaScript is required. Without the stylesheet, the list uses native browser styling. Check narrow widths, zoom, forced colors and both writing directions with the actual content.

## HTML example

```html
<nav class="ad-breadcrumbs" aria-label="Breadcrumb">
  <ol>
    <li><a href="/">Home</a></li>
    <li><a href="/guides/">Guides</a></li>
    <li><span aria-current="page">Getting started</span></li>
  </ol>
</nav>
```

Include the optional stylesheet for theme spacing and wrapping. The links remain usable without JavaScript.

## React example

```tsx
import { Breadcrumbs } from 'agentic-design/navigation';
import 'agentic-design/breadcrumbs.css';

export function GuideBreadcrumbs() {
  return (
    <Breadcrumbs label="Breadcrumb">
      <li><a href="/">Home</a></li>
      <li><a href="/guides/">Guides</a></li>
      <li><span aria-current="page">Getting started</span></li>
    </Breadcrumbs>
  );
}
```

Server-render or statically render the component for its links and current page to be available without JavaScript. Integrate framework routing only when requested and preserve real link destinations.

## Verification

Check landmark naming, hierarchy, link destinations, current page, keyboard focus and order. Test narrow widths, enlarged text, long translations, right-to-left layout, forced colors and JavaScript disabled. Check representative assistive technologies; automated checks alone cannot establish conformance.
