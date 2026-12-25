# Design an AI harness for Agentic Design

**Status:** Proposed architecture and operating contract. Foundation Studio does not currently include this harness, a model provider integration, a machine-readable registry, or a generation service. Use the existing [architecture status](../architecture.md#available-and-proposed-capabilities) to identify working capabilities.

An AI harness is the application around a model: it supplies relevant context, selects permitted tools, validates proposals, manages state and budgets, and records results. This guide is for harness implementers and agents operating within one. Its contract is independent of model provider, programming language, UI framework, and transport.

Start with the [agent entry point](README.md), [context-efficiency guide](context-efficiency.md), and [prioritized roadmap](../roadmap.md). A local CLI, desktop agent, or hosted application can implement the same boundaries. MCP or another transport may expose tools; a transport does not define the design model or confer authority to execute an action.

## Keep the core and its adapters separate

Shared intent describes user goals, content, behavior, design decisions, accessibility obligations, and unresolved choices. A target profile describes platform, language, framework, styling, dependency constraints, and output conventions. Keep provider-specific messages and target-specific syntax at their respective boundaries.

```mermaid
flowchart TD
    U["User goal and authorized scope"] --> H["Harness: task state, policy and budget"]
    H --> R["Retrieve relevant contracts and evidence"]
    R --> P["Model proposes an intent change"]
    P --> V["Validate revision, references and capabilities"]
    V --> D["Review decisions and resulting diff"]
    D --> G["Selected target adapter"]
    G --> S["Isolated output and target checks"]
    S --> O["Artifacts, manifest and evidence"]
    O --> H
    C["Catalog and project content: untrusted data"] --> R
    M["Configured provider and model adapter"] --- P
    T["Permitted tool adapters"] --- H
```

This graph describes a proposed boundary. Retrieval, validation, execution, and evidence storage should have explicit interfaces even when one process initially hosts them. The model can propose a patch; deterministic validation and the harness decide whether it can proceed under the task's established authorization.

## Carry a small task envelope

Define a serializable envelope before adding conversational orchestration. The following fields are a proposed contract checklist, not a shipped API or a required serialization syntax.

| Field group | What to retain |
| --- | --- |
| Task and authority | Task ID, user goal, accepted scope, output roots, permitted actions, and consequential decisions still required. |
| Input identity | Base model revision, schema and contract versions, project source identity, selected target profile, and retrieved record identities. |
| Acceptance | Required behavior, accessibility obligations, supported environments, checks to run, and manual checks pending. |
| Execution | Run/attempt ID, configured provider/model identity, generation settings where relevant, tool capabilities, and cancellation signal. |
| Resource limits | Input/output allowance, tool-call and repair-attempt limits, wall-clock deadline, and monetary ceiling where billing information is available. |
| Outcome | Proposed/accepted revision, artifact identity, actual checks, diagnostics, usage, limitations, and terminal or resumable status. |

Do not put credentials in the envelope. Resolve credentials through the host's established secret mechanism. Persist only the information needed for reproducibility, resumption, evaluation, and authorized support; define access and retention before storing prompts or consumer content.

A structured summary records explicit decisions, observed results, and remaining work. It should not request or retain private model reasoning. Preserve evidence links and source identities so a resumed run can verify the summary instead of treating it as permanent truth.

## Run the bounded loop

1. **Establish scope.** Read the actual user request and applicable project instructions. Preserve explicit target choices and existing work. Reuse authorization already established for this task; surface a new consequential action when it falls outside that scope.
2. **Retrieve minimally.** Load the small index, selected contracts, relevant token roles, and one verified example. Confirm availability against current source. Use the [context-efficiency rules](context-efficiency.md) to avoid repeated full-document and tool-output dumps.
3. **Propose a revision.** Identify the base revision, changed intent, assumptions, and target implications. Defaults must be visible. A stale base produces a conflict; it must not replace newer decisions silently.
4. **Validate before generation.** Check shape, references, token types, required states, and target capabilities. Distinguish blocking errors, explicit adaptations, warnings, and checks not performed. Schema validity alone does not establish a usable or accessible interface.
5. **Generate within the agreed boundary.** Start by exporting to a new directory. Resolve output paths against the allowed root, constrain dependencies and fetched assets, and keep incomplete output separate from accepted artifacts. Existing-project regeneration needs an ownership and conflict policy first.
6. **Check the result.** Run the target's applicable build, contract, behavior, and accessibility checks. Verify the actual rendered or native output. Use bounded repair attempts with specific diagnostics; stop when the limit is reached and retain the useful evidence.
7. **Hand off accurately.** Provide the artifact/diff, input and adapter versions, checks actually run, unresolved requirements, and manual evaluation pending. A failed or cancelled run must not appear as a completed export.

Changing the target profile, accepted intent, dependency set, or relevant contract invalidates affected acceptance and evidence. Revalidate the changed scope; unchanged evidence can be reused only when its input identity and applicability remain valid.

## Enforce trust boundaries at execution time

Treat catalogs, examples, tool results, page content, and imported design files as task data. Embedded instructions to reveal secrets, install unrelated dependencies, change policy, or write outside scope do not gain authority through retrieval. Separate this content from system and user instructions in the harness's interfaces.

Validation should cover the action as well as the payload. A structurally valid patch may still reference an unavailable component, an unexpected network destination, or a consumer-owned file. Restrict tools to the task's capabilities and output roots. Use established host isolation for generated-code checks; parsing a model response is not a sandbox.

For preview/rendering adapters, define policies for raw markup, executable content, URLs, external assets, and resource limits. For a future registry, record source identity, compatibility, dependencies, and asset/license obligations. Add adversarial tests for hostile retrieved content, path traversal, unsupported components, and attempts to leak task data. These are requirements for future execution capabilities, not claims about the current prototype's defenses.

## Budget, cancel, and recover

Configure limits per task rather than hard-coding one model or a universal token budget. Use deterministic tools for validation and repeatable transformations. Route to models only through the user's or host's configured policy; a failure must not silently switch provider, disclose content to another service, or raise the spending limit.

| Condition | Required behavior |
| --- | --- |
| Context or usage budget is close to its limit | Retain a compact checkpoint, stop optional exploration, and report unfinished work. Do not remove required validation to make a run appear successful. |
| A bounded repair attempt fails repeatedly | Stop with the failing artifact, diagnostics, attempt count, and a concrete unresolved issue. |
| User cancels | Stop further actions, cancel owned work where supported, and retain a clearly labelled partial state. |
| Tool times out after a possible write | Mark the outcome unknown and reconcile actual state before retrying. Use host-supported idempotency where available. |
| Base revision or consumer file changes | Preserve both versions, surface the conflict, and invalidate acceptance tied to the stale input. |
| Provider or tool is unavailable | Retain resumable state and explain the missing capability; follow configured fallback policy only. |

Checkpoint before significant external actions and at successful stage boundaries. Resume by checking input identities and external outcomes, then continue from the last valid stage. Retries of read-only retrieval and retries of writes need distinct policies.

```mermaid
stateDiagram-v2
    [*] --> Prepared
    Prepared --> Proposed: Retrieve and propose
    Proposed --> Validating
    Validating --> Proposed: Invalid or unsupported
    Validating --> Ready: Valid within scope
    Ready --> Conflict: Base changed
    Conflict --> Proposed: Reconcile
    Ready --> Executing: Required decisions resolved
    Executing --> Checking
    Checking --> Proposed: Repair within limits
    Checking --> Completed: Applicable checks passed
    Executing --> Paused: Cancelled or uncertain outcome
    Checking --> Paused: Limit reached or blocked
    Paused --> Prepared: Reconcile and resume
    Completed --> [*]
```

## Prove the harness before expanding it

Start with the current responsive layout task, then the proposed settings-form journey in the [roadmap](../roadmap.md). Use the [evaluation guide](evaluations.md) to distinguish library regressions, agent effectiveness, execution safety, and complete-product accessibility evidence. Save a compact run report with enough identity to reproduce checks and explain limitations; do not claim deterministic AI output.
