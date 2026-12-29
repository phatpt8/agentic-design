# Navigation

**Status:** Native HTML and React web implementation. Native iOS and Android adapters require a qualified React Native target and are not yet implemented. Accessibility depends on the surrounding page and links.

## Anatomy

A named `nav` groups ordinary links, often in a list. A clear landmark and meaningful link names help people and tools find their way.

## At a glance

| Question | Decision |
| --- | --- |
| Purpose | Group links to related destinations. |
| Web element | A named native `<nav>` containing ordinary links, optionally grouped in a list. |
| State | The caller owns destinations and marks the current page with `aria-current="page"`. |
| Interaction | Browser-native links; no scripts are needed for HTML or server-rendered output. |

## Semantics and accessibility

Provide a concise, localized label such as “Main” or “Footer” to distinguish navigation landmarks; assistive technology announces the landmark role, so avoid repeating “navigation” in its name. For an identical set of links repeated on a page, use the same label; different sets need different names. Use real links with meaningful text and destinations, and mark at most one current page within a set using `aria-current="page"` when applicable. Retain visible keyboard focus, sufficient contrast, source order, wrapping and target sizes in the consuming theme. Do not assign `menu` or `menubar` roles to ordinary site navigation.

At narrow widths and enlarged text, the optional stylesheet wraps items instead of hiding them. Test long translations, right-to-left layout, zoom, touch targets, keyboard access and screen readers. A navigation landmark does not independently guarantee accessibility.

## React component API

Import `Navigation` and `NavigationProps` from `agentic-design/navigation`. The forwarded ref targets `HTMLElement` (the native `<nav>`).

| Prop | Type and default | Contract |
| --- | --- | --- |
| `label` | `string`; required | Nonempty, localized landmark name; an empty or whitespace-only value throws `TypeError`. |
| `children` | `ReactNode`; optional | Caller-supplied links and grouping, ordinarily a `ul` containing `li` elements. |
| `className`, `id`, `lang`, `dir`, native events, other native attributes | Native nav attributes | Forwarded. `ad-navigation` is always added to `className`. |
| `role`, `aria-label`, `aria-labelledby`, `dangerouslySetInnerHTML` | Not accepted | The component supplies a native landmark and its name through `label`. |
| `ref` | `Ref<HTMLElement>` | Forwarded to the native element. |

The component does not choose routes, infer the current page, manage focus, intercept navigation, implement a menu or add swipe handlers. Use each router's accessible link component where appropriate, with valid link destinations and server behavior.

## Theme and responsive behavior

Import `agentic-design/navigation.css` for the optional layout. A direct `ul` child is a wrapping flex row with `gap: var(--ad-space-16, 1rem)`, no list marker, margin or padding. The spacing custom property is a theme token; provide it from the shared foundation or use the fallback. Other elements and links keep their browser or consuming theme styles. No JavaScript or breakpoint is required. Without the stylesheet, the list retains native browser styling.

## HTML example

```html
<nav class="ad-navigation" aria-label="Main">
  <ul>
    <li><a href="/" aria-current="page">Home</a></li>
    <li><a href="/about/">About</a></li>
  </ul>
</nav>
```

Include the optional navigation stylesheet for the wrapping layout.

## React example

```tsx
import { Navigation } from 'agentic-design/navigation';
import 'agentic-design/navigation.css';

export function MainNavigation() {
  return (
    <Navigation label="Main">
      <ul>
        <li><a href="/" aria-current="page">Home</a></li>
        <li><a href="/about/">About</a></li>
      </ul>
    </Navigation>
  );
}
```

Server-render or statically render the component for links to be available without JavaScript.

## Platform adaptation

On desktop and mobile web, use browser links and native scrolling; do not capture swipes or interfere with browser back gestures. On iOS and Android, translate intent into platform-native navigation and accessibility controls. Swipe may be a platform shortcut, but provide visible, accessible activation and back controls rather than making an essential action gesture-only. Respect OS back gestures, safe areas, screen reader gestures, text scaling and touch targets. React Native adapters must specify their React Native and OS support range, routing integration, token mapping and tested devices before support can be claimed. Follow [platform adaptation](../../foundation/platform-adaptation.md), [Apple accessibility guidance](https://developer.apple.com/design/human-interface-guidelines/accessibility), and [Android gesture navigation guidance](https://developer.android.com/develop/ui/views/touch-and-input/gestures/gesturenav).

## Verification

Check landmark names, current page, real link destinations, focus visibility and keyboard order. Test touch, screen readers, text scaling, wrapping, zoom, writing direction and the actual target devices and routing setup. Automated checks do not establish conformance.
