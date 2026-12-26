# Component hierarchy and ownership

**Status:** Accepted organization and authoring rules. A level describes responsibility, not implementation availability, package maturity, company size, or accessibility certification.

Use one conceptual hierarchy for a prototype and a multi-product organization. Start with the smallest solution to the user's task, and add reusable layers when they create a real boundary. Keep shared meaning independent of language, framework, styling, and platform.

## Follow the dependency hierarchy

```mermaid
flowchart TD
    F["Foundations: design roles and shared requirements"] --> C["Components: reusable interface contracts"]
    C --> P["Patterns: reusable task and interaction guidance"]
    P --> X["Product experiences: features, screens and journeys"]
    C --> X
    F --> P
    F --> X
    C --> A["Target implementations and evidence"]
    P --> A
    X --> A
```

Arrows mean “informs or is used by,” not “requires a separate package.” A product can compose native controls or primitives directly; it does not need an invented pattern to satisfy the diagram. Target adapters implement each applicable contract with native semantics. The graph does not claim that every target or pattern already exists.

| Level | Owns | Does not own | Repository entry |
| --- | --- | --- | --- |
| Foundation | Design-token roles, appearance/density policy, content, accessibility, and adaptation rules. | Product-specific data, permissions, or business workflows. | [Accepted foundation](../foundation/README.md). |
| Component | A reusable UI purpose, anatomy, inputs/events, state, semantics, and consumer obligations. | Application API clients, tenant rules, or product navigation unless explicitly part of a qualified contract. | [Catalog and categories](README.md#component-categories). |
| Pattern | Guidance for a recurring user task: component composition, content, states, sequence, and recovery. | An implicit callable API or proof that a complete journey is accessible. | [Pattern guide](../design-patterns/README.md), starting with the native-web settings-form reference. |
| Product experience | Domain content, connected data/cache, authorization integration, feature behavior, routing, and end-to-end outcomes. | Redefinition of the shared contract without an explicit extension or compatibility decision. | Consumer-owned feature/screen/route, outside the generic component catalog. |

## Distinguish primitive and composite components

A **primitive component** has one focused reusable responsibility. Native input wrappers, content atoms, and layout primitives fit here. “Atom” is an informal synonym, not a rule that a component must render exactly one node or have no behavior.

A **composite component** coordinates multiple parts under one reusable contract. A documented field with label/hint/error relationships, a dialog, or a combobox can fit here when its behavior and target implementation exist. Those examples are classification examples, not current exports. Its contract must own part relationships, state/control model, focus/keyboard behavior, and extension limits.

A **connected component** is usually a product-feature integration role: it obtains data and maps query/mutation states into views. Connection to a service/store does not make it an advanced version of a primitive or require it in the shared package. A domain extension can publish a connected component only with explicit data, security, lifecycle, dependency, and ownership boundaries. See [component context and structure](../foundation/component-structure.md).

Promote a composition to a shared component when multiple consumers need the same reusable API and behavior. Publish a pattern when teams need the same task approach while implementation composition may vary. Keep one-off domain behavior in the product until reuse and ownership justify promotion.

## Keep classification dimensions separate

| Dimension | Question | Example |
| --- | --- | --- |
| Composition level | What responsibility is being reused? | Primitive component, composite component, pattern, product feature. |
| Category | What purpose helps a user find it? | Inputs, data display, feedback, surfaces, navigation, layout, utilities. |
| Target profile | Where and how is it implemented? | HTML/CSS, selected React/Vue profile, or separately qualified native target. |
| Ownership scope | Who maintains it and its compatibility? | Shared core, optional domain extension, consuming product. |
| Contract status | How settled is the specification? | Proposed, accepted, deprecated. |
| Per-target delivery/evidence | What can a consumer actually use and rely on? | Not implemented, initial implementation with stated checks, or qualified scope with explicit support commitments. |

Categories are a discovery index, not levels in a dependency tree. An item has one canonical specification and a primary category; other categories may link to it without duplicating its contract. Directory names such as `content/` and package entry names are implementation organization, not additional conceptual levels. A theme variant, controlled input, or enterprise consumer does not automatically create a new component identity.

Accepted authoring rules do not make all component contracts accepted, and an accepted contract does not prove every target is implemented. An initial wrapper with tests must not be labelled generally stable or enterprise-ready without an explicit support scope and the corresponding evidence. Use the existing [availability inventory](../architecture.md#available-and-proposed-capabilities), actual exports, and component-specific limits.

## Walk one task through the hierarchy

For an account settings journey, foundation rules supply text, spacing, focus, and content expectations. Available native input/action components express controls. The [settings-form pattern](../design-patterns/settings-form.md) documents validation and save/recovery with a native-web reference and explicit evaluation limits. The consumer's connected feature owns fetching, editing, saving, authorization, cache scope, and navigation.

A startup can keep those responsibilities in one small feature folder with a named maintainer. An enterprise can distribute ownership across core, domain, and product teams. Both must preserve the same semantics, recovery, security boundary, and evidence honesty. Neither a large component count nor an extra wrapper creates enterprise readiness.

## Route agent work through the hierarchy

1. Identify the user task, confirmed consumer context, and applicable foundation/target rules.
2. Select the level needed: existing component, composition guidance, or product integration. Ask only about consequential missing context.
3. Search a category, then read the canonical contract, examples, actual exports, and evidence for the selected target.
4. Reuse an existing contract, compose locally, or propose a clearly scoped extension. Do not invent an unavailable component to complete the hierarchy.
5. Report what is reused, what remains consumer-owned, which checks ran, and any unsupported capability. Persist additional evaluation records only when requested or required.

Use [adoption and governance](adoption.md) for proportional startup-to-enterprise practices and the [component template](template.md) for the minimum contract information.
