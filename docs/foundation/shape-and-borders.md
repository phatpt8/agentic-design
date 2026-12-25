# Shape and borders

**Status:** Draft guidance. Token names are proposals; values and platform mappings are not yet standardized.

## Purpose

Shape and borders communicate structure, grouping, and interaction. A consistent set of shapes helps people recognize controls and surfaces across an interface while leaving room for a product's visual identity.

## Shape

Define a restrained reference scale for corner radii, then assign semantic roles such as `radius.control`, `radius.surface`, and `radius.overlay`. Component-specific tokens can override a semantic role when the component contract requires a different shape. The initial web radius reference scale is 4, 8, and 12 CSS px; see the [default theme](default-theme.md). Semantic mappings remain open.

- Use a consistent shape for controls with the same role and size.
- Choose radii that remain proportionate as components resize or text grows; do not assume one value fits every platform or size.
- Keep adjacent and nested surfaces visually coherent, including when borders or padding change.
- Preserve the visible boundary and touch or pointer target of a control. A rounded visual shape does not define the size of its interactive area.
- Use platform-native shapes when required for familiar behavior or accessibility. Document any target-specific mapping.

## Borders and dividers

A border can mark a control boundary, distinguish a surface, or communicate a state. A divider groups content. Define their intent separately from their current appearance.

| Role | Intended use | Candidate semantic tokens |
| --- | --- | --- |
| Boundary | Delineate a control or surface | `border.control`, `border.surface` |
| Divider | Separate related content or regions | `border.divider` |
| State | Reinforce an error, selection, or other state | `border.critical`, `border.selected` |
| Focus | Indicate keyboard focus | `border.focus` plus focus indicator geometry |

These names are illustrative and are not implemented tokens. A complete border definition should specify color, width, style, and where it appears. Focus indicators may be outlines, borders, or other treatments; describe their geometry separately so a component border does not accidentally obscure them.

## Accessibility and adaptation

- Meet applicable non-text contrast requirements for visual boundaries and focus indicators; evaluate the actual adjacent colors and states. Decorative dividers do not automatically carry the same requirement.
- Do not use border color alone to convey an error or selection. Include a text label, icon, shape, or programmatic state as appropriate.
- Keep focus visible when a component has an error, is selected, or sits on different backgrounds. Check clipping and forced-colors modes.
- Test light and dark themes, zoom, enlarged text, responsive layouts, and platform-specific rendering. Do not rely on shadow alone to define a necessary boundary.

See [color](color.md), [interaction states](interaction-states.md), and the [accessibility standard](../accessibility/README.md).

## Open decisions

Semantic shape roles, border scales, target-specific units, high-contrast mappings, and validation of the initial focus recipe remain open.
