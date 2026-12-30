# Skip Link

**Status:** Initial HTML and React web implementation with optional CSS. Accessibility depends on the destination, page layout and testing.

## Anatomy

A skip link is an ordinary link placed before repeated page content. Its clear label and in-page destination let people reach the main content quickly using the keyboard or assistive technology.

## At a glance

| Question | Decision |
| --- | --- |
| Purpose | Bypass repeated navigation or other content. |
| Web element | A native `<a>` with an in-page fragment. |
| Destination | An existing, unique target chosen by the author. |
| Interaction | Native link behavior; no JavaScript required. |

## Semantics and accessibility

Place the link early in document and keyboard order, before the content it bypasses. Give it a visible, descriptive label and point it to the unique ID of an existing destination, usually the page's main landmark. Give that destination `tabindex="-1"` (React: `tabIndex={-1}`) so it can receive focus without joining the normal Tab sequence. Test actual focus, the subsequent Tab order, and the focus indicator in supported browsers and assistive technologies.

The optional styling leaves the link visible at all times. Without CSS it remains an ordinary visible link. If a product chooses to hide it until focus, it must become clearly visible when focused, including at zoom and in forced colors. Ensure its focus indicator and text remain distinguishable against their backgrounds. The component cannot verify that a destination exists or move focus on its own; native fragment navigation supplies the behavior. Test in context; this component alone does not establish accessibility conformance.

## React component API

Build the repository and import `SkipLink` and `SkipLinkProps` from `agentic-design/navigation`. Import `agentic-design/skip-link.css` for optional styling. The ref targets `HTMLAnchorElement`.

| Prop | Type and default | Contract |
| --- | --- | --- |
| `href` | `` `#${string}` ``, required | Nonempty, whitespace-free in-page fragment pointing to a unique existing target. Invalid values throw; the component does not check the document. |
| `children` | `ReactNode`, required | A meaningful, visible link label supplied by the caller. |
| `className`, `lang`, `dir`, and other native anchor attributes | Native React anchor attributes | Forwarded; `ad-skip-link` is added to the class name. |
| `ref` | `Ref<HTMLAnchorElement>` | Forwarded to the native link. |
| `role`, `dangerouslySetInnerHTML` | Not accepted | Preserve link semantics and provide content as children. |

Use the native link without intercepting activation or replacing it with a button. The caller owns the target, its focusability, the label, and the page's reading order.

## Theme and responsive behavior

The optional stylesheet adds `--ad-space-8` padding (fallback `8px`) and a keyboard focus outline from `--ad-outline-focus` (fallback `2px solid #005fcc`). It leaves the text color and background to the surrounding page. Verify contrast with the chosen theme. The link wraps naturally within its available width; avoid clipping it at narrow widths or increased text size. Native styles apply without the stylesheet.

## HTML example

```html
<a class="ad-skip-link" href="#main-content">Skip to main content</a>
<header><!-- Site navigation --></header>
<main id="main-content" tabindex="-1">
  <h1>Welcome</h1>
  <p>Page content starts here.</p>
</main>
```

Include the optional stylesheet for theme spacing and focus styling. This works without JavaScript.

## React example

```tsx
import { SkipLink } from 'agentic-design/navigation';
import { Main } from 'agentic-design/layout';
import 'agentic-design/skip-link.css';

export function Page() {
  return (
    <>
      <SkipLink href="#main-content">Skip to main content</SkipLink>
      <header>{/* Site navigation */}</header>
      <Main id="main-content" tabIndex={-1}>
        <h1>Welcome</h1>
        <p>Page content starts here.</p>
      </Main>
    </>
  );
}
```

Server-render or statically render the page for the link and destination to work without JavaScript. IDs must be unique in the complete page.

## Verification

Using only the keyboard, focus and activate the link, confirm focus lands at the destination, then check the next Tab stop. Check visible focus, contrast, zoom, forced colors, narrow screens and JavaScript disabled. Check with representative screen readers and supported browsers; automated checks alone cannot establish conformance.
