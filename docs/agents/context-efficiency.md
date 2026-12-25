# Reduce model context while preserving design quality

Use the design system to avoid repeatedly rediscovering decisions, APIs, and validation rules. The objective is fewer model tokens, lower latency, and less repeated work **for an equally correct result**. Smaller prompts are useful only when the agent retains the requirements needed to complete the task.

**Status:** Operational guidance and proposed harness practices. No automatic context packer, prompt cache, model router, usage collector, or agent benchmark is implemented in this repository. Read the [agent entry guide](README.md) first; [AI harness](ai-harness.md) describes the surrounding execution design.

## Distinguish the two kinds of tokens

**Design tokens** are named design decisions such as a spacing key or surface color. **Model tokens** are units of model input and output measured by a provider. Reusing design-token names can reduce repeated descriptions, but it does not guarantee a particular reduction in model usage or price. A reference is useful only when the agent can resolve its meaning for the selected revision and target.

## Retrieve progressively

Use a small index to select a contract, then retrieve its constraints, one relevant example, and the affected validation guidance. Broaden context when an unresolved dependency or failure justifies it.

| Context layer | Include | Avoid by default |
| --- | --- | --- |
| Task | Goal, acceptance criteria, existing target, scope and material constraints | The entire conversation when a verified task summary suffices. |
| Discovery | Availability and candidate names/descriptions | Every component's full specification. |
| Selected contract | Actual inputs, defaults, composition rules, semantics, dependencies, relevant states | Unrelated targets and examples. |
| Implementation | Changed code and enough surrounding context to understand callers and invariants | Full repository or dependency-directory dumps. |
| Evidence | Targeted results, failure details, artifact locations, limitations | Complete passing logs, repeated screenshots, or whole-page snapshots after every action. |

For this repository, start with [llms.txt](../../llms.txt), [availability](../architecture.md#available-and-proposed-capabilities), and the [layout contract](../components/layout/README.md) for layout tasks. The current catalog is Markdown; proposed registry tools are not available commands.

With filesystem tools, search filenames before reading likely files, and use bounded text searches to locate relevant sections. For example, from the repository root:

```sh
rg --files docs/components
rg -n 'padding|responsive|as' docs/components/layout/box.md
```

The first command returns candidate paths; the second locates related passages. Read the complete relevant rule and its qualifiers before applying it. Searching is a way to narrow retrieval, not a substitute for understanding a contract.

## Reuse decisions and artifacts

Prefer maintained components, native platform controls, verified examples, and design-token references over repeatedly generating equivalent implementations. Check availability first: a declared default technology does not establish component support.

Use deterministic operations for imports, reference lookup, schema/type validation, formatting, diffs, and known test commands where those tools exist. Reserve model work for ambiguity, design tradeoffs, composition, diagnosis, and explanation. Do not have a model reproduce a file that a reviewed transformation can generate accurately.

Keep one compact working brief with the task, selected target, decisions, references, changed paths, evidence, and unresolved questions. Update it after a material decision or completed unit of work. Preserve exact diagnostic text where it matters; link large artifacts instead of copying them repeatedly.

This is an illustrative context packet, not an implemented schema:

```text
Goal: Responsive results layout; preserve content and source order.
Target: Explicitly selected profile and versions; no target changes assumed.
Scope: Named consumer files only; preserve existing edits.
Read: Layout shared rules + selected Grid/Stack records at recorded identities.
Decisions: Existing theme; use supported keys; native list semantics.
Evidence: Actual affected checks with input identity and result locations.
Open: Any missing capability or manual evaluation.
```

Do not put the design system's entire contents into the packet. References must remain resolvable by the next agent, with enough revision information to detect stale material.

## Invalidate stale context deliberately

A Git commit alone is insufficient when relevant files have uncommitted changes. Record the repository revision plus dirty-file identities or an equivalent content fingerprint. These identities are for change detection; they are not proof that content is trusted.

| Change | Revisit |
| --- | --- |
| Component API, implementation, or documented example | Retrieved contract, imports, composition and affected tests. |
| Theme, mode, token definitions, or resolver | Resolved values, styling, contrast and relevant visual/interaction checks. |
| Target profile, dependency version, adapter, or build configuration | Capabilities, generated artifacts, compatibility and integration evidence. |
| Content, locale, direction, or user interaction | Layout, names, relationships, focus, announcements and task acceptance. |
| User requirement, instruction, permission, or tool availability | Working brief, execution plan and any pending dependent action. |

Summaries are navigational aids. Re-read authoritative source when a summary is ambiguous, incomplete, outdated, or contradicted by current files. Never compress away an unsupported capability, ownership conflict, accessibility obligation, or failed check.

## Keep inspection and reports bounded

For browser work, scope role/name/label queries to the relevant region. Capture the affected state after an action and inspect surrounding content when needed. Use live control properties, DOM relationships, computed styles, geometry, and input behavior for the question being investigated. A small screenshot or tree excerpt can miss defects outside its scope; retrieve more when the evidence requires it. Follow the [semantic inspection guidance](../foundation/semantic-html.md#help-agents-inspect-the-right-evidence).

Keep the useful failure output and artifact locations when a check fails. Fix the cause, then rerun the affected check; run broader required checks before completion. Avoid repeated full-suite runs when only documentation changed or the same unchanged inputs already passed, unless project instructions or unresolved concerns require them. Never report a cached result as a fresh run.

## Separate application reuse from provider prompt caching

Application-level reuse means retaining references, decisions, and verified artifacts in the harness. Provider prompt caching is a separate capability with provider-specific matching, retention, accounting, and privacy behavior. Check the configured provider's current documentation before relying on it; caching is not assumed to be available, free, or persistent.

Where supported and appropriate, a stable prefix containing project guidance can improve reuse. Keep changing task state separate and preserve required instruction precedence. Do not add padding, retain stale facts, or transmit private content merely to increase a cache hit rate. Record cached usage separately from fresh input and output when the provider exposes it.

## Route work within the configured budget

Use the model and provider authorized by the user or configured harness policy. A harness may assign routine classification, retrieval, or structured transformations to a less costly permitted model after task-specific evaluation; it should escalate only when quality gates or unresolved complexity justify it. Model routing must preserve the same task requirements, permissions, data boundaries, and completion evidence. Do not silently switch providers, expose data to another service, or assume a higher-cost model is necessary.

Bound retries and context growth. After repeated failures, retain diagnostics and revise the approach or surface the missing decision instead of looping indefinitely. Share compact, self-contained task context when parallel agents are appropriate; duplicated context and reconciliation can cost more than sequential work on small tasks.

## Measure useful savings

Compare equivalent tasks, library revisions, tool access, model configurations, and acceptance criteria. Record available fresh-input, cached-input, output and total usage; measured monetary cost at the applicable pricing; elapsed time; retries/tool calls; successful completion; invented APIs/dependencies; human corrections; and accessibility or behavior defects. Some providers report internal reasoning usage separately; use reported accounting and never request private reasoning text as evidence.

Evaluate correctness first, then compare cost and latency among successful attempts. Failed cheap attempts and later repair work belong in the total. Establish a baseline before claiming savings; no percentage reduction is established by these guidelines. Start evaluations with discovery and composition using existing layout primitives, then extend them with the [roadmap's](../roadmap.md) complete workflow.

Store aggregate usage and minimal diagnostics by default. Keep secrets, personal data, consumer source, and raw prompts out of telemetry unless the user and data policy explicitly permit them. Define retention and deletion rules in the [harness](ai-harness.md).
