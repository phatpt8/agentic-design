# Footer

**Status:** Initial HTML and React web implementation with optional CSS. Vue and native mobile wrappers are not implemented. Accessibility depends on the surrounding page and content.

## Anatomy

A native `footer` contains caller-provided supporting information and navigation. Its location determines its landmark meaning, helping people and tools understand the page structure.

## At a glance

| Question | Decision |
| --- | --- |
| Purpose | Contain supporting information or navigation for a page or section. |
| Web element | A native `<footer>`; landmark meaning depends on its location. |
| Layout | Optional wrapping flex layout using shared spacing tokens. |
| Interaction | Children provide ordinary links and controls; no JavaScript is needed for HTML. |

## Semantics and accessibility

Place a site-wide footer outside `main`, `article`, `section`, `nav`, and `aside` to expose the browser's contentinfo landmark. A footer inside a sectioning element or `main` belongs to that context and does not become a page contentinfo landmark. A page should ordinarily have one visible site-wide contentinfo landmark. Do not assign a `contentinfo` role to a nested footer. Give navigation landmarks concise, distinguishable names; see [Navigation](navigation.md).

Use meaningful link text and destinations, and keep source and keyboard order logical as the layout wraps. Ensure visible focus, sufficient contrast, and appropriate target size in the consuming theme. Check long translations, right-to-left layouts, text resizing, zoom, touch, and forced colors. Footer alone does not establish accessibility conformance.

## React component API

Build the repository and import `Footer` and `FooterProps` from `agentic-design/navigation`. Import `agentic-design/footer.css` for the optional layout. The ref targets `HTMLElement` (the native `<footer>`).

| Prop | Type and default | Contract |
| --- | --- | --- |
| `children` | `ReactNode`, optional | Caller-supplied supporting text, navigation, or actions in source order. |
| `className`, `id`, `lang`, `dir`, `aria-*`, events, other native attributes | Native React footer attributes | Forwarded. `ad-footer` is added to the class name. |
| `ref` | `Ref<HTMLElement>` | Forwarded to the native element. |
| `dangerouslySetInnerHTML` | Not accepted | Supply content as children. |

The component does not add links, legal text, navigation, routing, a background, sticky positioning, or interaction state. Avoid conflicting explicit roles that override native semantics.

## Theme and responsive behavior

The optional stylesheet uses `--ad-space-16` (fallback `16px`) for the gap and block padding, and `--ad-space-24` (fallback `24px`) for inline padding. It arranges direct children in a wrapping flex row, keeps their source order, and permits long text to wrap. Child navigation is responsible for its own responsive layout; `agentic-design/navigation.css` supplies one for Navigation lists. No fixed width, breakpoint, hidden content, or JavaScript is added. Without the stylesheet, native browser styles apply. Theme and content colors must be checked together for contrast.

## HTML example

```html
<footer class="ad-footer">
  <p>Example project</p>
  <nav class="ad-navigation" aria-label="Footer">
    <ul>
      <li><a href="/about/">About</a></li>
      <li><a href="/contact/">Contact</a></li>
    </ul>
  </nav>
</footer>
```

Include the optional Footer and Navigation stylesheets for their respective layouts. Links work without JavaScript.

## React example

```tsx
import { Footer, Navigation } from 'agentic-design/navigation';
import 'agentic-design/footer.css';
import 'agentic-design/navigation.css';

export function SiteFooter() {
  return (
    <Footer>
      <p>Example project</p>
      <Navigation label="Footer">
        <ul>
          <li><a href="/about/">About</a></li>
          <li><a href="/contact/">Contact</a></li>
        </ul>
      </Navigation>
    </Footer>
  );
}
```

Server-render or statically render React output for links and landmarks to be available without JavaScript. No hydration is required for the native footer or links.

## Verification

Check landmark placement, link names and destinations, focus visibility, keyboard order, and contrast. Test narrow widths, 200% text resizing, long labels, direction, forced colors, touch, and no JavaScript. Validate the complete page with assistive technologies as appropriate; automated checks alone do not establish conformance.
