# Vue and Nuxt component boundaries

**Status:** Technology-specific implementation guidance. Agentic Design has a Vue foundation provider; this page does not announce a Nuxt adapter, Vue layout library, or generator. Apply the [common component-structure rules](../component-structure.md) first.

## Establish the context

Identify Vue and router/framework versions, SPA versus SSR/static delivery, component auto-import rules, state/data tooling, styling, and supported browsers. Follow the repository's existing conventions. Ask when an unresolved choice changes runtime behavior, dependency ownership, or the public API.

## Colocate a feature, extract when needed

The following is an illustrative Vue feature layout, not a required scaffold:

```text
features/project-summary/
  ProjectSummary.vue          # props/events and presentation
  ProjectSummaryConnected.vue # optional data/state coordinator
  ProjectSummaryLoading.vue   # only if substantial or reused
  ProjectSummaryError.vue     # recoverable message and retry action
  useProjectSummary.js        # optional reusable stateful logic
  projectSummary.api.js       # transport adapter, no UI
  projectSummary.test.js
```

Start with one component for a small view. Add a connected wrapper when it separates product data access from a reusable presentation contract; do not make a query client or router a dependency of every visual component. Use the project's chosen JavaScript/TypeScript convention and test placement.

Keep ephemeral state local. Share state deliberately when several owners need it, and reuse the project's existing solution. Composables can isolate stateful behavior and cleanup; state created inside a composable is not automatically a shared store. Remove listeners and other effects at the appropriate lifecycle boundary. [Vue composables](https://vuejs.org/guide/reusability/composables.html).

## Separate code loading from data loading

For optional heavy UI, Vue's `defineAsyncComponent(() => import('./Details.vue'))` loads a component on demand. Its options support loading and error views for the **component import**. Remote-data pending, empty, stale, failed, and retry states remain the feature's responsibility. A code-load failure and an API failure need distinguishable recovery. [Async components](https://vuejs.org/guide/components/async.html).

Vue Router uses a different boundary: declare a route as `component: () => import('./ProjectPage.vue')`. Do not wrap that route component with `defineAsyncComponent`; async child components can still appear inside it. Inspect the production output to confirm the intended chunks and avoid serial route/data waterfalls. [Router lazy loading](https://router.vuejs.org/guide/advanced/lazy-loading.html).

## Apply the selected Nuxt version's conventions

For a Nuxt 4 application, keep route orchestration in its existing `app/pages/` structure, reusable UI in `app/components/`, and reusable logic in `app/composables/`. Existing Nuxt 3 or configured projects can use different roots. Inspect configuration before creating directories. Nested component names can depend on their paths; moving a file may change its auto-imported name. [Nuxt components](https://nuxt.com/docs/4.x/directory-structure/app/components).

For SSR data reads, use the application's `useFetch`/`useAsyncData` conventions so server results can travel in the hydration payload. Calling `$fetch` directly in setup can repeat a request during hydration. Keep mutation actions and their pending/error/recovery behavior explicit. Reuse keys deliberately and check the installed version's options. [Nuxt data fetching](https://nuxt.com/docs/4.x/getting-started/data-fetching).

Keep request-specific state isolated. Do not export a mutable module-level `ref` holding user data in an SSR application. Nuxt's keyed `useState` is designed for SSR-friendly shared state; its values must be serializable and each initializer must create fresh mutable data. Server data and local edit drafts still have different owners. [Nuxt state management](https://nuxt.com/docs/4.x/getting-started/state-management).

Choose client-only behavior only for a real browser dependency. Nuxt's `.client.vue` handling depends on auto-imports or `#components`; directly importing a physical file does not apply the same client-only transformation. A `Lazy` prefix creates an async component boundary, while conditional rendering determines when optional UI is needed. Verify version-specific server/island features before proposing `.server.vue` as an architectural pattern. [Nuxt component conventions](https://nuxt.com/docs/4.x/directory-structure/app/components).

When using `<ClientOnly>`, provide a useful server fallback and reserve appropriate space. Its default slot is excluded from the server build, so component CSS may not be inlined into the initial HTML. Client-only rendering, code splitting, and delayed hydration solve different problems. [ClientOnly](https://nuxt.com/docs/4.x/api/components/client-only).

## Verify the boundary

- Confirm documented props/events and meaningful native semantics in isolated UI tests.
- Exercise initial load, empty data, refresh with existing data, load failure, retry, and mutations as applicable.
- For SSR, check hydration, request isolation, duplicate fetches, and browser globals imported on the server.
- Inspect initial and deferred production chunks, CSS arrival, and loading/error fallback behavior on slow networks.
- Confirm component auto-import names and route behavior after moving files. Record versions and measured results instead of promising savings from the folder tree.

Use the [web and package guidance](web-and-packages.md) for entry points, CSS side effects, and clean-consumer checks.
