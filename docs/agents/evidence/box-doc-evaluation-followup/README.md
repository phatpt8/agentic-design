# Follow-up: three documentation-only Box attempts

**Result:** All three generated a component and customizable breakpoint CSS that passed the selected independent rendering checks. Only attempt A provided all setup needed for its copyable TypeScript example in the evaluator's clean strict fixture. Attempts B and C omitted the CSS import declaration from their handoffs; their component-only type checks passed, but the documented example produced TS2882 in that fixture.

This is an exploratory sample of three independent agent sessions using the same inherited model configuration, not a comparison of different models or a statistically meaningful success rate. The original one-agent attempt is recorded [separately](../box-doc-evaluation/README.md).

## Task and conditions

- Each agent received the same standalone React TypeScript Box task as the original: use `docs/foundation/`, `docs/accessibility/`, and `docs/components/` as source; do not inspect application implementations, examples, or tests; supply Box source, CSS, instructions, and document ambiguities. The follow-up explicitly permitted checking its own output using installed tools and delivering additional files. This permission differs from the original prompt, so results cannot isolate the effect of documentation alone.
- Agents ran concurrently in separate output directories and did not receive each other's conversation history. The restriction on source access was an instruction, not a sandbox boundary. All used the same inherited model; exact model settings, token/cost data, retrieval logs, and per-attempt duration are unavailable.
- Source base: `c4b3d51edde2010a18bef42fafb8e49d09facc09` plus uncommitted documentation changes. The guide at dispatch had SHA-256 `fa24e1115d2689cb4d8571c140698e539577440915858327209ae51c7ff24384`; linked Box and layout index hashes were `d4232700dcdc1548766579cb64eb9ccc49d3fe51bfd452ac003bc1fe392ab12c` and `564909d028d03e29994b774b0141da4ea8f072b191a2bf6273fb600577b65683`, respectively.
- Evaluator environment: React 19.3.1, React types 19.3.4, TypeScript 7.1.2, esbuild, and installed Chrome in headless mode. The same strict TypeScript configuration and browser fixture were applied to every attempt. Results describe those versions, not all environments.
- Attempts: 3 completed, 0 blocked or cancelled; each produced source, CSS, a breakpoint generator, and a README. Attempts A and B used CSS templates; C generated CSS directly. No evaluator fixes were applied to delivered artifacts. The [artifact manifest](artifact-manifest.json) records their SHA-256 hashes. Artifacts are experimental, not released components.

## Comparison

| Check | A | B | C |
| --- | --- | --- | --- |
| Standalone component and representative valid/invalid prop/ref examples compile under strict TypeScript | Pass | Pass | Pass |
| Copyable usage including CSS import compiles with handoff instructions in a clean fixture | Pass: handoff explains CSS declaration | Fail: missing declaration, TS2882 | Fail: missing declaration, TS2882 |
| React-rendered semantic section, label, themed values, default responsive transition, inline-axis precedence, nested reset, ordinary `hidden` | Pass | Pass | Pass |
| Regenerated CSS at a custom `md` of 1050px: 1049px uses base and 1050px uses `md` | Pass | Pass | Pass |
| Agent's own reported browser and non-default breakpoint checks | Not run | Run | Not run |
| Other browsers, complete no-JavaScript integration, assistive technology, zoom and forced colors | Not established | Not established | Not established |

For the rendering check, an evaluator-owned React fixture used `<Box as="section">`, a surface token override, spacing override, `paddingInline`, a nested Box, and `hidden` with `display="flex"`. At 800px the themed top padding was 20px; at 1000px it was 24px; inline padding stayed 8px; nested padding was 0; the surface was `rgb(18, 52, 86)`; and the hidden element's computed display was `none`. Each generator was run in a separate copy after changing `md` to 1050, and the same rendered fixture was checked on both sides of that threshold. Server rendering also yielded a labeled semantic `section` and children for each attempt; that alone does not establish a full no-JavaScript integration.

For the copyable-example check, the evaluator imported the delivered local `Box` and `box.css` in a strict `moduleResolution: Bundler` TypeScript consumer. A's instructions explicitly supply `declare module '*.css';` when needed, so that declaration was included for A. Neither B nor C supplied or required one, so neither was added for their check. B and C can be made to compile with that declaration or an existing bundler-provided equivalent. The result is a missing handoff prerequisite, not proof their Box source is invalid.

## Interpretation and follow-up

The guide's token defaults and complete breakpoint-generation mechanism were reflected in all three outputs, unlike the first attempt. With one earlier sample and an added permission to run tests in this round, this observation does not prove that the documentation caused the improvement. Two handoffs still omitted a prerequisite for the exact example, even though the guide mentioned it. After this run, the guide was clarified to require the declaration or an explicit equivalent whenever the copyable example imports CSS, and to require checking the exact example. The post-run guide has SHA-256 `aa88ffc5eeb0e5e31621db40afac4b3ec5eda5c8fe8857aa0b083c5bf03dd5a7`; these agents did not receive that clarification.

The agents also identified an unresolved contract boundary: whether `as` should accept custom React components in addition to intrinsic HTML elements, and what happens when consumer styles conflict. B's type accepts custom components and its handoff places them outside the documented contract. A and C restrict their public types. This comparison does not resolve that API decision. A and C clearly disclosed missing browser/custom-breakpoint validation; B reported its own checks but did not check the CSS import in its example.

Further evaluation should use a sandboxed source snapshot, fixed tooling and prompt, repeated independent runs, full generated-consumer checks, and manual accessibility evaluation. Do not treat these results as an accessibility or WCAG conformance claim.
