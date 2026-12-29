# Scene editor

**Status:** Draft composition contract, not a shipped editor, renderer, or universal component API. Use it when people arrange objects in a spatial scene. Start with the smallest relevant capabilities; do not assume undo, layers, animation, or canvas support already exist.

## Define the task

Confirm audience, target devices, scene bounds and units, object types, selection model, ordering, persistence, output, privacy, and recovery requirements. Identify which operations must work offline or without JavaScript, and which behaviors require native platform adaptation. Ask about consequential unknowns; do not infer them from an illustration. The [media editor](media-editor.md) covers preview and output, while [asset catalog](asset-catalog.md) covers source metadata.

## Shared scene contract

| Concern | Contract to decide and validate |
| --- | --- |
| Identity and state | Keep stable object IDs separate from asset IDs; store position, ordering, selection, and editable properties in one authoritative scene model. Rendering and alternative controls reflect the same state. |
| Selection | Provide a named list or equivalent nonvisual representation of objects and their selection. Define empty, single or multiple selection, overlapping targets, deselection, and the response to deleted or unavailable items. Do not rely on canvas hit testing alone. |
| Move and drag | Provide controls operable without dragging or fine pointer movement, with equivalent reachable positions and precision. State coordinate direction, units, step sizes, boundaries and snapping; report when a boundary prevents movement. Support touch and pointer cancellation without losing a valid committed state. |
| Layers | If ordering is editable, provide named controls for changing it and expose the current order; define stacking and hit-testing consistently. If ordering is automatic or unavailable, explain it rather than implying layers can be edited. |
| Removal and recovery | Identify the target before removal, specify whether confirmation or undo is appropriate, and set focus to a meaningful surviving control. Expose an actual undo only when the operation can be reversed. Preserve unsaved work on recoverable failure. |
| Feedback | Announce meaningful selection, movement, removal, bounds, errors and undo without flooding a live region. Expose selected state programmatically and visibly with a non-color cue. |
| Empty and unavailable states | Explain how to start, what is disabled and why, and how to recover from an empty scene, missing asset, renderer loss, or failed save/export. |

A canvas can be a visual preview, but its pixels do not expose object structure to assistive technology. Keep a synchronized list/summary with useful object names, positions and order where relevant. Do not simulate a keyboard grid or listbox without implementing its complete interaction contract. Native buttons, lists, labels, selects, and ordinary form controls are a suitable starting point. Preserve focus and reading order across responsive changes.

## Composable candidates

The following are **proposed pattern parts**, not available Agentic Design components. Compose existing native controls and published components; extract a reusable implementation only after independent consumer evidence establishes common state, semantics, platform support, and ownership.

- **Selectable thumbnail:** a labeled control with text and a visible, programmatic selected state; do not put another interactive element inside it. Distinguish choosing an existing item from an add action.
- **Categorized asset picker:** clear group names, operable native category and item controls, and empty or unavailable states. Search and virtualization require their own contracts.
- **Preview with accessible controls:** a visual preview plus synchronized nonvisual scene summary, selection and movement controls, and an alternative to drag; keep exported content separate from editing overlays.
- **Object inspector:** identify the selected object, group labeled properties, report units and bounds, and preserve focus as controls change. Avoid announcing every pointer-move event.
- **Export status:** states and error recovery from the [media editor](media-editor.md); never show cancellation or progress unless supported.

## Verify an actual implementation

Test selecting overlapping objects, repeated IDs and same-name assets, selection from a list, pointer/touch cancellation, keyboard and button movement to every edge, zoom and coordinate mapping, layer operations if offered, deletion focus recovery, undo if offered, and a nonvisual scene summary that tracks changes. Test narrow layouts, enlarged text, screen readers and reduced motion on the agreed targets. Compare preview and independently decoded output using the [media evaluation fixtures](../agents/media-evaluation.md). Mark unsupported and untested behavior explicitly; no conformance follows from this contract alone.
