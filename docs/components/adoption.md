# Adopt the component system from startup to enterprise

**Status:** Accepted adoption guidance. It describes how to qualify usage, not a claim that the current prototype is a complete enterprise component suite or a managed service.

Use the same [hierarchy](hierarchy.md), foundation rules, component contracts, and target evidence at every scale. Add coordination when reuse, change impact, operational constraints, or risk require it. A small team working on a critical journey can need stricter checks than a large team building a disposable prototype.

## Keep the quality floor; scale the coordination

| Concern | Small product team or startup | Multiple teams or enterprise |
| --- | --- | --- |
| Scope | Solve one real journey using available native controls/primitives and a small set of explicit product compositions. | Reuse that core; add domain extensions and patterns only for demonstrated shared needs. |
| Ownership | One person can own design, implementation, review, and support responsibilities, with clear accountability. | Assign core/domain/product maintainers, cross-team review responsibilities, and consumer contacts. |
| Distribution | Local/workspace consumption or a selected package path is sufficient when reproducible. | Qualify published artifacts, dependency ranges, release channels, upgrade windows, and support responsibilities. |
| Customization | Keep the existing theme and document the few explicit overrides. | Control multi-brand/mode/density mappings through versioned contracts and target checks; do not assume the prototype implements these policies. |
| Changes | Inspect the affected API/example, test the actual task, and communicate breaking changes. | Assess affected consumers, staged adoption, migration/deprecation windows, compatibility, and rollback. |
| Evidence | Keep concise results and known gaps for the task; save artifacts only when requested or required. | Define required review/release evidence and retention/access policy for affected products; scale by risk. |
| Feedback | Talk directly to users and fix task failures. | Combine representative research, accessibility evaluation, defect/support trends, and cross-product feedback. |

Every path still needs meaningful semantics and labels, keyboard/input behavior, error recovery, appropriate security/data handling, and truthful compatibility claims. A company-size label does not waive those requirements or supply missing evidence.

## Follow one adoption path

```mermaid
flowchart LR
    T["Select a real user task"] --> C["Verify available contracts and target"]
    C --> L["Compose in the consuming product"]
    L --> V["Evaluate the complete task"]
    V --> R{"Repeated need and accountable owner?"}
    R -->|"No"| P["Keep product ownership"]
    R -->|"Yes"| S["Propose shared component, pattern or domain extension"]
    S --> Q["Review contract, compatibility and evidence"]
    Q --> U["Publish supported scope and migration path"]
    U --> L
```

For a startup settings form, start with the actual supported input/action contracts. Keep fetching, save status, and route integration in the feature. Test validation, errors, repeat submission, retained edits, focus, and no-JavaScript behavior where the chosen delivery can provide it.

For an enterprise settings journey, keep that same interaction contract. Add only required domain behavior: for example, permission-sensitive actions, account/tenant-specific data and cache identity, multiple locales, or managed rollout. Authorization is enforced by the trusted service/backend; hiding a control is not an authorization boundary. Test denied/expired access and cross-context data separation where applicable. These are consumer integration requirements, not features supplied by the unstyled wrappers.

## Make promotion and release criteria explicit

Before publishing a reusable component or pattern, identify a demonstrated need, alternatives, a named owner, a stable purpose, and evidence from its intended contexts. Reuse the existing contract where it fits; a new name or domain package needs a meaningful distinction. [GOV.UK's contribution criteria](https://design-system.service.gov.uk/community/contribution-criteria/) provide a useful reference for demonstrated need, consistency, and evaluated contexts.

| Gate | Minimum question to answer |
| --- | --- |
| Contract | Are purpose, composition level/category, native semantics, inputs/events, states, responsibilities, and target limits explicit? |
| Integration | Do the documented imports/examples work from the actual consumer artifact with only stated dependencies? |
| Behavior and accessibility | Were applicable state combinations, labels, focus, keyboard/touch, preferences, content, and complete journeys assessed? Which manual checks remain? |
| Performance | What initial/deferred code, runtime/rendering, asset, or startup cost matters here, and what measured regression limit applies? |
| Data and security | Who owns authentication/authorization, resource identity, cache, secrets, error handling, and third-party assets where relevant? |
| Compatibility | Which contract/package/target versions are supported, and what happens when public names, behavior, dependencies, or defaults change? |
| Operation | Who fixes issues, communicates deprecation, qualifies upgrades, and decides whether to roll back? |

An initial implementation may be available with explicit limitations while qualification continues. To claim a stable supported scope, establish the support commitments and evidence for that scope; do not infer it from accepted foundation policy, a passing scanner, or an example screenshot. Release decisions must account for unresolved defects and their impact.

## Extend without forking the concept

Shared core owns generic foundation/component rules. An optional domain extension owns genuinely reusable domain contracts. Products own business data, orchestration, and deployment. These ownership scopes can be directories in one repository; separate teams, registries, packages, or services are implementation choices.

Each extension must identify its dependencies, compatible contract/target range, maintainer, known gaps, and migration policy. Preserve native semantics and base behavior when theming. Avoid `StartupButton`/`EnterpriseButton` identities or copying a contract merely to change branding. Carbon's [core and product-expression model](https://www.carbondesignsystem.com/getting-started/about-carbon) is a useful reference for sharing a foundation while allowing specialized layers; its implementation choices are not requirements for this project.

Record an exception when a consumer deliberately diverges: reason, affected scope, owner, required checks, and review/expiry trigger. Do not promote private tenant details, permission checks, or application data clients into a generic component just because multiple screens use them.

## Current readiness and next proof

The committed catalog currently provides initial web primitives and unstyled React native-control/content/feedback wrappers, with examples and targeted checks. Consult the [inventory](../architecture.md#available-and-proposed-capabilities) and canonical contracts for exact exports. The [settings form](../design-patterns/settings-form.md) supplies the first native-web task reference. This does not provide a broad qualified pattern suite, universal framework/native parity, guaranteed assistive-technology coverage, or managed enterprise operations.

The next proof is one evaluated consumer journey, followed by repeated use and an explicit support decision. Use the [agent evaluation guide](../agents/evaluations.md) for task success and model usage, and the [roadmap](../roadmap.md) for missing platform capabilities. Keep library regressions, agent effectiveness, and complete-product evaluation distinct.
