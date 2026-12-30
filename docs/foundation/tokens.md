# Token architecture

**Status:** Accepted token policy. DTCG interchange/resolution and the generation pipeline below are specified but not implemented. Current flat JSON/provider behavior remains unchanged.

## Purpose

Tokens are named design decisions that connect design files, code, documentation, and agent workflows. A token must communicate its type, meaning, allowed modes, and source or derivation.

These are **design tokens**. AI **model tokens** measure model input/output usage; reducing that usage is covered in the [agent context guide](../agents/context-efficiency.md). Context summaries must preserve relevant token names, units, mode, source revision, and constraints instead of replacing their design meaning with approximate values.

## Layers

1. **Reference tokens** hold raw values: palette steps, spacing values, font families, durations, blur radii.
2. **Semantic tokens** assign intent: `color.text.primary`, `color.surface.canvas`, `space.control.inline`, `motion.feedback.quick`.
3. **Component tokens** configure a component contract: `button.primary.background`, `dialog.scrim`, `input.border.focus`.

Components should use component tokens where a component needs a specific contract; otherwise use semantic tokens. Avoid consuming reference tokens directly in product screens.

## Naming

Use stable dot-separated paths: `{category}.{role}.{variant}.{state}`. Keep names semantic and concise. Avoid naming a token for a current hex value, CSS property, theme name, or one product screen.

Examples:

```text
color.text.primary
color.surface.raised
color.action.primary.background.hover
space.layout.section
radius.control
shadow.overlay
motion.panel.enter.duration
```

## Token record

The conceptual record below describes information to maintain; it is not the literal DTCG serialization. Each token should include:

- `name`, `type`, `value` or alias, `description`
- `modes` or platform scope
- `deprecated` / replacement information when applicable
- contrast or usage constraints for color tokens
- unit and conversion rule for numeric values
- provenance and owner

## Accepted interchange and generation contract

Adopt **DTCG 2025.10 Format and Resolver** as the token interchange boundary. They are stable Community Group reports, not W3C Recommendations. This selects the contract, while tool compatibility and conformance remain delivery checks. The broader design-intent model remains language-independent and carries task behavior, component contracts, ownership, and evidence outside token documents. [Format](https://www.designtokens.org/tr/2025.10/format/), [Resolver](https://www.designtokens.org/tr/2025.10/resolver/).

Use standard `.tokens.json` documents, a resolver document for selected contexts, and a separate project manifest for revisions and artifact metadata. A token's nested path supplies its name; serialize types/values/descriptions as `$type`, `$value`, and `$description`, with `$deprecated` and namespaced `$extensions` where appropriate. Preserve unknown extensions. Do not wrap a Format document in custom `version`/`modes` fields and call it DTCG. Record the pinned interchange edition in the project manifest; the Resolver document follows its own required `version` field. `system` is an application preference selecting `light` or `dark`, not a third token mode.

The accepted generation sequence is:

1. Validate source documents and the requested target/context; surface applied defaults and incomplete required roles.
2. Compose the selected context and overrides, resolve references, and check resulting types, units, and target capabilities.
3. Generate to a fresh output location through the selected adapter; validate code, assets, semantics, and required states.
4. Emit diagnostics and a manifest identifying source revision/content, contract/interchange and adapter versions, selected mode/profile, outputs, checks, and known gaps.

Missing references, cycles, unsupported conversions, and lossy export block completion or require an explicit reviewed adaptation. Deterministic transformations must reproduce the same artifacts for the same inputs/toolchain. AI-assisted implementation retains provenance without promising identical model output. Each source may remain editable independently of its generated artifacts; consumer edits require an ownership/conflict policy before regeneration into existing files.

Version token-bundle contracts, the broader model schema, adapters, and package APIs independently with explicit compatibility ranges. A breaking role meaning, public name, type, or interpretation needs a major contract revision and migration; compatible additions use a minor revision and value corrections use a patch only after their visual/behavior impact is reviewed. Preserve historical manifests; do not silently relabel old outputs or evidence.

### Legacy compatibility

Keep the current flat foundation/theme JSON and CSS variable names as the legacy contract. A future importer must detect that format explicitly, preserve supported values, report defaults/unknown or unsupported fields, and offer a reviewable migration to the adopted token contract. Do not relabel an existing export as DTCG or silently discard data. Until that implementation ships, use today's documented exports and providers.

## Themes and platform outputs

Keep semantic names stable across light/dark themes and platform adapters. Resolve each semantic token to a mode-specific reference value. Generate platform artifacts from one reviewed source, and test that aliases resolve and that generated outputs remain equivalent in intent.

For agent use, publish a searchable token index, descriptions, allowed/forbidden usage, and rendered examples. Agents should be able to query a semantic token without loading every raw value.

## Initial implementation

Foundation Studio currently stores an editable set of base values locally and exports JSON or generated `--ad-*` CSS custom properties. The React and Vue providers apply the same variables to a subtree. Their shared normalization and CSS mapping live in `src/tokens.js`; consuming libraries must map those variables to their own component or semantic roles. This JSON contract is project-specific and is not a DTCG-format export. The accepted versioning/mode/interchange policies require implementation; semantic/component token resolution, native outputs, and shared persistence remain delivery backlog.

## Intended resolution and current input behavior

```mermaid
flowchart LR
    R["Reference values"] --> S["Semantic roles"]
    S --> C["Component roles"]
    C --> A["Selected target adapter"]
    A --> W["Default web profiles"]
    A --> N["Additional user-selected languages and platforms"]
```

This graph represents the intended token architecture. Today's flat JSON and CSS mapping do not implement this alias-resolution pipeline. A future resolver should reject missing references, incompatible types and units, and alias cycles with actionable diagnostics.

Do not infer a single validation policy across the prototype:

| Input surface | Current behavior | Consumer responsibility |
| --- | --- | --- |
| Foundation/provider token values | Missing or invalid supported values normalize to defaults in `src/tokens.js`. | Inspect normalized exports; fallback does not prove the requested design was preserved. |
| React layout utility props | Invalid token keys, breakpoints, or responsive objects missing `xs` throw. | Use the documented finite values and handle invalid external input before rendering. |
| Plain HTML layout attributes | Unmatched attributes have no generated styling. | Validate authored attributes and test rendered output. |
| Custom layout breakpoints | `createLayoutCss` rejects invalid breakpoint configurations. | Generate CSS and provider theme from the same reviewed configuration. |

A future shared-model validator should surface defaults and diagnostics explicitly rather than silently treating normalization as design approval.

## Reviewing consumer adoption

Use the [advisory token drift guide](../agents/token-drift.md) to locate candidate literal CSS colors and review them in context. A consumer may introduce semantic roles that reference the current `--ad-*` foundation variables, but the provider does not yet generate a complete semantic alias layer. Preserve intentional artwork palettes and fallbacks, and validate actual contrast and behavior before and after changes.


## Web control semantic aliases

The web foundation CSS output exports `--ad-color-control-background` (alias of `--ad-color-surface`), `--ad-color-control-foreground` and `--ad-color-control-border` (aliases of `--ad-color-text`), `--ad-control-focus-outline` (alias of `--ad-outline-focus`), and `--ad-control-hover-shadow` (alias of `--ad-shadow-hover`). Button and Select's optional `agentic-design/controls.css` consumes these along with the spacing and radius scales. Override the aliases at the same theme scope as the source tokens, or closer to the controls. JSON snapshots retain the existing foundation values; these aliases are derived in the CSS output and provider variables rather than separately configurable Studio fields.

Default enabled foreground and border share the foundation text color against the control surface; validate their actual contrast, the control boundary against adjacent surfaces, and focus visibility in each theme. Customization may fail contrast even when default values pass. Disabled uses native `disabled`, a dashed boundary and system colors in forced-colors mode; do not rely on color alone to communicate why an action is unavailable. These aliases do not claim a complete state or component token system.
