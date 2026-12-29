# Skeleton

**Status:** Native HTML/CSS and an initial React web wrapper are available. Vue and native-mobile implementations are not available. A placeholder alone does not establish a loading experience or accessibility conformance.

## Anatomy

An inert, decorative placeholder suggests the shape of pending content. A separate loading message communicates what is happening without making the placeholder interactive.

## Purpose and semantics

Skeleton is an inert, visual placeholder for content that is temporarily unavailable. The React wrapper renders an empty `span` hidden from the accessibility tree. It has no interaction, announcement, or automatic loading state. Provide visible loading text separately, and use an existing, appropriately scoped live region only when the update needs announcement. Replace the placeholder when content is ready; provide failure and recovery information if loading fails. Do not place focusable elements inside a hidden placeholder.

The supplied CSS is static: it adds no shimmer or animation. When CSS is unavailable the visual placeholder may disappear, so the surrounding text must still convey loading. A skeleton must not replace real content in a JavaScript-free or failed-loading flow without a usable alternative.

## Component API

Import `Skeleton` and `SkeletonProps` from `agentic-design/feedback` after `npm run build`. The wrapper forwards noninteractive native span attributes, adds `class="ad-skeleton"`, and sets `aria-hidden="true"`.

| Prop | Type and default | Contract |
| --- | --- | --- |
| `className`, `style`, `id`, `data-*` | Native React span attributes; optional | Forwarded. Use CSS or a class for layout dimensions; the shared class is retained. |
| `ref` | `Ref<HTMLSpanElement>`; optional | Ref to the empty native span. |
| `children`, `dangerouslySetInnerHTML`, `tabIndex`, `contentEditable`, `autoFocus`, `accessKey`, `draggable`, event handlers, `role`, `aria-label`, `aria-labelledby`, `aria-hidden` | Not accepted in the TypeScript API | The placeholder is decorative and must not be made interactive or named; the wrapper also removes these attributes at runtime. |

The optional `agentic-design/feedback.css` stylesheet uses the foundation's `--ad-radius-4` and `--ad-color-text-muted`, with `4px` and `#6b7280` fallbacks. It applies a default width of `100%`, height of `1em`, and opacity of `0.2`. These visual defaults are not semantic status, and contrast or visibility must be checked in context, including forced colors. No animation, shape variants, content, status role, or data fetching is provided.

## Examples

### HTML

Load `src/feedback/spinner.css` from the project and adjust the path for the host page:

```html
<p>Loading project details</p>
<div aria-busy="true"><span class="ad-skeleton" aria-hidden="true"></span></div>
```

### React

```tsx
import { Skeleton } from 'agentic-design/feedback';
import 'agentic-design/feedback.css';

export function LoadingProject() {
  return <><p>Loading project details</p><div aria-busy="true"><Skeleton /></div></>;
}
```

The stylesheet import requires a host build that handles CSS imports. See [shared web rendering](../../foundation/semantic-html.md#shared-web-rendering) and the [standalone example](../../../examples/progress-skeleton.html).
