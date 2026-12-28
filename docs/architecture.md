# Architecture and implementation status

This guide separates the working prototype from the proposed platform. Use the linked implementation and component specifications to decide what can be used today; use the [roadmap](roadmap.md) to discuss future capabilities.

The [prioritized roadmap](roadmap.md) records the current gap assessment and delivery gates. Agents should start with the [task-oriented guide](agents/README.md); integration owners can use the [proposed harness boundary](agents/ai-harness.md).

The [accepted foundation baseline](foundation/README.md) settles default palette/modes, typography, density, platform qualification, token interchange, and icon policy. Acceptance is a design decision; the inventory below continues to describe actual implementation. In particular, adopted DTCG interchange and mode precedence do not imply that their resolver or UI has shipped.

## Conceptual boundary

The shared design language is independent of programming language, UI framework, styling system, and platform. Conversation captures user needs and design intent; a selected target profile determines how that intent becomes artifacts. React/Vue providers and the current JavaScript/TypeScript code are implementation examples. The platform can evolve to other languages or technologies according to user needs.

Default targets cover HTML, CSS, vanilla JavaScript/TypeScript, React, Vue, and Tailwind. These are starting choices, not a closed list or a statement that all combinations are shipped. See [target profiles](target-profiles.md) for the independent platform, language, framework, and styling dimensions.

## Available and proposed capabilities

| Capability | Current evidence | Boundary |
| --- | --- | --- |
| Foundation Studio | `index.html`, `app.js`, and `scripts/studio-server.js` | Edits a small flat set of foundation values; browser persistence and no-JavaScript response behavior differ. |
| Theme editor | `scripts/theme-form.js` and `src/tokens.js` | Configures supported scales and interactions; submitted values last for the response. |
| Token normalization and CSS export | `src/tokens.js` | Project-specific JSON and CSS variables; no semantic alias resolver or DTCG interchange implementation. |
| React and Vue foundation providers | `src/react.js`, `src/vue.js` | Apply variables to a subtree; they do not generate components. |
| Box, Container, Grid, Stack | `src/layout/index.ts`, `src/layout/css.ts` | Initial React and standalone HTML/CSS implementations; no Vue or native layout implementation. |
| Button, Label, Textarea and other inputs | `src/inputs/index.ts`, `examples/inputs.html` | Initial unstyled React native-control wrappers and standalone HTML example; consumers supply labels, group semantics, form handling, and styling. |
| Text, Link, Badge, Icon, Divider, Avatar, Alert, Spinner, Progress, Skeleton | `src/content/index.ts`, `src/feedback/index.ts`, standalone examples | Initial React wrappers and native HTML; Spinner and Skeleton have optional CSS; consumers provide SVG artwork and choose semantics, destinations, announcement behavior, and styling. |
| List, List Item, Table, Pagination | `src/collections/index.ts`, `src/navigation/index.ts`, `examples/collections.html` | Native web markup and URL-based React pagination; data and server navigation belong to the consumer. |
| Optional virtualized list | `src/virtualized/index.ts` | Opt-in React integration; full native list on initial render, noninteractive fixed-height rows only, and accessibility tradeoffs. No virtualized table. |
| Documentation components | `src/docs/index.ts`, `examples/docs-components.html` | Native-first React wrappers; Sandbox provides a static iframe and an HTML/CSS-only live preview for trusted content; no script execution environment is provided. |
| Component specifications | [Layout catalog](components/layout/README.md) | Human-readable specifications exist; a versioned machine-readable contract registry is proposed. |
| Conversation, shared project model, generators | [Roadmap](roadmap.md) | Proposed; no collaborative project persistence or native generators are implemented. |
| Agent harness, context policy, and task evaluations | [Agent guides](agents/README.md) | An initial in-memory workflow and CLI include an explicitly selected Codex CLI adapter and accept other trusted adapters. No bundled model, Studio conversation, registry service, model router, or automated agent benchmark runner is shipped. |
| Accessibility | [Evaluation process](accessibility/conformance.md) | WCAG 2.2 AA is a target; formal conformance has not been established. |

The declared peer ranges are React `>=18` and Vue `>=3`; a declared range is not evidence that every included version has been tested. The package is private and is currently consumed locally.

## Current runtime and artifact flow

This implementation snapshot describes the current prototype. Its technology choices do not constrain the shared concept or future targets.

```mermaid
flowchart TD
    F["Foundation controls"] --> B["Browser state and local storage"]
    F --> N["No-JavaScript server response"]
    T["Default-theme form"] --> H["Theme values for this response"]
    B --> V["src/tokens.js: normalize and map values"]
    N --> V
    H --> V
    V --> J["Foundation JSON or theme JSON"]
    V --> C["CSS custom properties"]
    J --> P["React or Vue FoundationProvider"]
    P --> C
    C --> U["Consumer subtree"]
    L["src/layout/css.ts: breakpoint configuration"] --> S["Generated layout stylesheet"]
    S --> U
    R["React layout components or HTML attributes"] --> U
```

The foundation and theme exports are separate inputs. To combine them, pass both `tokens` and `theme` to a provider, or call `foundationVariables(tokens, theme)`. Exported JSON is a snapshot, not a connection back to Studio.

Custom breakpoint variables alone do not modify media queries. Generate CSS with `createLayoutCss(breakpoints)` and use the same breakpoint configuration in the provider theme. See the [layout integration instructions](components/layout/README.md#installation-and-theming).

## Proposed generation boundary

```mermaid
flowchart LR
    I["User needs, conversation or controls"] --> D["Technology-independent model revision"]
    I --> P["Selected target profile"]
    P --> V
    D --> V["Schema, references and capability checks"]
    V --> Q["Review changes and unresolved decisions"]
    Q --> G["Generator for one selected target"]
    G --> A["Artifacts, manifest and validation results"]
    A --> E["Consumer review and integration"]
    E --> F["Feedback and explicit reconciliation"]
    F --> D
```

This second graph is a proposal, not the current runtime. Start with one target and one complete workflow. Keep token resolution, component contracts, target generation, and provider/runtime integration separately testable. A new target should declare its platform, language, framework, styling strategy, supported model versions, component capabilities, dependencies, and known gaps. A change to the profile requires renewed validation and review.

## Suggested acceptance gates

Before describing a capability as available, link its implementation, a copyable example, and validation evidence. For generated output, also record the model revision, generator version, target versions, and unresolved limitations. Separate automated checks from manual accessibility evidence.

The existing commands are `npm run build`, `npm run typecheck`, `npm test`, and `npm run test:a11y`. See [conformance and evaluation](accessibility/conformance.md) for existing automation and remaining manual evaluation. Their success establishes the checks they actually perform; it does not establish browser compatibility, native support, or WCAG conformance. Define those evaluation matrices before advertising broader support.

For an agent-facing catalog, follow the proposed [component discovery contract](components/agent-usage.md). For action and regeneration boundaries, see the [AI harness guide](agents/ai-harness.md).

## First complete workflow

The [roadmap workflow](roadmap.md#first-end-to-end-workflow) makes the proposed boundary concrete: a settings-form intent, explicit target capabilities, validation and review, generation to a new directory, artifact checks, and evaluation. Begin with the existing layout primitives for discovery tests; introduce only the controls required by that form. A second adapter must revalidate the same intent before broader portability is claimed.

The harness owns execution policy, context assembly, budgets, revision preconditions, and tool access. Shared intent owns user goals, behavior, content, design-token references, and accessibility requirements. Adapters own target syntax, dependencies, native semantics, and validation tools. Provider APIs, MCP, JSON, JSX, and CSS classes do not define the core design language.
