# Design system foundation

**Status:** Accepted foundation baseline 1.0

**Scope:** Technology- and language-independent design intent with extensible target profiles  
**Reference systems:** shadcn/ui, Material Design, Ant Design

This folder defines the shared foundation for Agentic Design. Use these defaults when the consumer has not made an explicit choice; preserve an existing product's reviewed design system and record deliberate overrides. Platform adapters translate shared intent into native conventions.

A design decision, its implementation, and its evaluation have separate statuses. The baseline below is settled policy. Dark-mode switching, density controls, DTCG import/export, and native generators still require implementation and evidence; see [current availability](../architecture.md#available-and-proposed-capabilities). The [decision record](../decisions/0001-foundation-baseline.md) captures the rationale and change policy.

## Documents

- [Principles and platform model](principles-and-platforms.md)
- [Platform adaptation](platform-adaptation.md)
- [Semantic HTML and browser trees](semantic-html.md) — web output, machine inspection, and cross-platform semantics.
- [Default theme](default-theme.md)
- [Token architecture](tokens.md)
- [Color](color.md)
- [Shape and borders](shape-and-borders.md)
- [Interaction states](interaction-states.md)
- [Component contracts](component-contracts.md)
- [Component context, structure, and bundling](component-structure.md) — a concise core checklist with technology branches for runtime boundaries, platform files, lazy loading, and state ownership.
- [Elevation and gradients](depth-and-gradients.md)
- [Motion](motion.md)
- [Spacing and layout](spacing.md)
- [Responsive layout and density](responsive-layout-and-density.md)
- [Theming and modes](theming-and-modes.md)
- [Content and language](content-and-language.md)
- [Blur and materials](blur-and-materials.md)
- [Typography](typography.md)
- [Iconography](iconography.md)
- [Reference systems](references.md)

## Core rules

1. Tokens have reference, semantic, and component layers. Components should consume semantic or component tokens, not raw palette values.
2. The semantic model is independent of platform, language, framework, and styling. Outputs use the selected target's units, capabilities, and idioms. Default profiles cover HTML, CSS, vanilla JavaScript/TypeScript, React, Vue, and Tailwind; additional technologies follow user needs.
3. Accessibility requirements are part of token and component definitions, not an after-the-fact audit.
4. Motion, gradients, shadows, and blur are optional visual tools. They must not carry essential meaning on their own.
5. Every token and component needs machine-readable names, descriptions, supported modes, and examples so agents can retrieve and apply it reliably.
6. Component structure follows confirmed consumer context. Inspect the host project, ask about consequential unknowns, and choose target-specific file, runtime, loading, and state boundaries; folder names alone do not establish portability or bundle savings.

**Simple first, one quality bar.** Start with the smallest complete solution to the user's task. Preserve accessibility, correctness, recovery, security boundaries, and measured performance as applicable; add components, state, services, and governance only when demonstrated requirements justify them. Company size does not define a product variant or a lower quality standard.

## Adopted defaults

| Area | Decision | Implementation boundary |
| --- | --- | --- |
| Palette and appearance | Retain the green/neutral light palette; adopt a deliberately mapped dark palette. Appearance choices are `light`, `dark`, and `system`; `system` selects a palette rather than defining a third palette. | [Color values](color.md#baseline-10-palette) and [mode precedence](theming-and-modes.md). The runtime currently exports the light foundation values. |
| Typography | Platform/system fonts with no bundled font dependency. Use semantic roles and the documented scalable web reference scale. Brand fonts require explicit asset, language, fallback, and loading review. | [Typography](typography.md). The prototype exposes a base font-size value, not the complete role system. |
| Density and layout | `comfortable` is the default; `compact` is explicit opt-in. Preserve readable text and interaction targets. Retain the current spacing scale and 0/600/900/1200/1536 CSS-pixel breakpoint references. | [Responsive layout and density](responsive-layout-and-density.md). Named density controls are not yet shipped. |
| Platforms and minimum OS | The initial delivery family is web. Native support is declared per evaluated target profile; each native adapter must specify its framework, minimum OS, dependencies, and accessibility mapping. There is no implicit project-wide native OS floor. | [Platform qualification](platform-adaptation.md#support-qualification-policy). Native adapters are not yet implemented. |
| Token interchange and generation | Adopt DTCG 2025.10 Format and Resolver for token interchange. Keep shared interface intent independent of that serialization. Preserve existing flat JSON as the legacy contract; generation validates, resolves, maps, checks, and records provenance. | [Token contract](tokens.md#accepted-interchange-and-generation-contract). DTCG tooling and the generator are implementation backlog, not available commands. |
| Icons and asset ownership | Lucide is the default web UI glyph family, imported per icon with applicable notices. Native adapters may map semantic icon names to platform symbols. Brand marks remain separate. | [Iconography](iconography.md). No icon package is installed or bundled by this decision. |

## Apply the baseline

Think of the baseline as a building specification: it defines the requirements, adapters supply construction methods, and tests inspect the result. The analogy stops at behavior—platform accessibility and interaction must be evaluated directly, not inferred from matching appearance.

```mermaid
flowchart LR
    B["Accepted foundation defaults"] --> P["Consumer choices and target profile"]
    P --> V["Validate overrides and capabilities"]
    V --> A["Selected implementation or adapter"]
    A --> E["Target-specific checks and evidence"]
    E --> R["Publish supported scope and limitations"]
```

For example, a new settings page inherits comfortable density and system fonts. A saved `dark` appearance choice overrides the system preference; a saved `system` choice follows it. A native request additionally needs an explicit OS/framework profile before support can be claimed. Neither request authorizes an agent to invent a missing adapter or silently change an existing product's brand.

Remember **decision → target → evidence**. Before handing off, answer: Which defaults or overrides apply? Can this target implement them? Which checks establish the claimed behavior? Use the [roadmap](../roadmap.md) for implementation work and record a new decision when changing the baseline's meaning or compatibility.

Accessibility requirements and evaluation are defined in the [accessibility standard](../accessibility/README.md).
