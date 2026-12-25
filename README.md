# Agentic Design

Agentic Design is a technology- and language-independent concept for discussing interface intent with an agent, refining design decisions, and producing artifacts suited to the user's needs. The shared model describes goals, content, behavior, accessibility, and design intent; selected adapters translate that intent into a technology stack. The current implementation is a starting point, not the boundary of the concept.

The default delivery portfolio is HTML, CSS, vanilla JavaScript/TypeScript, and common technologies React, Vue, and Tailwind. Other languages and technologies can be selected as needs evolve. See [target profiles](docs/target-profiles.md) for selection and change rules, and the [foundation documentation](docs/foundation/README.md) for shared design principles.

## Architecture and availability

The [architecture guide](docs/architecture.md) maps current capabilities to their implementation and separates them from proposed generators and shared-model work. For coding agents, use [llms.txt](llms.txt) and the [component discovery guidance](docs/components/agent-usage.md).

The [prioritized roadmap](docs/roadmap.md) turns the research findings into milestones, dependencies, and acceptance criteria. It proposes a first complete settings-form journey after proving discovery and composition with the existing layout primitives. Its workflow diagrams describe planned behavior, not a generator already available in Studio.

## Working with agents

Start with the [agent guide](docs/agents/README.md) for a task-specific reading path and current capabilities. Read [context and model-token efficiency](docs/agents/context-efficiency.md) to retrieve only relevant contracts, reuse versioned evidence, and keep handoffs compact. Here, model tokens measure AI usage; design tokens represent design decisions.

For integration owners, the [proposed AI harness](docs/agents/ai-harness.md) covers orchestration, bounded tools, revision checks, recovery, and artifact ownership. The [agent evaluation guide](docs/agents/evaluations.md) defines how to measure successful task completion alongside cost and latency. These contracts remain independent of model provider, implementation language, framework, and tool transport.

## Conceptual flow

```mermaid
flowchart TD
    U["User needs and existing environment"] --> A["Conversation with agent and optional Studio controls"]
    A --> I["Technology-independent design intent"]
    A --> P
    I --> V["Review intent and target capabilities"]
    P["Selected platform, language, framework and styling"] --> V
    V --> G["Adapter or generator"]
    G --> D["Default web targets: HTML, CSS, JS or TS, React, Vue, Tailwind"]
    G --> O["Other user-selected technologies"]
    D --> E["Review and integrate artifacts"]
    O --> E
```

This graph describes the high-level concept. The shared model, conversation-driven editing, registry, and generators remain proposed. The [current runtime diagram](docs/architecture.md#current-runtime-and-artifact-flow) records the implemented prototype separately; default target support is a product direction rather than a blanket availability claim.

## Platform concept

The [platform concept and roadmap](docs/superpowers/specs/2026-12-23-design-system-platform-design.md) describes the shared design model, Studio workflow, and planned platform generators.

## Components

The [component standards](docs/components/README.md) describe accessible, theme-aware atoms and target implementations. Box, Container, Grid, and Stack are available as initial web primitives; see the [layout guide](docs/components/layout/README.md).

## Semantic web output

The [semantic HTML and browser-tree guide](docs/foundation/semantic-html.md) explains how DOM, CSSOM, rendering, and accessibility representations differ. Use its examples and review checklist to preserve meaning for people, agents, and other machine consumers across browsers and target platforms.

## Design patterns

The [design patterns guide](docs/design-patterns/README.md) describes how reusable solutions shape enterprise interfaces. Its catalog will be populated as patterns are developed.

## Accessibility

The [accessibility standard](docs/accessibility/README.md) defines the WCAG 2.2 AA target, requirements, evaluation responsibilities, and W3C references. Use the [practical patterns](docs/accessibility/practical-patterns.md) for forms, focus, themes, and dynamic content, and the [maintenance playbook](docs/accessibility/maintenance.md) for review checklists, testing, and evidence. It is a draft target and does not claim current conformance.

## Foundation Studio

Run `npm start` and open `http://127.0.0.1:4173` in a browser. Choose a preset for each setting, or choose **Custom** to enter a value, then export either:

- **Tokens JSON:** the editable foundation values consumed by the React and Vue adapters.
- **CSS:** generated `--ad-*` custom properties that can be used by any CSS-based UI library.

With JavaScript enabled, changes are stored in the current browser and the Studio palette updates when foundation colors change. With JavaScript disabled, submitting the foundation form updates the Studio palette in the server response. Without JavaScript, the form submits to the local Studio server and renders updated values and downloads; changes last for the current response and are not saved between visits. Opening `index.html` directly still shows the defaults and download links without JavaScript, but editing requires the local server. Export the JSON and commit it in the consuming project to share it with a team. Reset restores the initial values. Exports represent the current values, not a live connection to the browser. The current controls cover a small initial set of tokens; additional foundation categories and themes remain future work.

## Configuring the default theme

Theme settings appear in the relevant foundation categories and are submitted through the local Studio server with or without JavaScript. Choose presets or custom values for spacing, radius, layer order, breakpoints, and hover and focus effects, then submit to review and download theme JSON or CSS. Values remain in the current response and are not saved between visits. Scale values and breakpoints must increase; layer order must remain surface, modal, notification. Shadow fields accept one CSS shadow each; focus outline must use a CSS outline.

Theme CSS contains the default base foundation values and the configured theme; the separate foundation editor exports its current flat values. To use both sets together, pass the foundation JSON as `tokens` and the theme JSON as `theme` to either framework's `FoundationProvider`, or call `foundationVariables(tokens, theme)`. Token names such as `--ad-space-4` remain stable when their values change. Breakpoint custom properties describe reference values; CSS media queries need actual breakpoint values or build-time substitution.

A conforming experience depends on how generated values are used. Test focus visibility, contrast, keyboard behavior and user preferences in the consuming product.

## React and Vue integration

The package exposes `agentic-design/react` and `agentic-design/vue`. Each exports `FoundationProvider`, `foundationVariables`, and `defaultTheme`. The [default theme](docs/foundation/default-theme.md) describes the initial scales and layers. Install or link this project as a dependency and install the relevant framework as a peer dependency. Import the exported JSON in your application and pass it to the provider's `tokens` prop. The provider renders a `div` by default; its `as` prop changes the wrapper element. CSS custom properties inherit through that subtree, so a UI library can reference them, for example `color: var(--ad-color-text)`.

`foundationVariables(tokens)` returns the same CSS custom properties as a JavaScript object for frameworks or components that need to apply them directly. The adapters normalize missing or invalid values to defaults. The JSON is this project's initial contract, not a DTCG-format export. CSS variables are a foundation interface; integrating a particular library's theme API or semantic token names requires a mapping layer.


## Accessibility regression checks

Run `npm test` for build/type checks and Node regressions, then `npm run test:a11y` for isolated browser checks of Studio and representative component compositions. Install the browser engines with `npx playwright install chromium firefox webkit` (CI may need `npx playwright install --with-deps chromium firefox webkit`). To use installed Chrome for the desktop Chromium project, run `PLAYWRIGHT_CHANNEL=chrome npm run test:a11y -- --project=desktop-chromium`. The full suite includes Chromium, Firefox, WebKit, and portrait/landscape touch profiles. See the audit report for the optional macOS Firefox application-data isolation setting.

The browser suite starts its own local servers on ports 4381 and 4382; keep those ports free. Concurrent runs can override `A11Y_STUDIO_PORT`, `A11Y_FIXTURE_PORT`, `A11Y_OUTPUT_DIR`, and `A11Y_REPORT_DIR`. Run `npm run sync:studio` after changing token defaults or server renderers to refresh embedded fallback exports. It covers keyboard focus, invalid edits and export recovery, JavaScript-disabled forms, error associations, default control boundaries, narrow layouts and visual preferences, plus axe scans of selected rendered states. Semantic checks add DOM/ARIA relationship invariants, named landmarks and scroll regions, native form properties, hidden/inert behavior, and logical layout axes. Node checks also validate authored/server-rendered HTML structure. React/Vue fixtures check semantic output, events, disabled behavior and forwarded focus refs. Browser reports and failure traces are local ignored outputs in `playwright-report/` and `test-results/`.

See the [Studio and component audit](docs/accessibility/studio-audit.md) for scope, fixes, evidence, and remaining manual evaluation. These checks do not establish full WCAG conformance or screen-reader compatibility. The default muted text color changed from `#758078` to `#68746b`; existing saved/custom values remain explicit author choices and are not silently migrated. Studio reports the text/surface and muted/surface ratios for review.
