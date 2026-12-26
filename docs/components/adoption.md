# Start simple, preserve product quality

**Status:** Accepted adoption guidance. It describes how to qualify usage and evolve a product; it does not claim that every reference implementation has a stable support commitment or managed service behind it.

Aim for the best-quality product with the simplest solution that fully serves the user's task. Use one [hierarchy](hierarchy.md), foundation, component contract, and evidence standard. Begin with a complete journey, then add abstraction, coordination, and infrastructure when an actual requirement justifies them.

## Begin with a simple complete task

1. Identify the user's goal, existing environment, constraints, and meaningful success/failure outcomes.
2. Reuse available native controls and component contracts. Keep product data and orchestration with their feature owner.
3. Implement the necessary loading, validation, success, failure, and recovery behavior. Preserve semantics, accessibility, input, and appropriate security boundaries.
4. Evaluate the actual journey in its supported environments, including its runtime/dependency cost. State checks performed and known gaps honestly.
5. Improve from observed needs. Promote shared behavior, add ownership boundaries, or expand support only when reuse, impact, or risk requires it.

Keep concise results and limitations for the task; persist additional artifacts only when requested or required. One person can fulfill several roles, provided accountability is clear. The required product behavior and quality checks stay consistent as responsibilities grow.

## Add complexity for a demonstrated need

| Need or trigger | Smallest useful response | Quality requirement |
| --- | --- | --- |
| Several consumers need the same behavior | Propose a shared component, pattern, or domain extension with an accountable maintainer. | Preserve a clear purpose, compatible contract, and tested consumer examples. |
| Access or data varies by account/workspace | Integrate the existing trusted identity, authorization, and context-aware data/cache layer. | Enforce authority in the service and test denied access and cross-context separation. |
| More brands, modes, locales, or targets are required | Add explicit mappings and content through the existing foundation and target profiles. | Evaluate the actual variants, native semantics, content, and fallbacks before advertising support. |
| Changes affect more consumers | Define public versions, review responsibilities, migration/deprecation policy, and rollout/recovery. | Identify affected consumers and qualify compatibility rather than silently changing behavior. |
| Distribution or deployment constraints change | Select a reproducible package/artifact path and release process suited to that constraint. | Test the artifact a consumer actually receives with its stated dependencies. |
| Operational or regulatory requirements apply | Assign the required support, review, evidence, and data-retention responsibilities. | Meet the actual obligation and access/retention policy without collecting unnecessary data. |

## Follow one adoption path

```mermaid
flowchart LR
    T["Select a real user task"] --> C["Verify available contracts and target"]
    C --> L["Compose the simplest complete solution"]
    L --> V["Evaluate the complete task"]
    V --> R{"Repeated need and accountable owner?"}
    R -->|"No"| P["Keep product ownership"]
    R -->|"Yes"| S["Propose shared component, pattern or domain extension"]
    S --> Q["Review contract, compatibility and evidence"]
    Q --> U["Publish supported scope and migration path"]
    U --> L
```

The [settings-form pattern](../design-patterns/settings-form.md) demonstrates this path with native inputs, explicit save, retained drafts, validation, and recovery. Workspace scope, permission denial, and revision-conflict scenarios exercise the same contract when those conditions occur. A trusted service/backend enforces authorization; the UI reflects its result. These are normal product requirements, not separate editions of the form.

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

Each extension must identify its dependencies, compatible contract/target range, maintainer, known gaps, and migration policy. Preserve native semantics and base behavior when theming. A branding change should use the existing component's supported styling or token mapping rather than copying its contract into a `BrandButton` variant. Carbon's [core and product-expression model](https://www.carbondesignsystem.com/getting-started/about-carbon) is a useful reference for sharing a foundation while allowing specialized layers; its implementation choices are not requirements for this project.

Record an exception when a consumer deliberately diverges: reason, affected scope, owner, required checks, and review/expiry trigger. Do not promote private tenant details, permission checks, or application data clients into a generic component just because multiple screens use them.

## Current readiness and next proof

The committed catalog currently provides initial web primitives and unstyled React native-control/content/feedback wrappers, with examples and targeted checks. Consult the [inventory](../architecture.md#available-and-proposed-capabilities) and canonical contracts for exact exports. The [settings form](../design-patterns/settings-form.md) supplies the first native-web task reference. Broader pattern coverage, framework/native parity, assistive-technology qualification, and operational support still require their own implementation and evidence.

Use a real consumer journey to establish the next improvement, followed by repeated use and an explicit support decision. Use the [agent evaluation guide](../agents/evaluations.md) for task success and model usage, and the [roadmap](../roadmap.md) for missing platform capabilities. Keep library regressions, agent effectiveness, and complete-product evaluation distinct.
