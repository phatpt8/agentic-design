# Theming and modes

**Status:** Draft guidance. The project provides an [initial default theme](default-theme.md); theme switching, named modes, and a theme persistence contract are not implemented.

## Purpose

A theme defines a coordinated set of design decisions for a product or brand. A mode is a context-specific variation of those decisions, such as a light or dark appearance. Semantic roles should retain their meaning when a theme, mode, or platform changes.

## Token resolution

The proposed token layers are reference values, semantic roles, and component roles. A theme or mode can resolve a semantic role to different reference values while keeping the role name stable. Component tokens should inherit those semantic decisions unless a documented component requirement calls for an override.

For example, `color.surface.canvas` can resolve to a light surface in one mode and a dark surface in another. This is an illustrative role, not an implemented token. Resolve aliases consistently and report missing or circular references rather than silently generating incomplete output. See [token architecture](tokens.md).

## Appearance and user preferences

- Design light and dark modes deliberately. Validate surfaces, text, controls, focus, status, elevation, and overlays in each mode; do not assume that inverting colors produces a usable dark mode.
- Respect operating-system and browser preferences where the target supports them, including contrast, reduced motion, and reduced transparency. Treat these preferences as separate concerns from light and dark appearance.
- If a product offers an explicit appearance choice, document how it relates to the system preference, its initial behavior, and whether it persists. Do not assume a particular precedence or persistence policy until the product decides it.
- Provide fallbacks for unsupported effects and forced-colors environments. Do not rely on gradients, shadows, or blur as the sole means of communicating essential information.
- Validate actual foreground/background pairs and meaningful control boundaries in context. A token's existence does not guarantee contrast or conformance.

## Brand and platform adaptation

A shared theme should communicate intent across products and targets while allowing reviewed brand and platform mappings. Keep platform units, system colors, materials, and native accessibility behavior in the target adapter. Document overrides and their purpose so consumers and generators can understand which decisions apply.

A future model and Studio should make the active theme, mode, token provenance, and overrides inspectable. Agents should preserve explicit user choices, surface unsupported mappings, and identify missing mode values before generating code. They should not silently invent a platform fallback.

## Evaluation and open decisions

Test supported themes and modes with representative components and their states, backgrounds, user preferences, and platform settings. Record unresolved combinations and consumer responsibilities. Theme format, mode names, inheritance and override precedence, system-preference behavior, persistence, and native mappings remain open.

See [color](color.md), [interaction states](interaction-states.md), and [accessibility requirements](../accessibility/requirements.md).
