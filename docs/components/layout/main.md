# Main

**Status:** Initial HTML and React web implementation with optional CSS. Vue and native mobile wrappers are not implemented. Accessibility depends on the surrounding page and content.

## Anatomy

A native `main` contains the page's primary content. A skip link can point to its unique ID, helping people reach that content without repeating navigation.

## At a glance

| Question | Decision |
| --- | --- |
| Purpose | Identify and optionally size the primary content of a page. |
| Web element | A native `<main>`; callers supply the content and any skip link. |
| Layout | Fluid width with an optional, theme-adjustable maximum and spacing. |
| Interaction | Static content; HTML and server-rendered React work without JavaScript. |

## Semantics and accessibility

Place the page's primary content inside one visible `main` landmark. Do not nest it inside `article`, `aside`, `footer`, `header`, or `nav`, or inside another `main`. Supply a meaningful page heading in the content. Use a unique `id` when a skip link targets it; `tabindex="-1"` lets the target receive programmatic focus without adding it to the normal Tab sequence. Check skip-link focus behavior in supported browsers and preserve visible focus.

Main does not add a heading, skip link, focus handler, or accessible name automatically. Keep document order meaningful, avoid clipping content at zoom or text resizing, and test long translations, right-to-left layouts and actual pages with assistive technology. A landmark alone does not establish accessibility conformance.

## React component API

Build the repository and import `Main` and `MainProps` from `agentic-design/layout`. Import `agentic-design/main.css` for the optional sizing. The ref targets `HTMLElement` (the native `<main>`).

| Prop | Type and default | Contract |
| --- | --- | --- |
| `children` | `ReactNode`, optional | Caller-supplied primary content in source order. |
| `id`, `tabIndex` | Native attributes, optional | The caller supplies a unique skip-link target and, when needed, `tabIndex={-1}`. |
| `className`, `lang`, `dir`, `aria-*`, events, other native attributes | Native React main attributes | Forwarded. `ad-main` is added to the class name. |
| `ref` | `Ref<HTMLElement>` | Forwarded to the native element. |
| `role`, `dangerouslySetInnerHTML` | Not accepted | The native element supplies the landmark; supply content as children. |

The component does not add routing, page headings, scrolling, focus management, navigation, a fixed height, or a skip link. A caller can use native attributes and events as appropriate.

## Theme and responsive behavior

The optional stylesheet uses `--ad-space-24` (fallback `24px`) for block padding and `--ad-space-16` (fallback `16px`) for inline padding. Its width fills available space up to `--ad-main-max-width` (fallback `75rem`), with automatic inline margins. `--ad-main-max-width` is a consumer-defined CSS property; it is not currently exported or configurable in Studio. The fluid width adapts without fixed viewport breakpoints. Long text may wrap, but child layouts and media must also be responsive.

Without the stylesheet, native browser styles apply. Use the existing [Container](container.md) as an alternative when its configurable breakpoint-based widths or responsive gutters are needed; do not nest a second `main` inside this component.

## HTML example

```html
<a href="#main-content">Skip to main content</a>
<main id="main-content" class="ad-main" tabindex="-1">
  <h1>Overview</h1>
  <p>Page content goes here.</p>
</main>
```

Include the optional stylesheet for sizing. The native skip link and content work without JavaScript.

## React example

```tsx
import { Main } from 'agentic-design/layout';
import 'agentic-design/main.css';

export function Page() {
  return (
    <>
      <a href="#main-content">Skip to main content</a>
      <Main id="main-content" tabIndex={-1}>
        <h1>Overview</h1>
        <p>Page content goes here.</p>
      </Main>
    </>
  );
}
```

Server-render or statically render React output for the landmark, content and skip link to be available without JavaScript. Do not add a second `main` around this example.

## Verification

Check for one visible main landmark, the unique skip-link target, actual keyboard focus, readable focus indication and a meaningful heading. Test narrow widths, enlarged text, long content, direction, forced colors and no JavaScript. Automated checks alone do not establish conformance.
