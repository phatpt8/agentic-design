# Media editor

**Status:** Draft design and validation contract for an interactive media-editing flow, not a shipped editor, renderer, encoder or generator. Choose only the capabilities the task needs. The consumer owns implementation, privacy, browser support and verification.

## When to use it

Use this pattern when people import or select media, adjust it while inspecting a preview, and produce an output. It applies to image crops, visual effects and animation editors. A simple file upload or a static image does not need the entire pattern.

Before implementation, clarify the source and ownership of assets, supported formats and dimensions, crop and orientation rules, preview/output fidelity, still or animated export, animation duration and frame rate if relevant, supported browsers/devices, privacy and resource limits. Ask about consequential unknowns; do not infer them from an example. Record the runtime/renderer, dependencies and versions when relevant, including fallbacks for unavailable capabilities.

For a small static preview and download starting point, see [the standalone HTML example](../../examples/media-evaluation/preview.html). It does not implement editing, fullscreen or encoding. For scenes with independently selectable objects, use the [scene editor](scene-editor.md).

## Structure and states

Use a labeled source selector and an optional drop target backed by an operable file input. Place editing controls next to a named preview, followed by clearly named export actions and a status/error region. Keep DOM and focus order meaningful at every viewport. Do not make a canvas the only way to understand or operate the editor; explain visual output and provide accessible controls for adjustments.

| State | Expected behavior to specify for the task |
| --- | --- |
| Empty or sample | Explain what can be selected and how to start; make sample provenance clear. |
| Loading or decoding | Announce relevant progress without repeated disruptive announcements; keep recoverable controls usable where safe. |
| Ready and editing | Keep a single authoritative edit state; identify which changes affect preview and output. Preserve edits when feasible. |
| Invalid or unsupported file | Explain the problem and how to choose another file; preserve recoverable state and do not claim a file was processed. |
| Exporting | Show progress when it can be measured, prevent unintended duplicate work, and provide cancellation only if it really stops work safely. |
| Success | Identify the result and how to obtain it; preserve the edits unless the user chooses otherwise. |
| Failure or interrupted capability | Describe the affected action and a recovery path. Handle renderer/context loss, denied fullscreen, storage limits and failed encoding where applicable. |

## Interaction and accessibility

Provide a keyboard-operable control for each drag, swipe or other path-based crop operation; ensure the same range and precision are available without dragging. Label controls, values and units, expose state through native semantics, preserve visible focus, and make errors actionable. Fullscreen needs a visible, keyboard-operable exit and a usable non-fullscreen fallback; do not rely on hover or a gesture alone. Restore focus appropriately when the interaction ends.

Respect reduced-motion preferences for preview and controls. Ask before changing the semantics of an explicitly requested animated export; explain any difference between preview and export. Avoid unexpected autoplay and provide pause or an equivalent still view where appropriate. Announce state changes without repeatedly interrupting screen-reader users. Do not assume canvas pixels are accessible text or that a successful automated scan proves assistive-technology usability.

## Media validation checklist

Define expected output and tolerances before testing. Record actual fixtures, browser/OS/renderer versions, settings and results; retain artifacts only with appropriate permission. At minimum, adapt these checks to the supported features:

- **Input:** landscape, portrait, square, transparency and orientation metadata where supported; malformed, unsupported and large files; decode failures and memory limits.
- **Crop and interaction:** center and edges, extreme zoom, resizing, pointer/touch and keyboard alternatives; compare the visible crop with the saved output and confirm no unintended inversion or clipping.
- **Preview versus output:** compare representative frames at known settings and dimensions. Check brightness, color space and transfer, alpha, orientation, scaling, effects and any intentional difference between live and exported rendering. Specify comparison tolerances instead of assuming byte-identical output across renderers.
- **Still and animation:** inspect decoded files independently for format, pixel dimensions, orientation, colors, alpha, frame count, duration, frame timing and loop behavior as applicable. Check palette stability or quantization artifacts where relevant. A completed download is not proof of a correct file.
- **Runtime:** check actual latency, responsiveness, memory and output size on representative supported devices and large inputs; verify progress, failures, cleanup and cancellation if provided. Set task-specific budgets rather than claiming universal performance.
- **Environment:** test agreed browser and operating-system combinations, relevant graphics fallbacks, fullscreen permission/failure and focus recovery, reduced motion, narrow widths, zoom, keyboard and assistive technologies. Document untested cases and no-JavaScript limitations.

Use the [synthetic media evaluation fixtures](../agents/media-evaluation.md) as a starting point for crop, PNG color and GIF metadata checks; validate the real consumer pipeline separately.

A build, screenshot or one successful browser run does not prove cross-browser correctness or accessibility. If a check cannot be performed, record it as pending with a concrete next step. See [visual validation](../agents/visual-validation.md) and the [accessibility standard](../accessibility/README.md).
