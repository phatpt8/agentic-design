# From design intent to a verified interface

**Status:** Proposed delivery priorities, informed by the current repository and interoperability research. Proposed capabilities are not marked as shipped.

**Audience:** Product owners, design-system maintainers, adapter authors, and agent/harness builders.

The next milestone is a small, complete workflow: an agent discovers available building blocks, preserves the user's intent, produces a runnable interface for one selected target, checks it, and revises it without losing reviewed decisions or consumer work. Establish discovery and evaluation with the existing layout primitives first, then prove a proposed settings-form journey.

## Preserve the core boundary

Shared intent describes purpose, content, actions, state transitions, validation, recovery, accessibility, localization needs, and design-token roles. A separate [target profile](target-profiles.md) records platform, language, framework, styling, environment versions, dependencies, and output conventions. Serialization and implementation languages can change without changing what the task means; compatibility and migration still require explicit work.

HTML, CSS, vanilla JavaScript/TypeScript, React, Vue, and Tailwind remain the default delivery direction. Support is capability-specific: a React/Vue foundation provider does not establish a matching component implementation. Additional technologies follow user needs and evaluated adapters. Shared intent may contain supported extension points; it must not force every platform into an identical API or interaction convention.

## Research findings and present baseline

The main gap is execution of the documented direction, rather than a lack of foundation prose. The [architecture inventory](architecture.md#available-and-proposed-capabilities) remains the source for current availability.

The [foundation baseline](foundation/README.md) is now accepted policy. Palette/mode, typography, density, platform qualification, token interchange, and icon defaults are decided; implementation and evaluation of those decisions remain part of the milestones below.

| Area | Present evidence | Gap to close |
| --- | --- | --- |
| Foundations | Studio, project-specific flat JSON, CSS exports, default theme, React/Vue providers. | Typed semantic/component references, diagnostic resolution, named modes, interoperability, migration. |
| Components | Box, Container, Grid, Stack for React and standalone HTML/CSS. | Executable catalog records, target capabilities, behavioral controls, complete task patterns. |
| Agent discovery | Markdown contracts and `llms.txt`. | Versioned machine-readable records tied to imports and verified examples; task-level agent evaluations. |
| Shared model and generation | Proposed revision, validation, review, and generation lifecycle. | Executable model, validator, adapter, artifact manifest, failure recovery, ownership reconciliation. |
| Quality | Node/type/source checks and isolated browser regressions. | Packed-consumer and framework-version evidence, CI gates, agent success measures, complete-pattern evaluation. |
| Product readiness | Accessibility, localization, theming, and pattern guidance. | Tested supported scope, release ownership, licensing, deprecation/migration policy, user feedback. |

Existing tests assess authored source and representative fixtures. They do not measure whether an agent can discover and use the system successfully. Automated accessibility evidence remains distinct from manual evaluation and complete-product conformance.

## Priorities and dependencies

P0 establishes a credible first agent workflow. P1 makes that workflow dependable for adoption and expansion. Priorities describe dependency and value, not dates or staffing commitments. Responsible roles below are proposed accountabilities to assign before implementation.

| ID | Priority and deliverable | Depends on | Completion evidence | Responsible role |
| --- | --- | --- | --- | --- |
| R0 | **P0: Define the first consumer and success criteria.** Recommend a settings form after an existing-layout exercise; select the initial output profile from actual user needs. | Current inventory. | Recorded task, content, required states, supported environment, constraints, allowed actions, and explicit exclusions. | Product owner with design/accessibility input. |
| R1 | **P0: Publish a minimal catalog and capability manifest.** Start with four shipped layout primitives. | R0 for task scope; existing contracts/source. | Every available record points to a real import or artifact and runnable example; unsupported profiles cannot be selected as available; prop/default/CSS/example consistency checks fail on drift. | Contract and adapter maintainers. |
| R2 | **P0: Establish agent evaluations.** Run responsive-layout discovery/composition before adding controls. | R0, R1. | Repeatable task and recorded library revision, model configuration, tools, checks, manual corrections, invented APIs/dependencies, latency, and usage. Compare documentation-only and catalog-assisted attempts under equivalent conditions. | Evaluation owner and representative consumer. |
| R3 | **P0: Implement the minimum versioned intent model and validator.** Separate shared requirements from target settings. | R0, lessons from R1/R2. | Parse/serialize/round-trip preserves intent; unknown references, unsupported capabilities, and required states produce actionable diagnostics; a legacy flat-token migration fixture is documented. | Model and adapter maintainers. |
| R4 | **P0: Define the harness trust and action boundary.** Scope context, file/tool access, dependencies, private data, and output ownership. | R0; informs R1–R3. | Untrusted content cannot grant actions; output-root checks, bounded execution, secret/data handling, and consumer-edit conflicts have tests before project writes are enabled. | Harness/security and consumer owners. |
| R5 | **P0: Deliver the settings-form export for one selected target.** Add only necessary controls and feedback. | R1–R4. | One runnable export demonstrates invalid input, correction, simulated save success/failure, retained edits, target checks, artifact manifest, and reviewed limitations. | Adapter and pattern maintainers. |
| R6 | **P1: Implement the accepted token/mode policy with diagnostics.** Build DTCG interchange and the adopted theme precedence. | R3; required subsets may be pulled into R5. | Alias chains, missing/circular references, type/unit errors, scoped themes, mode initialization, and applied defaults are tested. Legacy values migrate without silently changing their meaning. | Token/theme maintainer. |
| R7 | **P1: Make distribution reproducible.** Add packed-package consumers, supported-version matrix, CI, and release rules. | R1 and selected R5 profile; start basic checks earlier. | Clean consumers use only stated dependencies and artifacts; advertised versions have evidence; release/deprecation and license decisions are recorded. | Release and adapter maintainers. |
| R8 | **P1: Prove portability with a second adapter.** Reuse the same intent and evaluate platform-specific mappings. | R3, R5, relevant R6/R7 work. | Differences and unsupported behavior are reported; shared state/recovery obligations survive; target-specific semantics and accessibility are assessed again. | Second-adapter maintainer. |
| R9 | **P1: Expand patterns, modes, locales, and governance from observed need.** | Successful R2/R5 evaluation and consumer feedback. | A published pattern has an owner, maturity, supported scope, long-text/RTL/mode cases, runtime budgets, migration policy, and known gaps. | System owner with content/accessibility reviewers. |

R4 is a cross-cutting prerequisite, not a phase to postpone until after generation. R2 continues through R5 and R8: component correctness, agent usability, and cross-target preservation answer different questions. Criteria that block the selected consumer journey should move earlier rather than waiting for their nominal P1 milestone.

## Implemented reference and remaining platform work

The [settings-form pattern](design-patterns/settings-form.md) now implements a human-authored native HTML/CSS/JavaScript reference, server validation/progressive POST, deterministic load/save faults, revision/permission handling, and automated regressions. It starts with one simple form while preserving a single quality contract; add capabilities only for demonstrated user needs. Run `npm run example:settings` and `npm run test:settings`.

This completes a concrete reference journey, not R5's future model-to-generated-artifact pipeline. The machine-readable intent model, capability negotiation, generator, automatic agent benchmark, production service integration, and other target implementations still require their own work and evidence. Use the reference as an acceptance fixture rather than marking those milestones complete.

## First end-to-end workflow

The settings form is the selected native-web reference slice linked above. The diagram below remains the proposed shared-model/generator workflow; Studio does not generate this reference. Start with native controls on the chosen target and a small set of contracts: action/link, field label/description/error, text input, checkbox or select only when needed, and status feedback.

Keep the first save operation simulated and deterministic. Exercise both success and failure; it must not imply a production backend, authentication, deployment, or external write integration. Define invalid, editing, saving, saved, and save-failed states, including error correction, repeated-submit behavior, focus/announcements, and preservation of user input. Permission or offline states enter scope only when the selected task needs them.

The diagram is a proposed end-to-end workflow, not today's runtime:

```mermaid
flowchart TD
    U["User task, content and constraints"] --> I["Versioned shared intent"]
    U --> T["Selected target profile"]
    C["Catalog, token roles and capabilities"] --> V["Validate shape, references and behavior"]
    I --> V
    T --> V
    V --> D{"Blocking issue or unresolved decision?"}
    D -->|"Yes"| Q["Explain diagnostics and revise"]
    Q --> I
    Q -->|"If target changes"| T
    D -->|"No"| R["Review a specific intent revision and target"]
    R --> G["Generate into a fresh output directory"]
    G --> K["Run target checks and simulated task states"]
    K --> P{"Checks and artifact review acceptable?"}
    P -->|"No"| Q
    P -->|"Yes"| E["Export runnable example, manifest and known gaps"]
    E --> A["Evaluate agent success and consumer feedback"]
    A --> Q
```

A successful demonstration should make the following observable:

1. The agent retrieves a small index, selected contracts, and relevant evidence instead of reading the complete documentation corpus.
2. The same intent record describes the task whether the output uses HTML/CSS, a framework, or a later platform adapter. Target mappings carry implementation syntax and dependencies.
3. An unsupported requirement or invalid reference produces a useful explanation before output generation; an explicit adaptation is reviewable.
4. Review identifies the exact intent revision and target. New input or target changes invalidate affected earlier checks and review.
5. The exported example runs with its documented setup. Invalid input is associated with its field; failed saves retain edits and permit recovery; successful saves communicate completion.
6. The manifest identifies input revision, contract/schema and adapter versions, selected target/dependencies, output files, checks run, and limitations. A failed operation preserves diagnostics without presenting partial output as complete.
7. A consumer edit is detected on regeneration. The first implementation exports a fresh directory; merge into an existing project remains separately scoped work.

### Revision, failure, and ownership handoff

The proposed interaction below makes validation and recovery visible. Acceptance refers to the current reviewed revision and the user's authorized scope; it does not prescribe a manual approval for every reversible local step.

```mermaid
sequenceDiagram
    actor User
    participant Agent
    participant Catalog as Contracts and capabilities
    participant Model as Intent and target revision
    participant Checks as Validators and target checks
    participant Adapter
    User->>Agent: Describe settings task and environment
    Agent->>Catalog: Retrieve selected contracts and supported profiles
    Catalog-->>Agent: Imports, obligations, examples and known gaps
    Agent->>Model: Propose task and target against a base revision
    Model->>Checks: Validate shape, references and capabilities
    loop Resolve blocking validation issues
        Checks-->>Agent: Actionable diagnostics
        Agent-->>User: Explain gap and consequential choices
        User->>Agent: Revise requirement or choose adaptation
        Agent->>Model: Propose revised input
        Model->>Checks: Validate revised input
    end
    Checks-->>Agent: Validated revision and remaining evaluation needs
    Agent-->>User: Present specific revision and target for review
    User->>Agent: Accept within authorized scope
    Agent->>Model: Confirm reviewed revision is still current
    alt Revision or target changed
        Model-->>Agent: Conflict - reconcile and validate again
    else Revision remains current
        Agent->>Adapter: Generate reviewed revision into fresh output
        Adapter->>Checks: Run artifact and simulated task checks
        alt Generation or checks fail
            Checks-->>Agent: Retained diagnostics - incomplete output
            Agent-->>User: Explain failure and proposed repair
        else Checks complete
            Checks-->>Agent: Results and manual evaluation gaps
            Agent-->>User: Runnable export, diff, manifest and limitations
        end
    end
```

## Design the contracts around observable behavior

A structural schema checks document shape. Additional validators must check token references, target capabilities, state transitions, required content, and ownership. Rendered behavior and informed human evaluation remain necessary; a structurally valid document cannot establish accessible task completion.

A catalog record should carry stable identity and contract version, supported target profiles, imports/artifacts, props and defaults, composition constraints, token dependencies, native behavior, accessibility obligations, verified examples, and known gaps. Keep the index small and fetch detailed records on demand. See the [agent discovery guidance](components/agent-usage.md) and [agent working guide](agents/README.md).

Choose one maintained source or consistency checks for duplicated API facts. Current layout allowed values appear in implementation, generated CSS rules, and prose. Any future registry adds another surface that must remain tied to the same revision.

Measure successful completion before optimizing model usage: invented APIs, broken behavior, or missing recovery are failures even when a run is cheap. Once correctness gates pass, compare context size, calls, latency, model-token usage, and human corrections. Use explicit budgets selected for the task; there is no universal safe token limit. The [context-efficiency guide](agents/context-efficiency.md) explains selective retrieval, and the [evaluation guide](agents/evaluations.md) defines task evidence.

## Adopted token interchange and optional integrations

Adopt DTCG 2025.10 at the token interchange boundary under the [accepted token policy](foundation/tokens.md#accepted-interchange-and-generation-contract). Its [Format](https://www.designtokens.org/tr/2025.10/format/) and [Resolver](https://www.designtokens.org/tr/2025.10/resolver/) are Community Group reports, not W3C Recommendations. Import/export, resolution, legacy migration, and tool-compatibility checks still need implementation. The broader intent model carries task, behavior, content, and evidence beyond tokens.

A future MCP interface can expose a maintained catalog; discovery and validation must also work without requiring a particular transport or agent vendor. The [AI harness guide](agents/ai-harness.md) defines the proposed orchestration and trust boundary. Runtime-generated interface protocols are a separate optional integration decision from design-time artifact generation. Choosing either integration must not redefine shared intent.

For concrete comparisons, [shadcn's MCP documentation](https://ui.shadcn.com/docs/mcp) demonstrates registry browsing, searching, and installation; its distribution conventions can remain adapter-specific. [A2UI's overview](https://a2ui.org/concepts/overview/) describes a catalog, compiler/validation, and client-renderer boundary for runtime interfaces. Evaluate that as an optional integration when runtime generation is required. [JSON Schema 2020-12](https://json-schema.org/draft/2020-12) is a candidate for structural document validation across languages; separate semantic validators still need to enforce behavior, references, and capability constraints. These references inform the design without selecting a transport, runtime protocol, schema tool, or implementation language for the core.

## Decisions to close before implementation

- Select the first consumer, initial task acceptance criteria, output profile, and supported environment. The settings form above is a recommendation.
- Assign ownership for model/contracts, adapters, evaluations, releases, content, and accessibility review.
- Select broader intent-model schema tooling and the first implementation subset under the accepted token compatibility/migration policy. Token interchange is already selected; this does not select the platform's implementation language.
- Define model-provider data handling, context/tool budgets, file/action scope, and generation ownership.
- Set measured release thresholds, manual evaluation scope, and the second adapter that will challenge portability assumptions.

Keep broad native coverage, collaborative storage, public registry infrastructure, complex combobox/grid components, and a large catalog behind evidence from the first journey. A selected consumer requirement can change that ordering; record the reason and affected acceptance criteria.
