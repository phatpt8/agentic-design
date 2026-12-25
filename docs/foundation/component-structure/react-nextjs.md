# React and Next.js component boundaries

**Status:** Conditional implementation guidance for consuming projects. Agentic Design does not ship a Next.js adapter or these example files.

Read the [common component-structure rules](../component-structure.md) first. Confirm the installed React/Next.js version, router, rendering model, data layer, and build tooling. App Router conventions below do not apply unchanged to Pages Router or a client-only React application. Preserve the project's established organization.

## Choose runtime boundaries before files

In Next.js App Router, layouts and pages are Server Components by default. Keep server data access and composition there when appropriate; create small client entry points for interactive state, effects, and browser capabilities. Client Components can still be prerendered on initial load. A browser API used during rendering or module evaluation needs an appropriate boundary even in a file marked client. [Next.js rendering guidance](https://nextjs.org/docs/app/getting-started/server-and-client-components)

`'use client'` marks a module and its transitive imports as client code. It follows the import graph, not rendered ancestry: server-rendered elements passed through `children` or other props remain server output. A `.client.tsx` suffix can communicate intent; the directive establishes the Next.js boundary. [React module-boundary semantics](https://react.dev/reference/rsc/use-client)

Protect server-only data-access modules with `import 'server-only'`; a `.server.ts` suffix alone is not enforcement. Avoid a shared barrel that makes client imports traverse server data access. Pass only needed fields across the boundary. React's supported serialization is broader than JSON and includes certain built-ins, JSX, promises, and Server Function references; ordinary callbacks and arbitrary class instances do not qualify. Check the installed version's contract. [Server-only protection](https://nextjs.org/docs/app/getting-started/server-and-client-components#preventing-environment-poisoning), [serialization](https://react.dev/reference/rsc/use-client#serializable-types-returned-by-server-components)

## Start with a small feature structure

The following tree illustrates responsibilities, not mandatory files. Extensions follow the selected JavaScript/TypeScript profile. Create state views only when their size or reuse justifies separate files.

```text
app/settings/
  page.tsx                    # Server composition and initial data
  loading.tsx                 # Segment loading fallback, when useful
  error.tsx                   # Client unexpected-error boundary, when needed
  _components/
    SettingsForm.client.tsx   # Interactive entry, contains 'use client'
features/settings/
  SettingsView.tsx            # Props/events-driven presentation
  SettingsPending.tsx         # Optional reusable pending presentation
  SettingsFailure.tsx         # Optional recoverable failure presentation
  model.ts                    # Pure validation and state transitions
  data.server.ts              # Server I/O, imports 'server-only'
  settings.test.ts            # Contract and transition checks
```

Keep reusable design-system primitives independent of application data access. The route or feature connector owns the data/query integration and maps it to the view. A small component can retain those responsibilities in one file when no useful boundary is gained by extraction. Use explicit entry points and verify their dependency reachability; see [web and package bundling](web-and-packages.md).

For **Pages Router**, use its page/data-loading conventions rather than adding App Router special files or assuming React Server Components. For **client-only React**, select the existing router/data layer and bundler boundaries. A file named `loading.tsx` has no special behavior in an ordinary component folder. [Next.js router migration differences](https://nextjs.org/docs/pages/guides/migrating/app-router-migration)

## Own data and interaction state explicitly

Use local state for local interaction and lift it to the nearest shared owner when needed. A complex feature can use a reducer/context; the component request alone does not justify a global store. Keep server/query-cache ownership with the existing data layer, and derive values instead of copying them into redundant local state. [State structure](https://react.dev/learn/choosing-the-state-structure), [reducer and context](https://react.dev/learn/scaling-up-with-reducer-and-context)

A connected feature should distinguish applicable states:

| State | Expected behavior |
| --- | --- |
| Initial pending | Meaningful lightweight fallback with stable space and status. |
| Usable data or empty result | Render content or an intentional empty state. |
| Background refresh | Retain usable content where appropriate and communicate freshness. |
| Recoverable data failure | Explain recovery; preserve relevant input and existing usable data. |
| Mutation pending, failure, success | Prevent unintended duplicate actions, retain edits on failure, and communicate the outcome. |

Do not represent mutually exclusive request states as unrelated booleans. Effects synchronize with external systems; derived render values and user-event mutations generally belong in rendering/event logic or the chosen data layer. Effect-based requests need race/cleanup handling when appropriate. [Effect guidance](https://react.dev/learn/you-might-not-need-an-effect)

## Split useful loading boundaries

Declare React `lazy` imports at module scope. React caches the load promise/result, suspends while loading, and forwards a rejection to an Error Boundary. Recreating the lazy component during render changes identity. Resetting an error boundary does not by itself guarantee a fresh request for a rejected cached module. Provide an actual recovery policy. [React lazy](https://react.dev/reference/react/lazy)

Suspense responds to supported suspending resources; it does not detect arbitrary fetching inside effects. Transitions/deferred values can help retain already revealed UI during updates, but do not debounce or cancel requests. [React Suspense](https://react.dev/reference/react/Suspense)

In App Router, prefer the existing route splitting and introduce dynamic imports for meaningful optional client features. Current Next.js documentation notes that a Server Component dynamically importing a Client Component does not automatically code-split that client component. `ssr: false` belongs in a Client Component and is appropriate for dependencies that genuinely cannot prerender; disabling SSR is not a general bundle optimization. Check the installed version and resulting production chunks. [Next.js lazy loading](https://nextjs.org/docs/app/guides/lazy-loading)

Use route `loading.tsx` or explicit Suspense for useful loading regions. `loading.tsx` wraps the page and descendants, not its same-segment layout. Use `error.tsx` for unexpected descendant render failures; expected data/validation failures still need explicit state handling. It also does not wrap its same-segment layout. Error-boundary recovery APIs are version-sensitive: check the installed version before copying a recovery callback. [Loading convention](https://nextjs.org/docs/app/api-reference/file-conventions/loading), [error convention](https://nextjs.org/docs/app/api-reference/file-conventions/error)

## Check the selected boundary

- Build a production consumer and inspect initial/deferred chunks and dependency paths; file count is not evidence of smaller bundles.
- Confirm client imports cannot reach server-only modules or expose private data.
- Exercise initial pending, empty, refresh, request failure, mutation failure, and chunk failure where applicable.
- Check hydration, preserved input, cleanup, focus, announcements, and keyboard access through loading/recovery.
- Verify only advertised React/Next.js versions and router configurations; record checks and remaining gaps.
