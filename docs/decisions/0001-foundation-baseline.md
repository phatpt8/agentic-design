# ADR-0001: Adopt foundation baseline 1.0

**Status:** Accepted

**Date:** 2026-12-26

**Scope:** Design/authoring policy. This is not a package release, feature shipment, or accessibility-conformance declaration.

## Context

The foundation index mixed settled principles, prototype implementation gaps, and unresolved defaults under one draft label. Agents could repeatedly reopen choices already represented in code, or mistake a design decision for implemented support. The system also needs stable defaults without binding shared intent to a language, framework, or platform.

## Decision

Adopt the [foundation baseline](../foundation/README.md) as the default policy for new work. Explicit reviewed consumer choices take precedence, subject to the component's requirements and evaluation. Foundation maintainers own changes to the baseline; target maintainers own mappings and supported-version evidence.

| Area | Adopted choice | Reason and tradeoff |
| --- | --- | --- |
| Palette | Preserve existing light values; add deliberately mapped dark reference pairs. | Retains compatibility and supplies a usable appearance specification. A few checked pairs do not cover every component state. |
| Appearance | `light` and `dark` palettes; `system` preference, explicit/saved/system precedence, light fallback. | Separates user preference from resolved values. First-render, persistence, and native mapping still need implementation. |
| Typography | Installed system UI/monospace fonts and semantic roles, with a scalable web reference scale. | Avoids mandatory font assets and preserves platform familiarity. Exact metrics differ by OS/script, requiring real-content tests. |
| Density/layout | Comfortable default, compact opt-in; existing spacing and breakpoints retained. | Supports both ordinary and dense tasks without treating smaller text or targets as a density feature. Native units remain adapter-specific. |
| Support | Capability- and evidence-qualified profiles, with explicit native OS/framework ranges per adapter. | A universal OS floor would bind unrelated future targets without evidence. Consumer constraints remain required inputs, not unresolved foundation policy. |
| Tokens/generation | DTCG 2025.10 Format/Resolver interchange; separate intent model and manifest; explicit legacy migration and provenance. | Reuses a stable token exchange contract while preserving language independence. Tool support must be verified; existing JSON remains legacy. |
| Icons | Lucide default for web glyphs; semantic native mappings and separate brand assets. | Supplies consistent names/artwork without requiring one asset format everywhere. Applicable ISC/Feather-derived MIT notices and custom asset rights must be retained. |

The exact rules and values live in the linked foundation topics, rather than a second independently maintained implementation table here. References: [DTCG status](https://www.designtokens.org/tr/2025.10/), [Lucide licensing](https://lucide.dev/license).

## Alternatives considered

- **A bespoke token format:** offers immediate control but adds an interchange/alias contract to maintain. Keep the existing flat format for compatibility and use the adopted standard for future interchange.
- **A bundled brand font and replacement palette:** gives more visual specificity but adds asset/loading work and changes established values. System fonts and the existing light palette are the baseline; reviewed product branding remains an override.
- **One native framework and minimum OS for the whole core:** simplifies one target but binds unrelated implementations. Require explicit qualified profiles for each adapter instead.

## Consequences

Design policy is now decided separately from delivery status. Existing Studio exports/providers, installed dependencies, and runtime behavior do not change in this documentation revision. Automatic dark-mode switching, density controls, semantic-token resolution, DTCG import/export, and native generators remain implementation work with their own checks.

Future deterministic generation must validate inputs, resolve contexts/references, qualify target mappings, generate to a scoped output, check artifacts, and emit provenance. Preserve supported legacy values and consumer edits; do not silently relabel old exports or invent adapter availability.

Breaking the meaning or compatibility of this baseline requires a replacement decision, a new major baseline revision, affected-contract migration, and renewed evidence. Compatible additions and corrections follow the [token versioning policy](../foundation/tokens.md#accepted-interchange-and-generation-contract). Historical decisions and manifests remain identifiable.

## Apply and verify

For a settings form, start with comfortable density, system text roles, and the selected light/dark palette. Preserve an existing product's overrides. If the target changes to native, retain task behavior and name/focus/error obligations, then qualify its explicit OS/framework profile and native mappings before claiming support.

Use the memory hook **decision → target → evidence**: explain which policy applies, demonstrate that the target can implement it, and identify checks of the actual result. Review a new case with a changed theme or platform; successful transfer means the shared requirements survive while the implementation and evidence change deliberately.
