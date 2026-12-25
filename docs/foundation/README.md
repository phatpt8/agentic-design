# Design system foundation

**Status:** Draft for discussion  
**Scope:** Technology- and language-independent design intent with extensible target profiles  
**Reference systems:** shadcn/ui, Material Design, Ant Design

This folder sketches the shared visual foundation for an agent-ready design system. It defines what should remain consistent across platforms and what each platform adapter must translate to native conventions.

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

## Draft decisions

1. Tokens have reference, semantic, and component layers. Components should consume semantic or component tokens, not raw palette values.
2. The semantic model is independent of platform, language, framework, and styling. Outputs use the selected target's units, capabilities, and idioms. Default profiles cover HTML, CSS, vanilla JavaScript/TypeScript, React, Vue, and Tailwind; additional technologies follow user needs.
3. Accessibility requirements are part of token and component definitions, not an after-the-fact audit.
4. Motion, gradients, shadows, and blur are optional visual tools. They must not carry essential meaning on their own.
5. Every token and component needs machine-readable names, descriptions, supported modes, and examples so agents can retrieve and apply it reliably.
6. Component structure follows confirmed consumer context. Inspect the host project, ask about consequential unknowns, and choose target-specific file, runtime, loading, and state boundaries; folder names alone do not establish portability or bundle savings.

## Open decisions

- Brand palette, neutral palette, and light/dark theme behavior
- Brand typography and licensing
- Density presets and refinement of the initial responsive breakpoints
- Target native platforms and minimum OS versions
- Token file format and code-generation pipeline
- Icon source, licensing, and custom icon contribution process

Accessibility requirements and evaluation are defined in the [accessibility standard](../accessibility/README.md).
