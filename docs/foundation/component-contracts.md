# Component contracts

**Status:** Accepted authoring requirements. Human-readable specifications and initial web implementations are listed in the [component catalog](../components/README.md). A versioned machine-readable component schema and registry still require implementation; this status does not mark proposed components as available.

## Purpose

A component contract describes a reusable interface element's intent and observable behavior. It gives designers, engineers, and agents a shared specification before choosing a framework or generating implementation code.

A contract is distinct from a design pattern, which describes how elements work together to solve a user problem. A contract also differs from the generated component code. The contract records the shared requirements; platform implementations supply the mechanics appropriate to their target.

## Required information

| Area | Record |
| --- | --- |
| Classification and ownership | Composition level, primary category, canonical contract, core/domain/product ownership, and separate specification, per-target delivery, and evaluated-support status; see the [hierarchy](../components/hierarchy.md). |
| Identity and purpose | Stable name, user goal, intended use, and situations where the component is unsuitable. |
| Anatomy and content | Required and optional parts, labels, supporting content, and content constraints. |
| Inputs and outputs | Configurable properties, allowed values and defaults, events or outcomes, and ownership of state. |
| Variants and states | Supported variants, interaction and validation states, valid combinations, and transitions. |
| Behavior | User actions, expected results, focus behavior, and keyboard, pointer, touch, and assistive-technology interactions as applicable. |
| Accessibility | Accessible-name source, role, value and state; announcement content/timing; contrast and focus requirements; entry, validation, dismissal, navigation, and focused-item-removal behavior; and consumer responsibilities. |
| Foundation dependencies | Semantic and component token roles for color, shape, spacing, typography, motion, and other relevant properties. |
| Platform mapping | Supported targets, native conventions, exceptions, and explicitly unsupported behavior. |
| Validation and provenance | Testable acceptance criteria, assumptions, source, owner, version, and known limitations. |

Record content and behavior in terms users understand. Define accessible semantics per target: an HTML element, an ARIA role, and a native accessibility API are different implementation choices. Do not require a web-specific API or programming-language syntax in the shared intent. Record platform, language, framework, styling strategy, dependency constraints, and versions as separate target-profile decisions; see [target profiles](../target-profiles.md).

Use the [accessibility patterns](../accessibility/practical-patterns.md) for concrete behavior and the [maintenance playbook](../accessibility/maintenance.md) for target-specific evidence and retest triggers. Include loading, empty, stale, failed, and recovery states when applicable.

For web implementations, document the native element, accessible-name source, current state properties, relationships, reading/focus order, and effects of hiding or disabling content. Validate the rendered result rather than inferring semantics from CSS classes or framework names. See [semantic HTML and browser trees](semantic-html.md). Native implementations express the same intent through their platform APIs.

## Contract lifecycle

1. Describe the user's goal and operating context. Identify existing patterns and contracts that may apply.
2. Define the smallest set of parts, inputs, states, and behaviors needed for the task. Mark defaults and unresolved choices explicitly.
3. Map foundation roles and accessibility obligations to the contract. Document how states combine and what happens on each supported input method.
4. Review the specification with design and engineering. Validate assumptions with representative users where practical.
5. Generate or implement a target-specific component. Report unsupported requirements instead of silently omitting them.
6. Evaluate the actual implementation against the contract and platform requirements. Record evidence and known limitations; version the contract when behavior or public interfaces change.

## Agent and generator requirements

Before selecting implementation files, acknowledge the consuming component's role, runtime/platform, build/resolver, data/state owner, and required states. Infer these from the project, ask when consequential context is missing, and preserve the technology-independent behavior contract. The [structure and bundling guide](component-structure.md) maps those decisions to target-specific conventions without requiring one folder tree across languages.

A future shared model must represent contracts in a versioned, machine-readable form with stable identifiers and references to foundation tokens. An agent surfaces ambiguity, explains proposed changes, and preserves the relationship between a requirement and its generated output. Generators declare target and capability limitations. The [accepted token/generation policy](tokens.md#accepted-interchange-and-generation-contract) defines provenance, compatibility, and legacy migration obligations; the broader component-schema serialization and existing-project merge implementation remain delivery design work under the [harness contract](../agents/ai-harness.md).

A component satisfying its contract does not by itself establish accessibility or WCAG conformance for a complete page or product. Consumers remain responsible for composition, content, and end-to-end evaluation. See [interaction states](interaction-states.md), [design patterns](../design-patterns/README.md), and [conformance and evaluation](../accessibility/conformance.md).

## Contract and evidence lifecycle

```mermaid
flowchart LR
    G["User goal"] --> C["Contract and token roles"]
    C --> T["Target capability check"]
    T --> I["Implementation and examples"]
    I --> A["Automated checks"]
    A --> M["Manual and contextual evaluation"]
    M --> P["Versioned publication with known gaps"]
    P -->|"Usage feedback"| C
```

This is the intended publication process, not evidence that every stage has been completed. Keep draft requirements, implemented exports, and evaluated behavior distinct. See [agent discovery](../components/agent-usage.md) for a proposed retrieval contract.
