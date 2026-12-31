# Canvas foundation

**Status:** Design contract only. No Canvas component, renderer, drawing library or export pipeline is supplied.

## Purpose

A canvas is an optional visual rendering surface for drawings, images, annotations or a time-based preview. Use semantic HTML for ordinary text and controls; use canvas only when its rendering capabilities serve the task. The author owns dimensions, coordinate system, scaling, state and content. Canvas pixels do not expose drawn objects as semantic HTML.

## Accessible interaction

Provide a meaningful, synchronized text representation outside the canvas for relevant content and objects. Every essential operation must have an equivalent keyboard and non-drag path; communicate selection, position, changes and recovery with appropriate native controls and restrained announcements. A canvas fallback subtree alone is not a reliable alternative when canvas is supported. Preserve visible focus, contrast, zoom, touch targets, text scaling and reduced-motion preferences. Do not make color, motion or a pointer gesture the only way to understand or operate the scene. The [scene editor](../design-patterns/scene-editor.md) gives a fuller interaction contract.

## Sizing, state and lifecycle

Separate logical coordinates from CSS pixels and backing-store pixels; account for device pixel ratio, resizing, zoom, aspect ratio and non-uniform transforms. Keep one authoritative model and synchronize visual output and accessible controls. Make object ordering, hit testing, input cancellation and bounds explicit. Avoid changing meaningful document order to match a visual-only arrangement. Preserve a static text or image alternative when scripting or rendering is unavailable, and describe which editing capabilities need JavaScript.

Set product-specific budgets for dimensions, animation, memory and latency. Stop animation when appropriate, clean up observers, workers, object URLs and graphics resources, and handle context loss and decoding errors. External media without appropriate origin permission can taint canvas and prevent readback; test actual sources and export. Verify keyboard and pointer parity, resizing and device pixel ratio, meaningful content, performance and real assistive technology. See [MDN canvas](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/canvas), [MDN cross-origin canvas](https://developer.mozilla.org/en-US/docs/Web/HTML/How_to/CORS_enabled_image), and [media foundation](media.md).
