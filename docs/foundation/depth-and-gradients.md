# Elevation and gradients

## Elevation

Elevation communicates layer order, overlap, and interaction. Define a small semantic scale rather than many arbitrary shadow recipes:

- `level.0`: inline content, no elevation cue
- `level.1`: subtly separated surface
- `level.2`: floating control or menu
- `level.3`: modal or prominent overlay

Map each level to platform-appropriate cues: shadow, surface tone, outline, scrim, or native material. Define separate light and dark recipes. Keep z-order semantics separate from the shadow value; a shadow is only one possible rendering of depth.

Use elevation only when it clarifies hierarchy. Test shadows on varied backgrounds, at high contrast, and in reduced-transparency settings. Avoid relying on shadow alone to define component boundaries.

## Gradients

Gradients are expressive fills, not semantic color roles. Store named gradient recipes with purpose, stops, direction, mode behavior, and fallback. Keep `gradient.brand`, `gradient.surface.highlight`, and `gradient.data.*` separate by intent.

- Do not use a gradient behind essential text unless contrast is checked across the entire text area.
- Provide a solid-color fallback for unsupported, high-contrast, or reduced-effects contexts.
- Do not encode status solely through gradient color.
- Prefer a small curated set over ad hoc gradients.

## Reference patterns

Material uses a limited elevation scale and allows tonal or scrim cues as well as shadows. Ant Design documents a small set of layered shadow recipes. This foundation adopts the semantic layer model and leaves exact shadow values to themes and platform adapters.
