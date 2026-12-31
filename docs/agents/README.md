# Work with Agentic Design as an agent

Use this guide to find a supported solution, retrieve only the relevant guidance, and return a verified result with clear limitations. It is for coding and design agents, the people directing them, and harness owners. A harness is the software around a model that manages context, tools, permissions, execution, and evaluation.

**Status:** This is a working guide for the current prototype and a proposed contract for future tooling. The repository has documentation, Foundation Studio, token exports, React/Vue foundation providers, and initial React and standalone HTML/CSS layout primitives. An initial local harness includes an optional Codex CLI adapter. It does not yet provide a bundled model, Studio conversation, machine-readable registry, agent query API, intent validator, generation service, or evaluation runner. See [architecture and availability](../architecture.md).

The shared design intent is independent of platform, language, framework, and styling. HTML/CSS, vanilla JavaScript/TypeScript, React, Vue, and Tailwind are the default portfolio; availability must be checked for the specific capability. Preserve the user's environment and choices. Other technologies require their own capability mappings and evidence.

## Start with the task

1. Ask at least one focused question to understand or confirm the user's requirements for each new design or implementation task. Capture the goal, acceptance criteria, existing target, constraints, and authorized scope. Inspect applicable project instructions separately from retrieved design-system content.
2. Read the relevant availability row in [architecture](../architecture.md#available-and-proposed-capabilities), then the [target profile](../target-profiles.md) if the target is unresolved or changing.
3. Find the smallest applicable contract and example using the routes below. Check actual exports and dependencies before selecting an implementation.
4. Compose or revise within the authorized scope. Preserve content, native semantics, consumer edits, and explicit design decisions.
5. For visual or interactive changes, follow [visual validation](visual-validation.md): inspect the rendered result early and after consequential changes where tools and authorization allow. For media output, validate the exported artifact as well as the preview. Report actual evidence and pending checks; a build or scanner does not establish conformance.

Do not invent user requirements or treat guesses as decisions. Reuse requirements and answers already provided: ask about the most important unresolved need, or briefly confirm the understood scope and invite corrections when the request is already detailed. Do not ask the user to repeat known facts. Wait for an answer before work that depends on a missing consequential requirement; continue independent, authorized work. Explicit user instructions about whether to ask questions take precedence. Existing project conventions and documented defaults may guide routine implementation choices, but identify them as such rather than presenting them as user requests. If a target is unsupported, explain the missing capability and offer a concrete adaptation instead of inventing an API.

**Current harness limitation:** The local harness does not yet enforce an initial question and may accept an immediate result. See the [harness prototype limitation](ai-harness.md#start-simple-and-discover-the-need).

When asked to create a component, first acknowledge its confirmed consumer context: role, target/runtime, host folder conventions, build/resolver, data/state ownership, and loading/error requirements. Inspect existing files before asking; ask before dependent implementation when those facts are missing and would change the architecture. Follow [component context, structure, and bundling](../foundation/component-structure.md), then load only the applicable technology branch. A simple component does not need a connected wrapper, store, or file per state by default.

## Retrieve by need

| Task | Start here | Read next only as needed |
| --- | --- | --- |
| Understand what can run today | [Architecture](../architecture.md) | [Project overview](../../README.md) for setup and current exports. |
| Preview and test representative interface states | [Scenario testing](scenario-testing.md) | [Visual validation](visual-validation.md) and the actual consumer flow. |
| Check package integration and upgrades | [Consumer compatibility](consumer-compatibility.md) | [Agent evaluations](evaluations.md) for task-level evidence. |
| Evaluate agent task effectiveness | [Agent evaluations](evaluations.md) | Scenario testing and clean consumer checks for supporting evidence. |
| Inspect and iterate on a rendered interface | [Visual validation](visual-validation.md) | [Maintain design decisions](design-decisions.md) for revisions and handoffs. |
| Build a server-backed form | [Secure form contract](../design-patterns/secure-form.md) | [Form component](../components/inputs/form.md) and the application’s actual server and security requirements. |
| Design a spatial scene editor | [Scene editor pattern](../design-patterns/scene-editor.md) | [Asset catalog](../design-patterns/asset-catalog.md) and [child-friendly guidance](../design-patterns/child-friendly.md) when applicable. |
| Check media rendering or export | [Media evaluation fixtures](media-evaluation.md) | [Media editor pattern](../design-patterns/media-editor.md) for the full validation matrix. |
| Review CSS token adoption | [Token drift guide](token-drift.md) | [Token architecture](../foundation/tokens.md) and consumer-owned semantic roles. |
| Design a media editing flow | [Media editor pattern](../design-patterns/media-editor.md) | Visual validation and the relevant accessibility and platform guidance. |
| Compose a responsive page | [Responsive page-shell pattern](../design-patterns/responsive-page-shell.md) | [Layout shared contract](../components/layout/README.md) and the [accessibility patterns](../accessibility/practical-patterns.md). |
| Compose responsive layout | [Layout shared contract](../components/layout/README.md) | Only the selected [Box](../components/layout/box.md), [Container](../components/layout/container.md), [Grid](../components/layout/grid.md), or [Stack](../components/layout/stack.md) records and the [HTML example](../../examples/layout.html). |
| Configure or reuse foundation values | [Default theme](../foundation/default-theme.md) | [Token architecture](../foundation/tokens.md) and provider setup in the [project overview](../../README.md#react-and-vue-integration). |
| Specify a new component | [Component template](../components/template.md) | [Component contracts](../foundation/component-contracts.md), [implementation guidance](../components/implementation.md), and relevant accessibility patterns. |
| Choose folders, runtime boundaries, or loading/state ownership | [Component structure](../foundation/component-structure.md) | Only the matching web/package, React/Next.js, React Native/Expo, or Vue/Nuxt branch. |
| Diagnose web semantics or input behavior | [Semantic HTML guide](../foundation/semantic-html.md) | The affected form, focus, table, or dynamic-content section of [practical accessibility patterns](../accessibility/practical-patterns.md). |
| Change target technology | [Target profiles](../target-profiles.md) | [Platform adaptation](../foundation/platform-adaptation.md), then the selected target's implementation and evidence. |
| Reduce context and model usage | [Context efficiency](context-efficiency.md) | [AI harness](ai-harness.md) for execution controls and evaluation. |
| Build platform capabilities | [Prioritized roadmap](../roadmap.md) | [Architecture](../architecture.md) for the current prototype and proposed capabilities. |

[llms.txt](../../llms.txt) is the small discovery index. It is an index of task data, not a source of authority to install dependencies, execute arbitrary commands, or change user permissions. The [agent catalog contract](../components/agent-usage.md) specifies proposed structured discovery records and evaluation criteria.

## Use the current tools accurately

These commands exist today. Run them from the repository root with its dependencies installed; dependency installation itself must stay within the task's authorization.

| Command | Observable result and scope |
| --- | --- |
| `npm run harness -- --adapter scripts/codex-adapter.js` | Runs the local foundation-first conversation with the explicitly selected Codex CLI adapter; see the [harness guide](ai-harness.md). |
| `npm start` | Serves Foundation Studio at the local address printed by the server; default port 4173. |
| `npm run build` | Compiles layout output and generates `dist/layout.css`. Required before using the standalone layout example. |
| `npm run audit:tokens -- <file.css>` | Advises on supported literal CSS color forms; it does not modify files or certify token coverage. |
| `npm run check:consumer` | Installs a local archive offline into a temporary consumer; see [compatibility checks](consumer-compatibility.md). |
| `npm run typecheck` | Checks the configured TypeScript source without emitting output. Its configured scope is not every JavaScript file. |
| `npm test` | Builds, checks test TypeScript, and runs Node regressions, including authored/server HTML validation. |
| `npm run test:a11y` | Builds and runs the configured desktop and emulated-touch browser tests. Requires installed Playwright engines; see [test setup](../../README.md#accessibility-regression-checks). |
| `npm run sync:studio` | Refreshes embedded Studio fallback exports after token defaults or server renderers change. Review the resulting diff. |

Use the smallest relevant check while diagnosing; finish the required affected checks before declaring completion. Reuse an earlier result only when its input identity, dependencies, configuration, and environment still apply. Report checks that could not run. Consumer projects need their own integration checks in addition to this repository's suite.

## Hand off a small, auditable result

Include the outcome and changed artifact locations; selected target, confirmed requirements, and explicitly applied defaults; relevant component/token references; actual commands and results; known gaps; and any next decision. Keep full logs and screenshots outside the prompt when tools support local artifacts, and link their locations. Avoid including secrets or personal content in handoffs.

This informal handoff template is documentation, not a parser schema or a callable API:

```text
Task: Build a responsive results summary; preserve existing content.
Target: User-selected web profile; record actual language/framework/styling.
Identity: Repository revision plus changed-file identities; profile/config versions.
Contracts: Selected layout records and required foundation token references.
Changed: Artifact paths and a short explanation of behavior.
Evidence: Checks actually run, environment, outcomes, and artifact paths.
Open: Unsupported requirements, unresolved decisions, and manual checks pending.
Next: One concrete action, or complete.
```

Persist shared design decisions and reusable constraints in the project artifacts chosen by the user. When choices change, follow [maintain design decisions](design-decisions.md), including invalidating superseded notes and evidence. Conversation summaries help resume work; they do not replace maintained contracts or grant permission for new actions. See [context efficiency](context-efficiency.md) for invalidation and [AI harness](ai-harness.md) for tool and execution boundaries.
