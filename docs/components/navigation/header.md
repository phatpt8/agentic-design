# Header

**Status:** Initial HTML and React web implementation with optional CSS. Vue and native mobile wrappers are not implemented. Accessibility depends on the surrounding page and content.

## Anatomy

A native `header` contains caller-provided branding, navigation, or actions. Its location determines its landmark meaning, keeping the page structure understandable.

## At a glance

| Question | Decision |
| --- | --- |
| Purpose | Contain introductory content, branding, navigation or actions for a page or section. |
| Web element | A native `<header>`; its landmark meaning depends on its location. |
| Layout | Optional wrapping flex layout using shared spacing tokens. |
| Interaction | Children provide ordinary links and controls; no JavaScript is needed for HTML. |

## Semantics and accessibility

Place a site-wide header outside `main`, `article`, `section`, `nav`, and `aside` to expose the browser's banner landmark. A header inside a sectioning element or `main` is introductory content for that context and does not become a page banner. A page should ordinarily have one visible site banner. Do not assign a `banner` role to a nested header. Use a meaningful home-link name for a logo and a text alternative if the logo is an image. Give each navigation landmark an appropriate accessible name and mark the current destination where applicable; see [Navigation](navigation.md).

Keep links and buttons in meaningful source and keyboard order. Do not hide navigation at narrow widths without providing an accessible, usable alternative. The optional stylesheet wraps direct children, but cannot ensure arbitrary child content fits: navigation lists and long labels must also be allowed to wrap. Preserve visible focus, adequate contrast and target size in the consuming theme. Check long translations, right-to-left layouts, text resizing, zoom, touch and forced colors. Header alone does not establish accessibility conformance.

## React component API

Build the repository and import `Header` and `HeaderProps` from `agentic-design/navigation`. Import `agentic-design/header.css` for the optional layout. The ref targets `HTMLElement` (the native `<header>`).

| Prop | Type and default | Contract |
| --- | --- | --- |
| `children` | `ReactNode`, optional | Caller-supplied branding, navigation and actions in source order. |
| `className`, `id`, `lang`, `dir`, `aria-*`, events, other native attributes | Native React header attributes | Forwarded. `ad-header` is added to the class name. |
| `ref` | `Ref<HTMLElement>` | Forwarded to the native element. |
| `dangerouslySetInnerHTML` | Not accepted | Supply content as children. |

The component does not add a logo, heading, navigation, menu, sticky positioning, background color, routing, focus handling, or interaction state. Avoid conflicting explicit roles that override native semantics.

## Theme and responsive behavior

The optional stylesheet uses `--ad-space-16` (fallback `16px`) for the gap and block padding, and `--ad-space-24` (fallback `24px`) for inline padding. It arranges direct children in a wrapping flex row, keeps their source order, and permits long text to wrap. Child navigation is responsible for its own responsive layout; `agentic-design/navigation.css` supplies one for Navigation lists. No fixed width, breakpoint, hidden content or JavaScript is added. Without the stylesheet, native browser styles apply. Theme and content colors must be checked together for contrast.

## HTML example

```html
<header class="ad-header">
  <a href="/">Example home</a>
  <nav class="ad-navigation" aria-label="Main">
    <ul>
      <li><a href="/" aria-current="page">Home</a></li>
      <li><a href="/about/">About</a></li>
    </ul>
  </nav>
</header>
```

Include the optional Header and Navigation stylesheets for their respective layouts. Links work without JavaScript.

## React example

```tsx
import { Header, Navigation } from 'agentic-design/navigation';
import 'agentic-design/header.css';
import 'agentic-design/navigation.css';

export function SiteHeader() {
  return (
    <Header>
      <a href="/">Example home</a>
      <Navigation label="Main">
        <ul>
          <li><a href="/" aria-current="page">Home</a></li>
          <li><a href="/about/">About</a></li>
        </ul>
      </Navigation>
    </Header>
  );
}
```

Server-render or statically render React output for links and landmarks to be available without JavaScript. No hydration is required for the native header or links.

## Verification

Check landmark placement, link names and destinations, focus visibility, keyboard order, current-page state and contrast. Test narrow widths, 200% text resizing, long labels, direction, forced colors, touch and no JavaScript. Validate the complete page with assistive technologies as appropriate; automated checks alone do not establish conformance.
