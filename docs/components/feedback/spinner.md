# Spinner

**Status:** Native HTML/CSS and an initial React web wrapper are available. Native-mobile and Vue implementations are not available. The indicator does not own the underlying request or establish accessibility conformance.

## Anatomy

A visible label accompanies a decorative indicator. The words explain the loading state even when motion is reduced or unavailable.

## Purpose and semantics

Spinner shows that an operation is in progress. It always includes visible text supplied by the caller, such as “Loading team”, so motion and color are not the only cues. The SVG ring is decorative and hidden from assistive technology. Spinner does not add a live role or move focus. For a meaningful dynamic announcement, mount a suitable live region before updating its contents; see [Alert](alert.md). Test announcement timing with the intended browser and assistive technology.

Remove the spinner when the operation settles and provide appropriate success, failure, and recovery information in the surrounding flow. For measurable progress use [Progress](progress.md) instead; this component does not represent a percentage. Do not mount multiple competing announcements for the same operation.

## Component API

Import `Spinner` and `SpinnerProps` from `agentic-design/feedback` after `npm run build`. `SpinnerProps` extends native React `span` attributes except `children`, `dangerouslySetInnerHTML`, `aria-hidden`, `aria-label`, and `aria-labelledby`; the component owns its indicator and visible label. Native attributes and the span ref are forwarded.

| Prop | Type and default | Contract |
| --- | --- | --- |
| `label` | `string`; required, nonempty | Visible loading text. An empty or whitespace-only value throws a `TypeError`. |
| `className`, `style`, `id`, events | Native React span attributes; optional | Forwarded; the `ad-spinner` class is retained alongside `className`. |
| `role`, `aria-live`, `aria-atomic` | Native React span attributes; optional | Forwarded, but live-region ownership and timing remain with the consumer. Prefer a pre-existing, appropriately scoped status region. |
| `ref` | `Ref<HTMLSpanElement>`; optional | Ref to the outer span. |

No size variants, request management, determinate progress, or status role are included. The optional stylesheet uses `--ad-space-8` with an `8px` fallback for the gap and `currentColor` for the indicator. `--ad-spinner-duration` is an optional local CSS override, defaulting to `1s`; it is not a Studio-exported token. The stylesheet disables rotation when `prefers-reduced-motion: reduce` is active. Without the stylesheet, the static SVG and text remain visible. Check contrast and forced colors in the consuming interface.

## Examples

### HTML

Load `src/feedback/spinner.css` from the built project, adjusting the path for the host page:

```html
<span class="ad-spinner">
  <svg class="ad-spinner__indicator" width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
    <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="3" stroke-dasharray="42 15"></circle>
  </svg>
  <span>Loading team</span>
</span>
```

### React

```tsx
import { Spinner } from 'agentic-design/feedback';
import 'agentic-design/feedback.css';

export function LoadingTeam() {
  return <Spinner label="Loading team" />;
}
```

The stylesheet import requires a host build that handles CSS imports. Native HTML and CSS require no JavaScript; see the [shared web rendering guidance](../../foundation/semantic-html.md#shared-web-rendering) and [standalone example](../../../examples/avatar-spinner.html).
