# Theming and modes

**Status:** Accepted foundation policy. Mode selection, precedence, and persistence are specified below; automatic switching and mode persistence are not yet implemented in Studio or the providers. Existing editor persistence remains as described in the [project overview](../../README.md#foundation-studio).

## Purpose

A theme defines a coordinated set of design decisions for a product or brand. A mode is a context-specific variation of those decisions, such as a light or dark appearance. Semantic roles should retain their meaning when a theme, mode, or platform changes.

## Token resolution

The accepted token layers are reference values, semantic roles, and component roles. A theme or mode resolves a semantic role to different reference values while keeping the role name stable. Component tokens inherit those semantic decisions unless a documented component requirement calls for an override.

For example, `color.surface.canvas` can resolve to a light surface in one mode and a dark surface in another. This is an illustrative role, not an implemented token. Resolve aliases consistently and report missing or circular references rather than silently generating incomplete output. See [token architecture](tokens.md).

## Selection and override policy

The resolved palettes are `light` and `dark`, using the [baseline color pairs](color.md#baseline-10-palette). The application preference is `light`, `dark`, or `system`; `system` selects a palette and is not a third set of token values.

Resolve the current explicit preference first, then the application's saved preference, then `system`. Resolve `system` from the target's appearance signal, with light as the fallback when no signal is available. An explicit current `system` selection ignores an older saved `light`/`dark` selection. Subscribe to system changes only while the preference is `system`.

Persist the preference, not the currently resolved system palette. Use application-scoped browser storage or native preference storage through the host's established policy; do not introduce account synchronization by default. Storage failure leaves the choice effective for the current session. Subtrees inherit the resolved theme; a deliberate preview or inverse surface can declare a documented scoped override. Brand, density, contrast, reduced motion, and reduced transparency remain separate dimensions.

For token values, start with the baseline for the resolved mode, apply the selected brand/product overrides, then explicit scoped/component overrides. Resolve aliases against the final selected context; explicit overrides still have to satisfy the component's constraints. Reject missing required roles or incompatible values rather than borrowing an unrelated mode silently.

The initial server-rendered output and client initialization must agree. Use an available validated server preference, or a CSS/system-preference fallback, and apply the client preference without changing semantic content or causing hydration mismatches. Keep initialization compatible with the host's CSP. On web, set the appropriate `color-scheme` for native controls as well as application colors; `color-scheme` alone does not theme the rest of the interface. [MDN color-scheme](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/color-scheme).

## Appearance and user preferences

- Design light and dark modes deliberately. Validate surfaces, text, controls, focus, status, elevation, and overlays in each mode; do not assume that inverting colors produces a usable dark mode.
- Respect operating-system and browser preferences where the target supports them, including contrast, reduced motion, and reduced transparency. Treat these preferences as separate concerns from light and dark appearance.
- Apply the precedence and persistence policy above unless the consumer already has an explicit reviewed policy. Record that adaptation and test its first-render and preference-change behavior.
- Provide fallbacks for unsupported effects and forced-colors environments. Do not rely on gradients, shadows, or blur as the sole means of communicating essential information.
- Validate actual foreground/background pairs and meaningful control boundaries in context. A token's existence does not guarantee contrast or conformance.

## Brand and platform adaptation

A shared theme should communicate intent across products and targets while allowing reviewed brand and platform mappings. Keep platform units, system colors, materials, and native accessibility behavior in the target adapter. Document overrides and their purpose so consumers and generators can understand which decisions apply.

A future model and Studio should make the active theme, mode, token provenance, and overrides inspectable. Agents should preserve explicit user choices, surface unsupported mappings, and identify missing mode values before generating code. They should not silently invent a platform fallback.

## Evaluation and implementation gates

Test each supported mode with representative components, states, backgrounds, user preferences, nested scopes, storage failure, and system changes. Validate contrast, forced colors, initial rendering/hydration, and preservation of user input. The [DTCG interchange policy](tokens.md#accepted-interchange-and-generation-contract) defines token contexts; each adapter must qualify its platform mapping before advertising support. These are implementation gates for the accepted policy, not unresolved product defaults.

See [color](color.md), [interaction states](interaction-states.md), and [accessibility requirements](../accessibility/requirements.md).
