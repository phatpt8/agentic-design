# Token architecture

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

Each token should include:

- `name`, `type`, `value` or alias, `description`
- `modes` or platform scope
- `deprecated` / replacement information when applicable
- contrast or usage constraints for color tokens
- unit and conversion rule for numeric values
- provenance and owner

Prefer an interoperable token exchange format when tooling supports it. The Design Tokens Community Group format is a useful candidate, but it is a Community Group report rather than a W3C Recommendation; validate tool support before committing to it.

## Themes and platform outputs

Keep semantic names stable across light/dark themes and platform adapters. Resolve each semantic token to a mode-specific reference value. Generate platform artifacts from one reviewed source, and test that aliases resolve and that generated outputs remain equivalent in intent.

For agent use, publish a searchable token index, descriptions, allowed/forbidden usage, and rendered examples. Agents should be able to query a semantic token without loading every raw value.

## Initial implementation

Foundation Studio currently stores an editable set of base values locally and exports JSON or generated `--ad-*` CSS custom properties. The React and Vue providers apply the same variables to a subtree. Their shared normalization and CSS mapping live in `src/tokens.js`; consuming libraries must map those variables to their own component or semantic roles. This initial JSON contract is project-specific and is not a DTCG-format export. Versioning, themes, component tokens, native outputs, and a shared persistence service remain open work.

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
