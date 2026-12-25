# Component context, structure, and bundling

**Status:** Authoring guidance for agents and maintainers. Technology branches describe how to apply the core in a consuming project; they do not establish shipped adapters or supported-version guarantees.

Before creating a component, understand where it runs, what it owns, and how consumers load it. Keep the shared contract independent of programming language and platform. Let the selected target determine file extensions, framework conventions, dependency resolution, state APIs, and build tools.

**Agent rule:** inspect the host → acknowledge context → ask about consequential unknowns → choose the smallest valid boundaries → verify the selected production target. Then read only the matching technology branch.

## Establish context before choosing files

Inspect the request, nearby components and call sites, package/build configuration, router, resolver, and existing data/state layer. Briefly acknowledge the relevant context before implementation; cite the files that support it. Use the existing [target profile](../target-profiles.md), not a new stack chosen from a folder-name guess.

| Establish | Why it changes the design |
| --- | --- |
| Purpose and consumer | Reusable library primitive, application feature, connected view, screen, and route have different responsibilities. |
| Target and runtime | Platform, language/framework versions, server/browser/native execution, SSR/hydration, and router determine valid boundaries. |
| Integration | Existing folders, public exports, bundler/resolver, styling, assets, dependencies, and test commands determine usable artifacts. |
| Data and state ownership | Identify supplied data versus fetching, cache ownership, local interaction, shared state, mutations, permissions, and persistence. |
| Required behavior | Initial/refresh/mutation states, empty results, recovery, accessibility, locale/direction, offline needs, and expected size/cost inform the split. |

**Ask before dependent implementation when missing context changes architecture:** for example, “Does this run in the Next.js App Router, and should it fetch data on the server or receive data from its parent?” If no host project or target is supplied, ask which environment the component belongs to; a request for a technology-independent specification can stay at the contract level. Continue independent inspection while waiting. Infer routine naming and placement from the project, and state material defaults; do not ask users to choose every filename.

A compact context acknowledgment can be enough:

```text
Role: reusable view / connected feature / route (select what applies).
Target: confirmed platform, language, framework/router and runtime versions.
Evidence: relevant consumer, neighboring component, build and data-layer files.
Ownership: inputs/events, local state, remote data/cache, mutations and cleanup.
Structure: proposed files, public entry, runtime/platform and lazy boundaries.
Open: only consequential unknowns; ask before implementing their dependencies.
```

This is a checklist, not an implemented schema. Keep it proportional to the task.

## Use the smallest structure that expresses real boundaries

1. **Follow the host project.** Colocate a component, styles, tests, and examples with its owning feature. Promote genuinely reused pieces to a shared package when their contract is understood.
2. **Separate by responsibility when useful.** A reusable view receives data/events; a connector or route integrates data, cache, mutations, and navigation; pure model logic holds reusable transformations. A simple component can remain one implementation file plus relevant checks.
3. **Isolate incompatible dependencies.** Keep server I/O, browser APIs, native modules, credentials, and heavyweight optional features behind appropriate runtime/platform entry points. Share intent and pure logic where appropriate; implement native semantics per target.
4. **Expose deliberate entry points.** Keep feature internals private. A public entry should not accidentally import every platform adapter, data client, or registration side effect. Avoid circular dependencies.
5. **Extract for a reason.** Split a state view or style file when reuse, substantial complexity, a runtime boundary, or project conventions justify it. File count and component name do not establish performance.

Use the language's normal extensions and the host's route/feature conventions. Concrete folder trees belong in the selected branch. Preserve these dependency responsibilities:

```mermaid
flowchart LR
    R["Route or connected feature"] --> V["View: data and user events"]
    R --> D["Data/cache integration"]
    R --> M["Pure model and validation"]
    V --> C["Shared behavior contract and design roles"]
    M --> C
    D --> P["Platform or service adapter"]
```

The diagram expresses responsibilities, not a requirement for six modules. Shared presentation must not acquire an app-wide store or service dependency merely to reuse it.

## Make data and state ownership explicit

| State | Default owner; change it when the task requires |
| --- | --- |
| Ephemeral interaction or unsaved input | Local component/feature, lifted to the nearest shared owner when needed. |
| Shareable navigation, sort, filter, pagination | Existing router/URL policy where appropriate; distinguish draft input from applied filters. |
| Remote data, loading, freshness, retry | Existing server/data/cache layer with identity scoped to resource and relevant user context. |
| Cross-feature client state | Existing shared store only when multiple features need the same authority. |
| Durable preferences | Explicit persistence layer with scope, initialization, migration, and failure behavior. |

Define the transitions the connected view needs: initial pending → ready/empty or initial failure; refresh with usable data → updated data or refresh failure; mutation pending → success/failure with recovery. Preserve useful content and edits when possible. Derive values instead of copying props or cached data into a second authority; prevent contradictory status combinations. See [React's state-structure principles](https://react.dev/learn/choosing-the-state-structure) for a concrete application of these general rules.

Expected data errors and module-loading/render failures need distinct handling. Define request identity, cancellation or stale-result protection, subscription cleanup, retry ownership, and permission/auth handling in the selected data layer. Concurrent SSR requests must not share mutable user state. Loading/error/empty UI must retain meaningful semantics, focus, announcements, and recovery; see [accessibility patterns](../accessibility/practical-patterns.md).

## Design loading boundaries, then measure them

Tree shaking removes unused code where the toolchain can prove it safe; code splitting creates separate loadable artifacts; deferred evaluation delays execution. These are different outcomes. A folder, barrel file, or `import()` call alone does not prove which occurred in the selected production build.

Keep critical content and lightweight controls readily available. Consider lazy boundaries for routes or substantial optional features. Define when loading begins, loading geometry and accessible feedback, failure/retry behavior, and preservation of input. Avoid fragmenting every small component or creating sequential code/data waterfalls. Keep side-effect metadata truthful, including CSS and registration modules; [webpack's tree-shaking guidance](https://webpack.js.org/guides/tree-shaking/) illustrates why required effects must be retained.

Before calling an optimization successful, inspect the consuming target's production dependency graph, initial/deferred bytes or native startup/evaluation cost, platform exclusions, CSS/assets, duplicate runtimes, and first-use behavior. Check loading failure, recovery, and state retention. Set budgets from the consumer's needs and a measured baseline; do not promise a universal size reduction.

## Apply the selected technology branch

Read only the branch relevant to the confirmed context. Examples show possible layouts, not mandatory scaffolds or new implementation availability.

| Context | Guidance |
| --- | --- |
| HTML/CSS/JavaScript, bundlers, and reusable packages | [Web modules and package boundaries](component-structure/web-and-packages.md) |
| React, connected views, or Next.js server/client routes | [React and Next.js](component-structure/react-nextjs.md) |
| React Native, universal/native/web files, or Expo Router | [React Native and Expo](component-structure/react-native.md) |
| Vue, async routes/components, or Nuxt SSR | [Vue and Nuxt](component-structure/vue-nuxt.md) |
| Another language or platform | Apply the same context/ownership checks, then document its native module, lifecycle, resolver, and build rules before claiming support. |

In the handoff, record the confirmed context, meaningful file/runtime boundaries, state ownership, production checks actually performed, and any unverified loading or platform behavior. Update the [component contract](component-contracts.md) and [implementation guidance](../components/implementation.md) when those decisions affect consumers.
