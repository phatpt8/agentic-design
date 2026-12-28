# Executable formal contracts

This directory checks selected contracts of the application with TLA+ and Lean.
It does **not** prove the whole application correct. The scope includes the
harness, token normalization, selected component contracts, Foundation Studio
editing/copy behavior, and the browsable library's selection/copy decisions.
The extension starts from `main` revision `7e65663` with the earlier formal
contracts integrated. Features present only on other branches are excluded.

## Run the checks

Use Node 22.18+ within the repository's supported range, Java 21, and Lean
`leanprover/lean4:v4.19.0`. Install Lean using its [official installation guide](https://lean-lang.org/install/)
or `elan`; the checked-in [toolchain file](lean/lean-toolchain) selects the exact
version when running Lake in that directory. No Mathlib or other Lean packages
are required. Install the project's npm dependencies for the actual compiled
component correspondence checks; `verify:formal` builds those components first.

```sh
npm ci
npm run setup:tlc
npm run verify:formal
npm test
npm run test:formal:browser
```

`setup:tlc` downloads the [TLC 1.8.0 release](https://github.com/tlaplus/tlaplus/releases/tag/v1.8.0)
into ignored `.formal-tools/` and verifies its pinned SHA-256 digest before use.
The runner verifies that digest again. Set `JAVA`, `LAKE`, or `TLA2TOOLS_JAR` to
explicit executable/file paths if they are outside the default locations.
`LAKE` may select either an `elan` proxy or the pinned distribution's `lake` binary.
Missing tools, unexpected versions, compilation failures, unsupported oracle
inputs, and incomplete state dumps fail the run rather than skipping checks.

Install Playwright's Chromium, Firefox, and WebKit engines before the browser
command, as described in the [project setup](../README.md). The dedicated matrix
executes all new regressions in seven desktop/touch profiles. Existing browser
regressions remain under `npm run test:a11y`. Use the usual `A11Y_*` environment
variables to isolate ports, reports, and Firefox app data when needed.

The [formal CI workflow](../.github/workflows/formal.yml) executes the same command
on pushes and pull requests, followed by Node/browser regressions and a built
static-Studio check under its deployment prefix. That check uses
`scripts/check-studio-pages.js`, including disabled-download recovery, stale theme
copy suppression, negative-blur rejection, no-JavaScript defaults, and library
navigation. To evaluate another static preview, pass its URL to that script.
A checked-in workflow is not evidence that a remote
run has passed; inspect the run for the commit being consumed.

## What the evidence establishes

| Layer | Checked property | Connection to production | Boundary |
| --- | --- | --- | --- |
| [TLA+ lifecycle](tla/Harness.tla) | Eight invariants covering turn limits, message accounting, status/payload consistency, unchecked generated results, failure atomicity, append behavior, and preserved context. | [Replay](harness-conformance.js) executes every dumped transition witness through actual `createSession` / `advance` calls. | Finite role/category abstraction of reachable immutable session lineages; no liveness or arbitrary-JavaScript theorem. |
| [TLA+ Studio](tla/Studio.tla) | Six invariants cover invalid-edit retention, failed persistence, reset, category changes, and current copy notices. | [Replay](studio-conformance.js) calls the same [state helpers](../src/studio/state.js) used by `app.js`; browser tests exercise actual handlers, persistence failure, and clipboard promises. | One representative field, two normalized values, at most two content revisions and two copy attempts. Initial `saved` is a logical accepted snapshot, not proof of durable browser storage. |
| [TLA+ library picker](tla/ComponentLibraryPicker.tla) | Three invariants cover state domains, compatible selection, and category-correct navigation. | [Replay](library-conformance.js) calls the production `pickerState` helper; Node tests cover the actual catalog and browser tests cover submission. | Two representative component categories plus empty/unselected states, with a successful navigation terminal. No proof of arbitrary catalog parsing or URL security. |
| [TLA+ library copy](tla/ComponentLibraryCopy.tla) | Four invariants cover state domains and suppress stale status/selection effects. | Replay uses the actual page-wide copy-intent guard; browser tests settle clipboard promises out of order across different buttons. | All schedules for at most three intents across two targets; not an unbounded concurrency theorem or proof of OS clipboard writes. |
| [Lean normalization](lean/AgenticDesign/Normalization.lean) | For all integer values and valid fallbacks: bounds, preservation, rejection, idempotence; ordered-list length, bounds, and strict order. | [Token oracle checks](token-conformance.js) compare the actual token functions to the Lean definitions. | Integer/list mathematics; JavaScript type classification and correspondence remain an executable test obligation. |
| [Lean token defaults](lean/AgenticDesign/Tokens.lean) | Actual numeric defaults and scale defaults satisfy the predicates; concrete abstract normalizers preserve validity and idempotence. | Checks use the live `AgenticTokens` defaults and functions, including object-entry fallback before ordering validation. | CSS serialization, contrast calculations, fractional numbers, getters/proxies, and browser behavior are not proved. |
| [Lean harness arithmetic](lean/AgenticDesign/Harness.lean) | For any positive natural turn budget, the prospective message-count guard prevents exceeding it. | Production uses the same append-count guard; the 20-turn boundary also has a runtime regression. | Assumes the message count comes from the modeled reachable history. |
| [Lean components](lean/AgenticDesign/Components.lean) | Six Progress theorems cover accepted maxima, optional values, bounds, and endpoints; seven Skeleton theorems cover retained-key safety/preservation, idempotence, and forced hidden output. | [Correspondence checks](component-conformance.js) call the compiled React implementations and compare their acceptance and output-property projections with Lean. | Integer Progress inputs and Skeleton property-name filtering, not browser rendering, arbitrary prop values, or accessibility conformance. Oracle `null` encodes an omitted Progress value, not JavaScript runtime `null`. |
| [Lean Studio shadows](lean/AgenticDesign/Studio.lean) | Six theorems cover supported length count, nonnegative blur, rejection of negative blur, and unrestricted offsets/spread. | The oracle compares structured integer-length vectors with actual `parseTheme` calls for hover and focus shadows. | Supported single-shadow numeric structure, not a proof of CSS tokenization, units, colors, or all browser CSS syntax. |

The current deterministic run checks **5,470 TLA+ states**, **5,466 replay witnesses**,
and **37 Lean theorems**. The three-turn harness smoke model checks another 79
states. Correspondence checks cover **1,592 token cases**, **154 Progress cases**,
**52 Skeleton key cases**, and **1,564 shadow cases**. Counts describe these
definitions and fixtures; changes to scope must update them after rerunning.
Token cases cover all integers from -1 through each scalar upper bound +1,
additional invalid values, scale boundary/order cases, and deterministic varied
combinations. They are not exhaustive over JavaScript inputs. Separate runtime
checks exercise non-finite and fractional numeric values outside the Lean domain.
Shadow cases enumerate length vectors of zero through four elements over
`{-2,-1,0,1,2}` plus an overlong vector, for both hover/focus fields. Component
correspondence checks establish acceptance and selected output properties;
existing DOM/accessibility regressions remain separate evidence.

```mermaid
flowchart TD
    C["Production harness, Studio, library and component functions"] --> R["Executable correspondence checks"]
    T["TLA+ lifecycle, editing, picker and copy models"] --> M["TLC explores every reachable abstract state"]
    M --> D["Complete state and transition-witness dump"]
    D --> R
    L["Lean integer and sequence definitions"] --> K["Kernel checks proof terms"]
    L --> O["Lean interpreter oracle"]
    O --> R
    K --> A["Axiom dependency checks"]
    R --> E["Scoped evidence with an explicit refinement gap"]
    A --> E
```

The refinement gap matters: these models are manually related to JavaScript,
not extracted from its semantics. Replay and differential checks can detect
drift for the represented cases but do not constitute a formal refinement proof.
A future full implementation proof would need a verified translation or a
formal JavaScript semantics and correspondence theorem for the supported subset.

## A defect and controls that keep the checks honest

The previous harness guard rejected only when the existing history reached forty
messages. A first completion adds one message and each subsequent completion adds
two: after twenty completions there are 39, so that guard admitted a twenty-first
completion. The corrected guard accounts for the pending append and requires the
resulting length to be at most 39.

The [runtime regression](../tests/harness.test.js) fails on the old implementation.
[Harness.legacy.cfg](tla/Harness.legacy.cfg) reinstates its predicate and must fail
`TurnBudget` on completion 21. The runner requires the specific TLC invariant
violation exit code and diagnostic, so a syntax error or missing Java runtime
cannot pass as a successful negative control. It also asks Lean to prove the
false statement that normalizing gap 33 preserves 33; Lean must reject that
specific claim rather than fail on a missing dependency. Separate Lean controls
must also reject zero-maximum Progress acceptance and a shadow with negative blur.

The library-copy legacy configuration reproduces the old per-button guard:
an older target's failure can select its text after a newer target succeeds.
The Studio legacy configuration permits copy callbacks after edits or newer
attempts. Both must fail their named invariant. The picker legacy configuration
reproduces submission of a stale category/choice pair; revalidating at submission
is a robustness measure, not an authorization boundary.

The corresponding fixes are exercised through browser event handlers, not just
model transitions. Studio preserves last-valid preview values while invalid drafts
block foundation exports, suppresses stale copy feedback/fallback selection, and
keeps valid local exports usable when saving fails. The theme validator rejects
negative blur while preserving valid negative offsets/spread. Browsers separately
confirm that the rejected negative-blur example is invalid CSS.

Clipboard models and guards govern announcements and fallback selection only.
The browser Clipboard API cannot cancel a pending write: these checks make no
claim about cancellation, OS clipboard completion order, eventual settlement,
or assistive-technology announcement delivery. Studio's non-foundation copy
actions keep their independent validity gates.

Every exported theorem prints its axiom dependencies when freshly elaborated.
The runner requires an entry for each theorem and allows only Lean's built-in
`propext`, `Quot.sound`, and `Classical.choice`; the current proofs use the first
two or no axioms. Incomplete proofs are compilation failures. These are checked
proof terms, without `sorry`, custom axioms, `native_decide`, or a model response
standing in for a checker. The compiler/kernel, libraries, toolchain delivery,
runner, source-to-model mapping, and TLC implementation remain trusted. TLC also
has its documented state-fingerprint collision risk.

## Preserve the boundary when changing code

1. Change the production behavior and its runtime regression together.
2. Update the relevant model/definition and the implementation-mapping notes.
3. Rerun `npm run verify:formal`; keep both negative controls failing in the
   expected way and the positive checks passing.
4. Run normal build, type, and browser checks for affected behavior. Formal
   contracts supplement those checks rather than establish visual correctness,
   accessibility conformance, network behavior, authorization, filesystem/process
   safety, third-party library correctness, or the safety of generated code.

See the [TLA+ assumptions](tla/README.md) and [Lean abstraction details](lean/README.md)
before extending any claim. Tool downloads, compiled files, and temporary TLC
state graphs are ignored or removed. Keep additional audit reports out of commits
unless explicitly requested.
