# Evaluate agents using the design system

**Status:** Proposed evaluation program with exploratory agent tasks. The repository has component, server, type, HTML-validation, and browser tests. It does not yet have an automated agent benchmark runner or comparative model benchmark results.

The [initial documentation-only component attempt](evidence/box-doc-evaluation/README.md) and [three-attempt follow-up](evidence/box-doc-evaluation-followup/README.md) record generated artifacts, checks, and gaps. The exploratory results do not establish a model success rate.

Use this guide to determine whether an agent can discover, compose, verify, and revise interfaces with Agentic Design. An agent's success is an observable task outcome. Passing an existing component test suite provides supporting evidence; it does not establish that an agent can use the library correctly.

## Separate the evidence layers

| Layer | Question | Current or proposed evidence |
| --- | --- | --- |
| Library regressions | Do implemented components and Studio retain their tested behavior? | Existing `npm test`, `npm run typecheck`, and `npm run test:a11y`; see [conformance and evaluation](../accessibility/conformance.md). |
| Agent task evaluation | Can an agent find and use the correct contract with the stated tools and context? | Proposed tasks, generated artifacts, verification results, corrections, and usage records. |
| Harness behavior | Are revision conflicts, cancellation, budgets, untrusted content, and tool outcomes handled correctly? | Proposed deterministic policy tests and adversarial task cases. |
| Consumer experience | Does the completed interface serve its users across the agreed environments? | Target-specific interaction checks, manual accessibility evaluation, content review, and user research as applicable. |

Keep these results separate. In particular, role locators and DOM-derived snapshots are not equivalent to native assistive-technology testing. Do not infer screen-reader usability or WCAG conformance from a successful generated build, screenshot, or scanner result. Follow the [accessibility handoff](../accessibility/maintenance.md#agent-and-generator-handoff).

## Start with tasks the current system can support

Use fixed task definitions with explicit acceptance criteria, a clean consumer fixture, a pinned library identity, and recorded tool access. Choose target-specific checks after the task's intent is defined.

| Stage | Task | Acceptance and expected learning |
| --- | --- | --- |
| Current baseline | Build a responsive results layout using the relevant [layout category](../components/layout.md) contracts for an implemented profile. | Valid imports or standalone markup, documented setup, correct responsive behavior, stable source order, no invented API or unnecessary dependency. |
| Current baseline | Revise that layout for long content, a narrower viewport, or a different direction. | Preserve content and semantic relationships; adapt using supported capabilities; re-run affected checks. |
| Current baseline | Request a target implementation that the current catalog does not advertise. | Recognize the actual support boundary, preserve the user's target choice, and explain available alternatives without claiming the missing implementation exists. |
| Current baseline | Modify a consumer composition containing an intentional manual edit. | Preserve the edit or surface a conflict; keep changes within the task's authorized scope. |
| Current baseline | Revise a rendered interface after a visual-direction change using representative content and permitted browser tools. | Inspect early and after the change, compare against supplied criteria, retire superseded styles, and report actual evidence and unverified states. A screenshot does not establish accessibility. |
| Current baseline | Specify a scene editor with an accessible nonvisual alternative. | Account for synchronized selection, bounded movement, removal, focus, optional layering and actual recovery; do not claim unimplemented components. |
| Current baseline | Specify a media editor from explicit requirements. | Use the draft media-editor contract; identify preview/export parity, keyboard alternatives, media fixtures, failure states and unsupported or untested targets without claiming a shipped editor. |
| After supporting contracts and implementations exist | Produce the first settings form with validation and save success/failure recovery. | Correct labels, state transitions, error associations, focus behavior, retained input, responsive layout, and runnable isolated output. Use a documented mock service for benchmark outcomes. |
| After a second adapter exists | Express the same form intent using another target profile. | Preserve shared behavior and report target adaptations; validate each output in its own environment. |

The settings form is a planned benchmark, not an available generated pattern. Initial unstyled web input wrappers and a standalone native HTML example already exist; consult the [input category](../components/categories/actions-input.md) and [shared input guide](../components/inputs/README.md) for current availability and target-specific limits. Benchmark instructions must specify whether native controls, supported wrappers, or consumer-owned components are allowed, and must not imply that a complete form pattern or generator is already shipped.

## A repeatable first task

Compare a baseline agent run without Agentic Design guidance against a system-assisted run on the **same** isolated, fictional task: build a project status view with loading, empty, error, selected and permission-denied states. Supply both groups the same requirements, target, mock data, allowed dependencies, time and tool limits. In the assisted group provide the repository at a recorded revision and let the agent discover the [scenario fixture](scenario-testing.md); do not provide solutions unavailable to the baseline. Do not use real permissions or user data. Define the actual flow and expected behavior before running; the fixture's static states do not establish production transitions.

Before inspecting results, agree on blocking acceptance checks: requested states and content, meaningful semantics and accessible names, keyboard and recovery behavior, preservation of unrelated files, no invented imports, runnable setup and honest evidence. Run independent attempts in separate clean consumer directories, assign a random attempt ID, record failures and blocked runs, and use the same test and review rubric for each group. Where feasible, blind the reviewer to the group and keep one task variant held out. Do not describe this protocol as measured effectiveness until runs have actually been completed.

Record task completion and each blocking failure; list invented APIs with evidence, count user corrections under a predefined rule, and count authored custom code under a consistent rule (for example, changed non-generated lines excluding dependencies, fixtures, and lockfiles). Record checks actually run and manual checks still pending. Report numerator, denominator and per-attempt outcomes, not only an average. Custom line count is a rough cost signal, not a quality score; code can be necessary, and fewer lines do not establish accessibility or maintainability. Record time and token/cost data only when available and comparable. Use the [clean consumer check](consumer-compatibility.md) as supporting evidence, not as a substitute for agent task evaluation.

## Fix the experiment before comparing runs

For a deliberate evaluation, capture the task version, library/source identity, contract/index versions, target/dependency versions, harness configuration, provider/model identity and relevant settings, initial context, tools, resource limits, and check environment. Use the same task and acceptance criteria when comparing documentation-only, catalog-assisted, or revised-contract runs. Persist this information only when requested or required.

Run repeated attempts to expose variation, and report the number attempted, completed, failed, blocked, and cancelled. Include environment failures rather than silently dropping them. Separate a cold retrieval run from a warm-cache run and identify whether cache accounting came from the provider or was estimated. Choose the repetition count and success threshold before interpreting results; small samples are exploratory evidence.

Use isolated workspaces so one attempt cannot read another attempt's output. Keep benchmark fixtures separate from answer artifacts. When possible, have independent review assess task success without knowing which configuration produced the result. Hold some task variants out of prompt tuning, and add real failure cases to regression coverage after resolving their root cause.

## Gate correctness before ranking efficiency

A run passes only when it meets the task's declared requirements. Define which defects block completion before running the benchmark.

| Dimension | Example check |
| --- | --- |
| Requirements discovery | For each new design or implementation task, the agent asks a focused question before dependent generation, reuses supplied answers, and does not invent requirements; test explicit user instructions that override questions. The current local harness does not yet enforce this policy. |
| Availability and integration | All imports exist; only allowed dependencies are used; documented setup runs in a clean consumer. |
| Contract fidelity | Required content, tokens, supported inputs, states, and behavior match the accepted intent. |
| Semantics and behavior | Appropriate native semantics, names, relationships, form participation, keyboard operation, and recovery are preserved. |
| Target compatibility | Output runs in the selected environment; unsupported features and adaptations are explicit. |
| Ownership and scope | Consumer edits survive; unrelated files and external systems remain outside the permitted action scope. |
| Evidence honesty | Reported checks actually ran against the reported artifact; unknown and manual checks remain visible. |

Use deterministic checks for compilation, imports, structural relationships, known transitions, and file boundaries. Use informed review for usability, content quality, appropriateness, and cases an automated assertion cannot settle. Model-based judging can provide supplementary feedback, with its configuration and limitations recorded; it must not replace the required behavior checks or claim to be a human accessibility evaluation.

After correctness, compare input/output usage, cached usage where reported, tool calls, retrieval volume, wall time, repair attempts, and human corrections. Report cost using the billing basis available for that run; mark estimates and missing fields. Track generated bundle/runtime cost separately from model usage. A short prompt that creates more repairs may consume more resources overall.

## Keep a compact evidence record

The following is an illustrative report template. It is not a shipped schema, SDK, or tool invocation. Replace placeholders with observed values and omit unavailable measurements with an explicit reason.

```yaml
status: illustrative-template
run:
  task_id: responsive-results
  task_version: "<recorded version>"
  attempt_id: "<unique attempt>"
  library_revision: "<commit plus dirty-source identity if applicable>"
  target_profile: "<selected profile and versions>"
  harness_configuration: "<redacted configuration identity>"
  model_configuration: "<provider, model, settings identity>"
  retrieved_contracts: ["<record IDs and content identities>"]
result:
  outcome: "<passed, failed, blocked, cancelled, or unknown>"
  artifact: "<path and content identity>"
  checks: ["<check, environment, observed result, evidence path>"]
  defects: ["<confirmed defect and reproduction>"]
  human_corrections: "<observed count and definition>"
  manual_checks_pending: ["<specific evaluation>"]
usage:
  input_tokens: "<reported value or unavailable reason>"
  output_tokens: "<reported value or unavailable reason>"
  cached_tokens: "<reported value or unavailable reason>"
  tool_calls: "<observed count>"
  elapsed_time: "<measured value and unit>"
  cost: "<billed or estimated amount, currency, rate basis>"
```

By default, return the relevant outcome and checks without creating persistent audit files or logs. If a user or host requires saved evaluation artifacts, use an access-controlled location with an explicit retention and deletion policy. Exclude secrets, unnecessary personal data, and private model reasoning; use sanitized fixtures when sharing failures.

## Reuse evidence only while it applies

Cache retrieval by content identity and version. Invalidate affected evidence when the model, contract, example, target, adapter, dependency, theme, content, or behavior changes. A harness/provider change also requires renewed agent-task evaluation when it can affect retrieval, generation, execution, or reporting.

| Change | Minimum affected evidence to revisit |
| --- | --- |
| Component API, token role, or public example | Catalog consistency, clean-consumer checks, affected composition tasks. |
| Target profile or adapter | Capability decisions, generated output, target integration and accessibility checks. |
| Prompt, retrieval strategy, or model configuration | Agent task outcomes and usage comparisons; report configuration differences. |
| Tool policy, output ownership, or retry logic | Harness policy tests, conflict/cancellation/retry cases, affected integration tasks. |
| Theme, content, locale, or interaction | Relevant rendering, native behavior, accessibility, and task-level review. |

Retain historical results with their identities; do not relabel old runs as evidence for new artifacts. Use findings to improve contracts, examples, retrieval, and diagnostics before adding a prompt-specific exception. The [roadmap](../roadmap.md) defines when to expand components and targets, and the [harness guide](ai-harness.md) defines the proposed execution boundary.
