# Agentic Design

Describe the interface you need, refine its design decisions with an agent, and carry those decisions into your product. Agentic Design brings together design foundations, component contracts, and practical guidance for building consistent, accessible interfaces.

The core describes **intent**: user goals, content, behavior, accessibility, and design decisions. A separate target profile selects the platform, language, framework, and styling. HTML, CSS, vanilla JavaScript/TypeScript, React, Vue, and Tailwind are the default delivery direction; other technologies can be selected as needs evolve.

**Today, this repository is a local prototype.** You can run Foundation Studio, export foundation values and theme settings, apply them through React/Vue providers, and use initial React or standalone HTML/CSS layout primitives. An initial local AI workflow includes an optional Codex CLI adapter. The shared intent model, structured registry, Studio-integrated harness, and generators are proposed work. See the [availability inventory](docs/architecture.md#available-and-proposed-capabilities).

## License

Agentic Design is available under the [MIT License](LICENSE).

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for development, component naming, and verification guidance.

## Get started

You need a local checkout, **Node.js 24.8 or newer within Node 24**, and npm. Recorded validation used Node **24.22.2**; a broader supported-version matrix remains to be established.

From the repository root:

```sh
npm ci
npm start
```

The server prints:

```text
Foundation Studio: http://127.0.0.1:4173
```

Open [Foundation Studio](http://127.0.0.1:4173) in your browser. To make your first export:

1. Choose a foundation category, such as **Color palette** or **Spacing & shape**.
2. Select a preset, or choose **Custom** and enter a value. Review the preview and any validation feedback.
3. Download **Tokens JSON** for the editable foundation values, or **CSS** for generated `--ad-*` custom properties.
4. Save the export in your consuming project. It is a snapshot you can review and version alongside your application.

You now have a foundation export you can inspect and reuse. Continue with [an agent](#working-with-agents), [plain HTML/CSS](#use-the-layout-primitives), or [React/Vue](#react-and-vue-integration). Stop the local server with **Ctrl+C** when finished.

## Working with agents

The initial local AI workflow can ask focused questions and return copyable web code using your signed-in Codex CLI:

```sh
npm run harness -- --adapter scripts/codex-adapter.js
```

The adapter requires Codex on your PATH and an existing sign-in. It sends the goal, answers, and foundation context to the service used by Codex. It starts a fresh, ephemeral, read-only session per turn and ignores user configuration to avoid starting unrelated integrations; custom model and provider settings in that configuration are therefore not applied. The harness displays foundation variables alongside the generated CSS; it does not execute or check the code. See the [harness guide](docs/agents/ai-harness.md) for the adapter contract, optional JSON overrides, and limitations.

Use your existing coding agent with access to this repository and the consuming project. Start with [llms.txt](llms.txt) and the [agent guide](docs/agents/README.md), then retrieve only the contracts relevant to the task. Studio currently provides controls and exports; conversation happens in your chosen agent tool.

Here is a starting prompt you can adapt:

```text
Use Agentic Design to help me with [describe your goal].

Start with llms.txt and the relevant foundation and component guidance.
Consider my existing context and choices, and ask a focused question to
understand or confirm my requirements before generating a solution. Do not
invent requirements. Start with the simplest suitable solution.
Use my foundation values if provided; otherwise identify the defaults used.
Report the result, checks performed, and any remaining limitations.
```

Describe the outcome and constraints before prescribing implementation details. For a useful handoff, ask for the selected target, component/token references, checks actually run, and unresolved decisions. A default target is a starting choice; it does not mean every component exists for that target.

For lower model usage, follow [context efficiency](docs/agents/context-efficiency.md): retrieve a small index, selected contracts, one relevant example, and affected validation guidance. Keep a compact working brief with source identities so decisions and evidence can be reused safely. **Design tokens** name design decisions; **model tokens** measure AI input/output usage.

## Use the layout primitives

The initial catalog contains four primitives for **React and standalone HTML/CSS**:

| Primitive | Use it for |
| --- | --- |
| [Box](docs/components/layout/box.md) | A semantic wrapper with spacing, surface, and shape utilities. |
| [Container](docs/components/layout/container.md) | Content width and responsive gutters. |
| [Grid](docs/components/layout/grid.md) | Equal-column responsive layouts. |
| [Stack](docs/components/layout/stack.md) | One-dimensional rows or columns. |

Build the stylesheet before trying the standalone example:

```sh
npm run build
```

Open [examples/layout.html](examples/layout.html) in your browser, then resize the viewport: the two content sections stack at narrow widths and form two columns at the default medium breakpoint. This example uses generated `dist/layout.css` and requires no runtime JavaScript. The Studio server serves its own files; it does not serve this example route.

For a plain HTML project, copy the example and generated stylesheet, adjusting the stylesheet path. For React, import from `agentic-design/layout` and include `agentic-design/layout.css`. The [layout guide](docs/components/layout/README.md) documents setup, supported values, semantics, and custom breakpoints. Vue layout components and dedicated Tailwind integration remain future work.

## Use the native inputs

The initial `Button`, `Label`, `Textarea`, `TextField`, `Checkbox`, `Radio`, and `Select` React wrappers are exported from `agentic-design/inputs` after `npm run build`. They render native controls without styles or managed state. Supply labels, unique IDs, radio-group legends, form behavior, and error handling in your application. See the [input guide](docs/components/inputs/README.md) for a React example and [examples/inputs.html](examples/inputs.html) for plain HTML without JavaScript. The example form needs a real server endpoint before submission.

## Text and links

Use native HTML for text and navigation; see [examples/content.html](examples/content.html). Optional unstyled React `Text` and `Link` wrappers are exported from `agentic-design/content` after `npm run build`. The [Text](docs/components/content/text.md) and [Link](docs/components/content/link.md) guides describe their strict TypeScript APIs and semantics.

## Badges and messages

Use native HTML for labels and messages; see [examples/feedback.html](examples/feedback.html). Optional unstyled React `Badge` and `Alert` wrappers are exported from `agentic-design/content` and `agentic-design/feedback`, respectively. Alert is static unless a live-region role is explicitly selected. See the [Badge](docs/components/content/badge.md) and [Alert](docs/components/feedback/alert.md) guides for their APIs and examples.

## Icons and dividers

Use native SVG and `<hr>` directly; see [examples/icons-divider.html](examples/icons-divider.html). Optional unstyled React `Icon` and `Divider` wrappers are exported from `agentic-design/content`. The Icon wrapper accepts consumer-supplied artwork; it does not bundle an icon set. See the [Icon](docs/components/content/icon.md) and [Divider](docs/components/content/divider.md) guides for APIs and examples.

## Avatars and loading indicators

Use native images and HTML/CSS for an avatar and loading message; see [examples/avatar-spinner.html](examples/avatar-spinner.html). Optional React `Avatar` and `Spinner` wrappers are exported from `agentic-design/content` and `agentic-design/feedback`. Spinner's optional `agentic-design/feedback.css` stylesheet respects reduced motion. See the [Avatar](docs/components/content/avatar.md) and [Spinner](docs/components/feedback/spinner.md) guides for APIs and examples.

## Progress and placeholders

Use native `<progress>` and a decorative placeholder with visible loading text; see [examples/progress-skeleton.html](examples/progress-skeleton.html). Optional React `Progress` and `Skeleton` wrappers are exported from `agentic-design/feedback`. Skeleton's optional styling is included in `agentic-design/feedback.css`. See the [Progress](docs/components/feedback/progress.md) and [Skeleton](docs/components/feedback/skeleton.md) guides for APIs and examples.

## Lists, tables, and pagination

Use native HTML for lists, tables, and page links; see [examples/collections.html](examples/collections.html). Optional React wrappers are exported from `agentic-design/collections`, and URL-based `Pagination` is exported from `agentic-design/navigation`. The caller provides page data and working URLs. See the [List](docs/components/collections/list.md), [Table](docs/components/collections/table.md), and [Pagination](docs/components/navigation/pagination.md) guides.

For measured large-list needs, an optional [virtualized list](docs/components/collections/virtual-list.md) integration uses `react-virtualized`. Its full native list is the default and no-JavaScript fallback; users can explicitly switch views. Review its accessibility and initial-render limitations before use.

## Documentation components

Native HTML and React components from `agentic-design/docs` support documentation content, code input, reference tables, and previews. See [documentation components](docs/components/docs/README.md) and [examples/docs-components.html](examples/docs-components.html). Sandbox offers a trusted static preview and an HTML/CSS-only live preview; neither executes scripts or provides a complete isolation boundary for untrusted content.

## React and Vue integration

The package is private and is currently consumed through a local workspace or local dependency. Build this repository before using its layout exports, make it available to your application as `agentic-design`, and install the relevant framework as a peer dependency. Public npm installation is not an available distribution path.

For example, if your application and this checkout are sibling directories, run this from your application root:

```sh
npm install ../agentic-design
```

Adjust the path for your checkout. The command adds a local dependency; keep that checkout and its generated layout files available while developing.

Both `agentic-design/react` and `agentic-design/vue` export `FoundationProvider`, `foundationVariables`, and `defaultTheme`. The provider applies CSS custom properties to a subtree; your styles or components consume those variables.

For a React application with JSON imports enabled, place the exported `foundation.tokens.json` beside this component:

```jsx
import { FoundationProvider } from 'agentic-design/react';
import tokens from './foundation.tokens.json';

export function ProjectSummary() {
  return (
    <FoundationProvider tokens={tokens} as="section" aria-labelledby="summary-title">
      <h2 id="summary-title" style={{ color: 'var(--ad-color-text)' }}>
        Project summary
      </h2>
    </FoundationProvider>
  );
}
```

The heading uses the exported text color. In Vue, the same data works with the Vue provider in a single-file-component setup that supports JSON imports:

```vue
<script setup>
import { FoundationProvider } from 'agentic-design/vue';
import tokens from './foundation.tokens.json';
</script>

<template>
  <FoundationProvider :tokens="tokens" as="section" aria-labelledby="summary-title">
    <h2 id="summary-title" style="color: var(--ad-color-text)">Project summary</h2>
  </FoundationProvider>
</template>
```

Each provider defaults to a `div`; `as` changes its wrapper element. Choose heading levels appropriate to the surrounding page and unique IDs when repeating the example. CSS variables inherit through the provider subtree. Mapping those variables to another library's theme API or semantic token names requires an integration layer.

If you also export theme JSON, pass it through the provider's `theme` prop. `foundationVariables(tokens, theme)` returns the same variables as a JavaScript object for direct integration. Missing or invalid values normalize to defaults; inspect submitted values and validation feedback when a result differs from your intent. The current JSON contract is project-specific and is not a DTCG-format export.

## Foundation Studio

Foundation values and theme settings have different persistence behavior:

| Editor | With JavaScript | Without JavaScript |
| --- | --- | --- |
| Foundation values | Valid changes are stored in the current browser when storage is available; foundation colors update the Studio palette. | Submit to the local server to update the palette and downloads for the current response. Values are not saved between visits. |
| Theme settings | Submit to the local server; configured values last for the current response. | The same server-rendered submission and response behavior. |

Export JSON to share values with a team; browser storage is local to that browser. Reset restores the initial foundation values. Exports are snapshots, and the controls cover a small initial token set. Opening `index.html` directly still exposes default content and downloads without JavaScript; use the local server for editing.

Studio reports text/surface and muted/surface contrast ratios for review. The default muted text color changed from `#758078` to `#68746b`; previously saved or custom colors are not silently migrated. Check actual foreground/background pairs in the finished interface.

## Configuring the default theme

Theme settings appear in the relevant foundation categories. Choose presets or custom spacing, radius, layer order, breakpoints, and hover/focus effects, then submit to review and download theme JSON or CSS. Scale values and breakpoints must increase; layer order must remain surface, modal, notification. Shadow fields accept one CSS shadow each; focus outline uses a CSS outline.

Theme CSS contains the **default base foundation values plus the configured theme**. The separate foundation editor exports its current flat values. To combine both configurations in code, pass foundation JSON as `tokens` and theme JSON as `theme`, or call `foundationVariables(tokens, theme)`.

Token keys such as `--ad-space-4` remain stable when their values change. Breakpoint variables are reference values: they cannot change media-query thresholds on their own. Custom layouts must generate CSS with actual breakpoint values and use the same configuration in the provider. See [default theme](docs/foundation/default-theme.md) and [layout theming](docs/components/layout/README.md#installation-and-theming).

## How the project fits together

The shared concept keeps interface intent separate from implementation choices:

```mermaid
flowchart LR
    U["User goal, content and constraints"] --> I["Shared design intent"]
    U --> T["Selected target profile"]
    I --> V["Validate and review"]
    T --> V
    V --> A["Selected adapter or generator"]
    A --> O["Artifacts, checks and integration"]
```

This diagram describes the proposed platform. Today's runtime consists of Studio, token exports, providers, and initial layout implementations. The [architecture](docs/architecture.md) separates implemented and proposed capabilities; the [prioritized roadmap](docs/roadmap.md) defines the first complete workflow and its acceptance gates.

## Accessibility regression checks

The project targets WCAG 2.2 AA and records current evaluation limits. Generated values and layout primitives still need assessment in the consuming product. Review the [accessibility standard](docs/accessibility/README.md), [practical patterns](docs/accessibility/practical-patterns.md), and [semantic HTML guide](docs/foundation/semantic-html.md) when composing interfaces.

For repository changes, run the checks relevant to the affected behavior:

```sh
npm run typecheck
npm test
```

These check configured TypeScript source, build output, and Node regressions, including authored/server HTML validation. Install Playwright engines before the browser suite:

```sh
npx playwright install chromium firefox webkit
npm run test:a11y
```

The browser suite covers selected Studio and component states in Chromium, Firefox, WebKit, and portrait/landscape touch profiles. Checks include focus, forms, export recovery, JavaScript-disabled behavior, DOM/ARIA relationships, hidden/inert behavior, logical layout axes, and axe scans. React/Vue fixtures also check native semantics, events, disabled behavior, and focus refs where supported. Passing these checks does not establish full WCAG conformance or screen-reader compatibility.

<details>
<summary>Browser setup and contributor details</summary>

CI hosts may need `npx playwright install --with-deps chromium firefox webkit`. To use installed Chrome for desktop Chromium, run `PLAYWRIGHT_CHANNEL=chrome npm run test:a11y -- --project=desktop-chromium`. On macOS, if Firefox cannot locate its profile folder, set `A11Y_FIREFOX_APP_DATA` to a new temporary directory before running the browser suite. See [conformance and evaluation](docs/accessibility/conformance.md) for remaining manual evaluation.

The suite starts local servers on ports **4381** and **4382**. Concurrent runs can override `A11Y_STUDIO_PORT`, `A11Y_FIXTURE_PORT`, `A11Y_OUTPUT_DIR`, and `A11Y_REPORT_DIR`. Reports and failure traces are ignored local outputs in `playwright-report/` and `test-results/`.

Run `npm run sync:studio` after changing token defaults or server renderers, then review the refreshed embedded fallback exports. Use the [maintenance playbook](docs/accessibility/maintenance.md) to record affected checks and manual evaluation.

</details>

## Troubleshooting

| Symptom | Check or next step |
| --- | --- |
| Studio cannot start because its port is busy | Stop the other process or run `STUDIO_PORT=4174 npm start` in a POSIX-compatible shell, then use the printed address. |
| The standalone layout example has no layout styles | Run `npm run build` and confirm its stylesheet resolves to `dist/layout.css`. |
| A custom breakpoint variable has no effect | Generate replacement layout CSS with actual breakpoint values; changing CSS variables alone does not rewrite media queries. |
| A value is missing after reopening Studio | Check the persistence table above and browser storage availability. Export values you need to retain. |
| An agent suggests an unavailable component or target | Verify the availability inventory and actual exports; revise the approach without assuming that default portfolio means implemented support. |
| Browser tests fail before a page opens | Install the engines and inspect the environment failure. Check the audit's Firefox guidance when applicable; report unavailable coverage accurately. |

## Find the next guide

| Your task | Guide |
| --- | --- |
| Choose or change technology | [Target profiles](docs/target-profiles.md) |
| Understand design decisions and token roles | [Foundations](docs/foundation/README.md) |
| Specify a reusable component | [Component standards](docs/components/README.md) and [contract template](docs/components/template.md) |
| Compose a complete task | [Design patterns](docs/design-patterns/README.md), including the draft responsive page-shell pattern |
| Make agents use less context | [Context and model-token efficiency](docs/agents/context-efficiency.md) |
| Build agent orchestration | [AI harness](docs/agents/ai-harness.md) |
| Measure agent success and cost | [Agent evaluations](docs/agents/evaluations.md) |
| Plan the next platform milestone | [Prioritized roadmap](docs/roadmap.md) |


## Published Studio

The [Foundation Studio](https://phatpt8.github.io/agentic-design/) is built with Gatsby and deployed to GitHub Pages from `main`. Use Node.js 22.18 or newer (below 26). Run `npm run build:studio` to build the static site into `studio/public`; the `/agentic-design/` path prefix is required for repository hosting. The existing `npm start` server continues to support local no-JavaScript form submission.

`npm run check:parcel` checks the Parcel core/cache and plugin resolutions that
Gatsby actually loads, including its delegated namer. Both Studio build and
development commands run it first. The scoped Parcel overrides keep this pipeline
at 2.16.4 while preserving the [reporter security fix](https://github.com/advisories/GHSA-qm9p-f9j5-w83w).
Update the pipeline together and validate `npm ci`; Parcel internals can have
independent version numbers. The regressions also compile and load a typed
Gatsby config so a successful build cannot hide a compiler diagnostic.

After building and serving the static output under `/agentic-design/`, run
`node scripts/check-studio-pages.js <preview-url>` to exercise configuration,
downloads, accessibility checks, and JavaScript-disabled defaults. Set
`STUDIO_BROWSER=firefox` or `STUDIO_BROWSER=webkit` to repeat in those engines;
Chromium is the default. Install the selected Playwright engines first. On macOS,
Firefox can use the same `A11Y_FIREFOX_APP_DATA` isolation described above.

Open the **Component library** from Studio to browse categories and read component documents, examples, APIs, and AI prompts. The category and component selectors use JavaScript; the category links work without it.

GitHub Pages cannot process form submissions. On the published site, editing and exporting custom values requires JavaScript; with JavaScript disabled, the Studio still shows its documentation, examples, and downloadable default tokens. Theme settings and base foundation settings have separate exports. The component library and generated code do not depend on Gatsby.
