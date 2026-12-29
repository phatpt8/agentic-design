# Technology-independent intent and target profiles

**Status:** Product direction and proposed target-selection contract. The default portfolio below expresses intended support, not a claim that every adapter or generator already exists. See [implementation status](architecture.md#available-and-proposed-capabilities).

Agentic Design is a high-level language for discussing interface intent with an agent. The shared concepts describe user goals, content, design decisions, component behavior, accessibility, and evidence. A programming language, UI framework, styling system, or serialization choice must not become a prerequisite for expressing that intent.

The current JavaScript/TypeScript implementation is a starting point. The platform implementation language and generated output language are separate decisions; either may evolve without redefining what an interface is intended to do. Changes still need explicit compatibility, migration, and validation work.

## Default delivery portfolio

| Dimension | Default direction | How to adapt |
| --- | --- | --- |
| Web structure | Semantic HTML | Use the selected platform's native structure and semantics for other targets. |
| Web styling | CSS, with Tailwind as a common styling option | Select plain CSS or Tailwind explicitly; document token mappings, configuration, and required build steps. |
| Web behavior | Vanilla JavaScript or TypeScript | Select the language appropriate to the user's environment; document compilation where needed. |
| Common UI frameworks | React and Vue | Use when requested or appropriate to the existing project; neither framework is required by the core model. |
| Additional technologies | Extensible according to user needs | Define the adapter capabilities, dependencies, examples, and evaluation before claiming support. |

These are composable choices. Tailwind is a styling option, not a substitute for HTML semantics or a component runtime. Selecting React or Vue does not implicitly select TypeScript, Tailwind, or a particular build tool. A default helps resolve an unspecified choice; an explicit user requirement takes precedence.

## Target profile

A proposed target profile records the platform, output language, framework or no-framework choice, styling strategy, relevant versions, existing project conventions, dependency constraints, artifact format, and validation tools. Keep these fields separate from shared design intent. The exact serialization is an open implementation decision.

For media work, also record the selected renderer/runtime, graphics or device capabilities, supported input and output formats, encoding dependencies, resource limits, capability fallbacks, and tested browser/device range. Keep unconfirmed values open; use the [media editor pattern](design-patterns/media-editor.md) when applicable.

The target-profile serialization is separate from the [adopted DTCG token interchange](foundation/tokens.md#accepted-interchange-and-generation-contract). Follow [support qualification](foundation/platform-adaptation.md#support-qualification-policy): native profiles need explicit minimum OS/framework ranges and evaluated capabilities before support is advertised; the shared core has no implicit native OS floor.

For component creation, also establish execution runtime (server/browser/native), router and rendering mode, bundler/resolver, public package entry points, data/cache and state ownership, and loading/cleanup requirements. Confirm these from the consuming project and ask about consequential unknowns before choosing an architecture. The [component structure guide](foundation/component-structure.md) provides the common checklist and technology-specific branches; these implementation decisions do not constrain the shared design language.

```mermaid
flowchart TD
    U["User goal and existing environment"] --> A["Conversation with agent"]
    A --> I["Technology-independent design intent"]
    A --> P["Target profile: platform, language, framework, styling"]
    I --> V["Validate intent against target capabilities"]
    P --> V
    V --> G["Selected adapter or generator"]
    G --> D["Default web portfolio: HTML, CSS, JS or TS, React, Vue, Tailwind"]
    G --> O["Other user-selected technologies"]
    D --> R["Review artifacts and target-specific evidence"]
    O --> R
```

The graph describes the proposed platform. It does not imply that every combination is implemented, interchangeable, or equally suitable. A target adapter must report unsupported behavior and required alternatives.

## Choosing and changing a target

Start with the user's task and existing environment. Reuse an explicit stack choice, ask only about consequential gaps, and expose any defaults applied. Choose the simplest supported profile that meets the task rather than introducing a framework merely because one is available.

Changing a language, framework, or styling strategy creates a revised target profile. Preserve the shared intent, then revalidate capabilities, dependencies, accessibility mappings, examples, and output ownership. Show the resulting differences and any behavior that cannot be preserved. Invalidate approval tied to the previous profile before generating or exporting the replacement.

For example, a review form retains its required content, validation, focus behavior, and submit outcome when moving from vanilla JavaScript/CSS to Vue/Tailwind. The event bindings, component syntax, styling integration, dependencies, and verification change. Another language or platform can implement the same contract through a separately evaluated adapter; identical source code or visual behavior is not guaranteed.

## Accessibility evidence per target

Keep user-facing obligations stable: purpose and name, content relationships, available actions, focus destinations, error recovery, and state feedback. Map these to each target's native semantics rather than copying ARIA into a non-web API. Evaluate rendered output and complete processes for the chosen profile. Results from React do not automatically approve Vue, vanilla HTML, another language, or a native adapter. A profile change invalidates affected earlier accessibility evidence until re-evaluated. Follow the [practical patterns](accessibility/practical-patterns.md) and [maintenance playbook](accessibility/maintenance.md).
