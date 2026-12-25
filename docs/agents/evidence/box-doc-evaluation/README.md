# Exploratory agent evaluation: standalone React Box

**Outcome: failed the copy-and-use acceptance gate.** One documentation-only agent produced a promising partial implementation, but the delivered setup did not compile in the strict TypeScript fixture without an additional CSS module declaration, and the deliverable did not provide a way to generate styles for customized breakpoints. This is one exploratory attempt, not a model comparison or a success-rate benchmark.

## Task and conditions

- Task: generate a copy-and-paste-ready standalone React TypeScript Box and CSS from the component and foundation contracts, then report ambiguities.
- Source: repository commit `c4b3d51edde2010a18bef42fafb8e49d09facc09`; the only unrelated working-tree change at dispatch was `docs/accessibility/studio-audit.md`. The agent was instructed to read only `docs/foundation/`, `docs/accessibility/`, and `docs/components/`, and not implementation, examples, or tests. Compliance is based on the delegated task and agent report; this is not a sandbox-enforced isolation boundary.
- Target: browser, React, strict TypeScript, standalone local source and CSS. Dependencies available to the evaluator: React 19.3.1, TypeScript 7.1.2, and the repository's installed Chrome and build tools.
- Attempts: 1 completed. No agent repair attempt was requested. Model provider/settings, token usage, tool-call counts, latency, and cost are unavailable in this record.
- Artifacts: [Box.tsx](Box.tsx) (SHA-256 `8882489acf65815255b02d5c020cb98123bf59b3b047fbca6cd7ed8acc85e947`) and [box.css](box.css) (SHA-256 `9c229bb033a9119f337c84dd52cfab1c0db2728288df5c08e4a69e76e91dd257`). These are an uncorrected experiment, not supported library releases.

## Acceptance observations

| Check | Result and boundary |
| --- | --- |
| Strict TypeScript copy-and-use | **Failed initially.** With `strict`, `moduleResolution: Bundler`, TypeScript 7.1.2, React types, and no ambient CSS declaration, the side-effect CSS import produced TS2882. Adding `declare module '*.css';` to the evaluator fixture allowed the code and representative valid/invalid prop and ref typing assertions to compile. Projects with existing CSS declarations may not encounter this issue. |
| Configurable breakpoints | **Failed.** The artifact hardcodes the default media-query thresholds and contains no build-time or runtime mechanism to regenerate them for configured breakpoints. Its handoff says regeneration is required, but supplies no procedure or implementation. The shared contract requires generated media queries from the actual configured breakpoint values. |
| Native markup | Server rendering a section with an accessible label produced a `section` with its label, children, and expected responsive class names. This is one case, not a full native-prop/ref interoperability matrix. |
| CSS values and nesting | In Chrome, a static markup fixture using the generated classes resolved a themed 16 token to 20px below `md`, changed block padding to 24px at `md`, retained 8px inline padding, used the selected surface color, reset nested Box padding to zero, and kept ordinary `hidden` out of layout. The static CSS check was not a full end-to-end React hydration or no-JavaScript test. |
| Accessibility | The generated contract avoids an added role and uses the selected semantic element. Automated checks above do not establish component or page conformance; keyboard, assistive-technology, forced-color, real zoom, RTL, and broader browser checks remain outstanding. |

## Documentation and handoff findings

1. The standalone deliverable requirements say to identify dependencies and verify isolated examples, but do not give a TypeScript CSS-import setup example. The agent omitted that prerequisite and did not verify the artifact. Add an explicit target-specific checklist and a minimal strict-TypeScript consumer example; account for bundlers that already provide CSS declarations.
2. The layout rules require custom breakpoint CSS generation and document `createLayoutCss` for the shipped package, but the task requested a standalone implementation and restricted implementation-code access. The generated code acknowledged the requirement without meeting it. Document a copyable, independently verifiable breakpoint-generation approach, or explicitly limit a standalone example to default breakpoints and prevent it being presented as supporting customized themes.
3. The agent reported uncertainty around exact fallbacks. The component contract requires implementations to document fallback behavior, while default scales are spread across the foundation and layout documents. A compact, target-specific token-to-fallback table linked from the component contract would reduce interpretation work. Validate intended surface fallback with the maintainers before treating an inferred value as normative.
4. A single successful-looking snippet cannot demonstrate generated-code readiness. Require the agent to execute compilation and representative rendering checks on its actual output, report the exact setup and failures, and distinguish implemented functionality from instructions for future work.

Next evaluation: repeat the same task and acceptance checks after improving the documentation, with fixed source identities, independent attempts, retained artifacts, and an isolated consumer fixture. Do not compare success rates or rank models from this single attempt.
