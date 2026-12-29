# Section

**Status:** Initial web implementation: `Section` from `agentic-design/content`, with optional `agentic-design/section.css`. Native HTML works without a framework. Vue and native mobile implementations are not available. Accessibility conformance depends on the complete interface and has not been established by the component alone.

## Anatomy

A native `details` contains a `summary` and a content region. The browser supplies the disclosure behavior, so people can reveal content with familiar controls.

## At a glance

| Question | Decision |
| --- | --- |
| Purpose | Let people reveal or hide a related block of content. |
| Web anatomy | `<details>`, a first-child `<summary>`, and a content `<div>`. |
| Title | Optional string. The summary defaults to “Details” when omitted, empty, or whitespace-only. Supply a specific, localized title whenever possible, particularly when multiple sections appear together. |
| Initial state | Closed unless the native `open` attribute is present. The browser manages user interaction. |
| Use instead | Use a semantic `<section>` and heading for content that should always be visible. Section is a disclosure, not a document landmark or modal. |

## Behavior and accessibility

Native `<summary>` supplies the disclosure control, name, expanded state, pointer and keyboard behavior. Use Tab to focus it and Enter or Space to toggle it; do not add a custom role, `aria-expanded`, or keyboard handler. Closed content is unavailable to users until opened. Do not put interactive controls inside the summary. Preserve meaningful content order and provide an actual heading inside the content when its document structure needs one; the summary is not a substitute for a heading.

An optional `name` groups native disclosures into a mutually exclusive group in browsers that support it. Avoid depending on grouped behavior without testing supported browsers. Native `toggle` events can be coalesced by the browser; observe the resulting `open` state instead of assuming one event per change. The browser owns the current state by default; `open` sets initial markup and can also be updated deliberately by a React owner. Avoid mixing a separate React state model with native toggling without synchronizing it.

The optional CSS preserves the browser's disclosure marker, adds a minimum 44px-high summary target, and uses an outline for keyboard focus including forced colors. Check target width and spacing, focus visibility, contrast, zoom and text wrapping in the consuming interface. The stylesheet is not required for disclosure semantics. Consumers must provide meaningful localized titles and can translate the default by supplying `title`.

## React component API

Build the repository and import `Section` and `SectionProps` from `agentic-design/content`. Import `agentic-design/section.css` for the supplied styling. The ref targets `HTMLDetailsElement`.

| Prop | Type | Contract |
| --- | --- | --- |
| `title` | `string`, optional | Summary text; omitted or blank uses “Details”. This prop names the summary and does not set the native `title` tooltip attribute. |
| `children` | `ReactNode`, required | Content inside the disclosure's `<div class="ad-section__content">`. |
| `open` | `boolean`, optional; default `false` | Native open state; opening and closing does not require JavaScript. |
| `name`, `id`, `className`, `onToggle`, `aria-*`, other native details attributes | Native React details attributes, optional | Forwarded to `<details>`; `className` is combined with `ad-section`. |
| `dangerouslySetInnerHTML` | Not accepted | The component owns the summary and content container. |

The component adds no React state, listeners or animation. A ref points to the native `<details>` element. `title` cannot also be used as the HTML tooltip; use visible contextual text instead. Supply a useful title for each disclosure rather than relying on repeated generic labels.

## Theme and responsive behavior

The optional stylesheet uses `--ad-space-12` and `--ad-space-16`, falling back to 12px and 16px, for summary and content padding. It uses `--ad-outline-focus`, falling back to `2px solid #005fcc`, with a system `Highlight` outline in forced colors. The summary's minimum block size is 44px; text wraps naturally and no fixed height or viewport breakpoint is required. Verify authored tokens against adjacent colors and text sizes. No color, border, surface, animation or icon tokens are required.

## Native HTML example

```html
<details class="ad-section">
  <summary>Shipping information</summary>
  <div class="ad-section__content">
    <p>Orders ship within two business days.</p>
  </div>
</details>
```

Include the optional stylesheet, or provide equivalent spacing and a visible focus indicator. Native disclosure works without JavaScript.

## React example

```tsx
import { Section } from 'agentic-design/content';
import 'agentic-design/section.css';

export function ShippingInformation() {
  return (
    <Section title="Shipping information">
      <p>Orders ship within two business days.</p>
    </Section>
  );
}
```

For a no-JavaScript page, render React output to HTML on the server or at build time. Hydration is not needed to toggle the native disclosure.

## Verification and references

Check visible and accessible names, keyboard and pointer toggling, focus, closed-content availability, `open`, narrow and enlarged layouts, forced colors and native behavior without JavaScript. Grouping by `name` and screen-reader behavior must be evaluated in supported browsers and assistive technologies. See [MDN details](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/details) and the [interaction states foundation](../../foundation/interaction-states.md).
