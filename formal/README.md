# Executable formal contracts

This directory checks selected contracts of the committed application with TLA+
and Lean. It does **not** prove the whole application correct. The checked scope
starts at `main` revision `0a9639c`, plus the prospective harness-budget fix.
Uncommitted component-library work and features present only on other branches
are outside this snapshot.

## Run the checks

Use Node 22.18+ within the repository's supported range, Java 21, and Lean
`leanprover/lean4:v4.19.0`. Install Lean using its [official installation guide](https://lean-lang.org/install/)
or `elan`; the checked-in [toolchain file](lean/lean-toolchain) selects the exact
version when running Lake in that directory. No Mathlib or other Lean packages
are required. The formal runner uses Node built-ins and does not require `npm ci`.

```sh
npm run setup:tlc
npm run verify:formal
node --test tests/harness.test.js
```

`setup:tlc` downloads the [TLC 1.8.0 release](https://github.com/tlaplus/tlaplus/releases/tag/v1.8.0)
into ignored `.formal-tools/` and verifies its pinned SHA-256 digest before use.
The runner verifies that digest again. Set `JAVA`, `LAKE`, or `TLA2TOOLS_JAR` to
explicit executable/file paths if they are outside the default locations.
`LAKE` may select either an `elan` proxy or the pinned distribution's `lake` binary.
Missing tools, unexpected versions, compilation failures, unsupported oracle
inputs, and incomplete state dumps fail the run rather than skipping checks.

The [formal CI workflow](../.github/workflows/formal.yml) executes the same command
on pushes and pull requests. A checked-in workflow is not evidence that a remote
run has passed; inspect the run for the commit being consumed.

## What the evidence establishes

| Layer | Checked property | Connection to production | Boundary |
| --- | --- | --- | --- |
| [TLA+ lifecycle](tla/Harness.tla) | Eight invariants covering turn limits, message accounting, status/payload consistency, unchecked generated results, failure atomicity, append behavior, and preserved context. | [Replay](harness-conformance.js) executes every dumped transition witness through actual `createSession` / `advance` calls. | Finite role/category abstraction of reachable immutable session lineages; no liveness or arbitrary-JavaScript theorem. |
| [Lean normalization](lean/AgenticDesign/Normalization.lean) | For all integer values and valid fallbacks: bounds, preservation, rejection, idempotence; ordered-list length, bounds, and strict order. | [Token oracle checks](token-conformance.js) compare the actual token functions to the Lean definitions. | Integer/list mathematics; JavaScript type classification and correspondence remain an executable test obligation. |
| [Lean token defaults](lean/AgenticDesign/Tokens.lean) | Actual numeric defaults and scale defaults satisfy the predicates; concrete abstract normalizers preserve validity and idempotence. | Checks use the live `AgenticTokens` defaults and functions, including object-entry fallback before ordering validation. | CSS serialization, contrast calculations, fractional numbers, getters/proxies, and browser behavior are not proved. |
| [Lean harness arithmetic](lean/AgenticDesign/Harness.lean) | For any positive natural turn budget, the prospective message-count guard prevents exceeding it. | Production uses the same append-count guard; the 20-turn boundary also has a runtime regression. | Assumes the message count comes from the modeled reachable history. |

The current deterministic run checks **674 TLA+ states**, **673 replay witnesses**,
**18 Lean theorems**, and **1,592 JavaScript/Lean token cases**. The three-turn
smoke model checks another 79 states. Counts describe these definitions and
fixtures; changes to their scope must update this statement after rerunning.
Token cases cover all integers from -1 through each scalar upper bound +1,
additional invalid values, scale boundary/order cases, and deterministic varied
combinations. They are not exhaustive over JavaScript inputs. Separate runtime
checks exercise non-finite and fractional numeric values outside the Lean domain.

```mermaid
flowchart TD
    C["Production harness and token functions"] --> R["Executable correspondence checks"]
    T["TLA+ lifecycle model"] --> M["TLC explores every reachable abstract state"]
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
specific claim rather than fail on a missing dependency.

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
