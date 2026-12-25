# Web modules, package boundaries, and bundling

**Status:** Implementation guidance for selected web targets. These patterns do not require a framework, bundler, package manager, or specific language. Follow the [common component-structure rules](../component-structure.md) and existing project conventions before applying tool-specific options.

## Start with the smallest useful web unit

For plain HTML/CSS and JavaScript, separate structure, styling, and optional behavior only when that makes ownership clearer. A small static component may need no JavaScript. An illustrative connected feature can grow toward:

```text
features/project-summary/
  project-summary.html       # semantic composition/example
  project-summary.css        # scoped styles and token references
  project-summary.js         # optional initialization and cleanup
  project-summary.data.js    # optional data adapter
  project-summary.test.js
```

This is a responsibility map, not a requirement to create every file. Follow the selected language's extensions and the app's template system. Keep data transport, platform APIs, and global initialization out of a reusable visual module unless its contract requires them.

Expose an explicit lifetime for enhanced behavior, such as `mount(root, options)` returning a cleanup function. Reinitialization must not duplicate listeners, subscriptions, timers, or observers. Cancel owned fetches when appropriate and guard against obsolete responses replacing newer state. Event listeners can share an abort signal for disposal; fetch cancellation can use an `AbortController`. [Event listeners](https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener), [AbortController](https://developer.mozilla.org/en-US/docs/Web/API/AbortController).

## Split at meaningful use boundaries

Load critical structure and essential controls promptly. Consider a deferred module for a rarely opened editor, visualization, or secondary panel. Dynamic `import()` loads a module asynchronously; a bundler decides how that graph becomes production chunks. The presence of a dynamic import is not proof of reduced initial cost. Define pending and failure UI, retry behavior, layout space, and focus behavior around the boundary. [Dynamic import](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/import).

Avoid importing the same heavy module eagerly through another path. A file named `lazy`, `client`, or `server` has no cross-tool magic; the selected framework or resolver must implement that convention. Measure the effect on initial transfer, parse/evaluation work, request count, and first-use delay. Excessively small chunks can add coordination and network cost.

### Vite-specific imports

Keep import targets analyzable. `import.meta.glob('./panels/*.js')` uses a literal pattern to build a known module set; it is a Vite feature, not portable JavaScript syntax. Its arguments must be literals. Variable dynamic-import patterns also have restrictions, including one-level filename substitution, so avoid arbitrary user-provided paths and consult the installed Vite version. Use an explicit allowlisted module map when clarity or portability matters. [Vite glob and dynamic imports](https://vite.dev/guide/features.html#glob-import).

## Publish narrow, verifiable entry points

Separate target/runtime surfaces when they carry different dependencies. A package might expose a pure core, a framework adapter, and styles without making a CSS utility import a framework runtime. Export paths are part of the public compatibility contract. Node's `exports` map can expose explicit subpaths and conditional entry points; it does not itself guarantee tree shaking, chunking, or identical resolver behavior in every tool. [Package entry points](https://nodejs.org/api/packages.html#package-entry-points).

Keep internal implementation files private and test the public imports a consumer actually uses. Use framework/platform conditions only when the supported consumer toolchain resolves them correctly. Preserve relevant boundary directives through the build. Include required styles, declarations, assets, and peer-dependency expectations in the published contract.

Barrel files are a tradeoff: a small, side-effect-free public index can be convenient. A broad index that mixes server code, browser initialization, native dependencies, and styles can create unwanted reachability or invalid runtime imports. Choose boundaries from the dependency graph and measured output, rather than banning all indexes or assuming every re-export is free.

## Keep side-effect metadata truthful

ES modules and analyzable exports help capable bundlers remove unused code. Top-level initialization and imported styles have different retention needs. Do not set `sideEffects: false` blindly: a consumer bundler may discard CSS that is imported only for its effects. A package with CSS effects can need metadata such as `"sideEffects": ["**/*.css"]`, plus any actual initialization modules. Patterns must match the files that ship, and metadata semantics depend on the consumer's toolchain. [webpack tree shaking and CSS retention](https://webpack.js.org/guides/tree-shaking/).

Avoid broad automatic registration when individual component imports meet the consumer's needs. Keep optional heavy dependencies behind the appropriate entry point and lifetime. Audit the production build rather than inferring elimination from source syntax.

## Verify in a clean consumer

For package changes, test the actual packed artifact rather than importing a local source path that bypasses package rules. In a JavaScript package, a tarball produced by the project's pack command is a useful fixture; the package manager and exact command follow the repository's conventions.

Check that:

- Public entry points resolve with only their documented dependencies and runtime.
- Importing one component does not unintentionally include unrelated adapters or heavy features.
- Required CSS, assets, declarations, and boundary markers survive the published build.
- Optional modules load and recover from failure without breaking focus, content, or application state.
- Server imports do not require browser globals, and browser/native entry points do not expose server-only dependencies.
- Initial and deferred production costs are compared with the same environment, content, cache conditions, and acceptance criteria.

Record entry points, versions, generated artifacts, checks, and known gaps in the handoff. Folder structure makes these boundaries easier to maintain; production evidence establishes their effect.
