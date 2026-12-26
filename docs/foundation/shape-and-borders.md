# Shape and borders

**Status:** Accepted shape/border policy. Semantic roles below are specified defaults, not new runtime token exports; target mappings and complete focus recipes require implementation/evaluation.

## Purpose

Shape and borders communicate structure, grouping, and interaction. A consistent set of shapes helps people recognize controls and surfaces across an interface while leaving room for a product's visual identity.

## Shape

Use the 4/8/12 CSS-pixel web reference scale: `radius.control=4px`, `radius.surface=8px`, and `radius.overlay=12px`. Component-specific tokens may override a role when its contract requires a different shape. Preserve the existing flat 12px base-radius value for legacy consumers; semantic roles are not a silent migration of that value. See the [default theme](default-theme.md).

- Use a consistent shape for controls with the same role and size.
- Choose radii that remain proportionate as components resize or text grows; do not assume one value fits every platform or size.
- Keep adjacent and nested surfaces visually coherent, including when borders or padding change.
- Preserve the visible boundary and touch or pointer target of a control. A rounded visual shape does not define the size of its interactive area.
- Use platform-native shapes when required for familiar behavior or accessibility. Document any target-specific mapping.

## Borders and dividers

A border can mark a control boundary, distinguish a surface, or communicate a state. A divider groups content. Define their intent separately from their current appearance.

| Role | Intended use | Semantic contract |
| --- | --- | --- |
| Boundary | Delineate a control or surface | `border.control`, `border.surface` |
| Divider | Separate related content or regions | `border.divider` |
| State | Reinforce an error, selection, or other state | `border.critical`, `border.selected` |
| Focus | Indicate keyboard focus | `border.focus` plus focus indicator geometry |

These are authoring roles, not implemented token exports. The ordinary web boundary/divider width is 1 CSS px solid; a strong/state boundary may use 2px when contrast and geometry require it. Meaningful control boundaries use the [baseline control-border color](color.md#baseline-10-palette). State colors require their own validated semantic pair; decorative dividers must not be used as the sole meaningful boundary.

Use a 2px solid focus outline with a 2px offset as the initial web geometry, paired with the mode's focus color. Keep it visible alongside errors/selection and inspect all adjacent surfaces, clipping, and actual component dimensions. In forced colors, retain an outline using an appropriate system color such as `Highlight` and allow normal user-agent adjustments. Native targets use the qualified platform focus/shape conventions, rather than copying CSS geometry.

## Accessibility and adaptation

- Meet applicable non-text contrast requirements for visual boundaries and focus indicators; evaluate the actual adjacent colors and states. Decorative dividers do not automatically carry the same requirement.
- Do not use border color alone to convey an error or selection. Include a text label, icon, shape, or programmatic state as appropriate.
- Keep focus visible when a component has an error, is selected, or sits on different backgrounds. Check clipping and forced-colors modes.
- Test light and dark themes, zoom, enlarged text, responsive layouts, and platform-specific rendering. Do not rely on shadow alone to define a necessary boundary.

See [color](color.md), [interaction states](interaction-states.md), and the [accessibility standard](../accessibility/README.md).

## Implementation and evaluation gates

Implement the adopted roles and target-specific mappings, then test actual components across modes, zoom, forced colors, and input methods. Validate outline area/contrast, clipping, and neighboring boundaries before advertising an evaluated focus recipe. The policy supplies defaults; passing isolated color calculations cannot establish those geometry or behavior checks.
