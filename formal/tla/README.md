# Harness lifecycle model

This document describes the harness model. The same runner also checks
[Studio](Studio.tla), [library selection](ComponentLibraryPicker.tla), and
[library copy](ComponentLibraryCopy.tla). Their scopes, production mappings, and
regression responsibilities are listed in the [formal contract guide](../README.md).

`Harness.tla` abstracts the immutable `createSession` / `advance` return contract in [`src/harness/index.js`](../../src/harness/index.js). It checks safety properties of one reachable session lineage. Content is reduced to message roles and validated response categories; the model does not execute generated code or prove properties of HTML, CSS, accessibility, adapters, or a JavaScript engine.

## Implementation mapping

| Model element | Implementation meaning |
| --- | --- |
| `InitialSession` | A successfully validated `createSession` result: ready, empty messages, no response payload. |
| `lastAnswer = "absent"` | `answer === undefined`. |
| `lastAnswer = "valid"` | A string accepted by `requireText(answer, 'Answer')`. |
| `lastAnswer = "invalid"` | A supplied value rejected by that validator. |
| `Complete(answer, response)` | Adapter resolves with a successfully parsed question/result/blocked object, and the caller adopts the returned session. |
| `Fail(answer, "adapter-error")` | The adapter rejects. |
| `Fail(answer, "invalid-response")` | The adapter resolves but `parseResponse` throws. |
| `Reject(answer)` | The prospective turn exceeds its budget or the answer is inappropriate for the current status. The adapter is not called. |
| `session.messages` | Only the message role sequence; arbitrary text and response objects are abstracted away. |
| `session.turns` | A ghost count of successful completions, not a production property. |
| `question`, `result`, `reason` | Whether each corresponding response payload is present. |
| `checks` | Presence of the `"not-run"` marker. Later question/blocked responses retain this marker through object spread; the model preserves that behavior. |
| `foundation = "original"` | An abstract identity for goal, guidance, normalized foundation/theme and foundation CSS that the harness preserves. It does not assert those objects are deeply frozen. |
| `previous` | The input session snapshot for the last attempted call. |

A successful first turn appends one assistant message. Each later successful turn appends one user message and one assistant message. Thus twenty successful turns produce **39 messages**, not forty. Rejecting only when the old length reaches forty permits a twenty-first successful completion and produces 41 messages. `Harness.legacy.cfg` retains that historical guard as a negative control; it must violate `TurnBudget` on the twenty-first completion.

The corrected predicate checks the prospective append against `2 * MaxTurns - 1`. It matches the implementation's prospective-count check. Invalid adapter objects, malformed caller-constructed sessions, detailed content validation, and each concrete override field are outside this model; runtime tests cover those input boundaries separately.

## Checked invariants

| Invariant | Safety claim |
| --- | --- |
| `TypeOK` | Reachable model state and witness fields have their declared domains. |
| `TurnBudget` | Successful completions never exceed the configured budget. |
| `HistoryAccounting` | Message count is zero initially and `2 * turns - 1` thereafter; assistant/user roles alternate starting and ending with assistant. |
| `PayloadMatchesStatus` | Ready has no completion, and question/result/reason payload presence matches the returned status exclusively. |
| `GeneratedIsUnchecked` | A generated result is explicitly marked `checks = "not-run"`. |
| `FailureAtomicity` | A rejected call, adapter rejection, or invalid response leaves its input session unchanged. |
| `SuccessAppendsExactlyOnce` | Each successful call adds one completion and exactly the required role suffix. |
| `FoundationPreserved` | The preserved context identity remains the original one. |

`Harness.cfg` exhaustively explores the finite abstraction with the actual twenty-turn budget. `Harness.small.cfg` uses three turns as a smoke model. Neither configuration uses a depth cutoff, state constraint, or action constraint. The finite domain represents all histories of response categories through the chosen turn budget, and repeated failures can loop indefinitely without growing state.

The witness fields `previous`, `lastAnswer`, and `lastOutcome` make each discovered node a replayable transition. TLC's plain `-dump` output contains all distinct states and those witnesses. This TLC distribution supports JSON for counterexample traces, but not a full-graph `-dump json`; use the plain dump rather than silently accepting an empty or partial graph. A JavaScript conformance check must use the **twenty-turn graph** when comparing against production's fixed twenty-turn budget.

## Assumptions and limits

- Sessions originate from `createSession` and successful `advance` results. A caller that forges fields, changes the role history, or mutates a session externally is outside the reachable model.
- Calls are represented atomically at settlement. While a call is pending, the harness does not mutate its input. Concurrent calls made on the same input create independent returned forks; the implementation does not serialize them or merge their histories. No single global conversation budget is claimed across forks.
- The adapter only receives the cloned request, and has no separate external alias to the caller's session. Clone isolation and concrete data correspondence need executable checks; they are not established merely by defining an immutable model transition.
- No fairness or timeout is assumed. The model makes no liveness claim that an adapter resolves, that a user answers, or that a result is eventually generated. An indefinitely pending adapter is compatible with the safety contract.
- TLC is finite-state model checking, subject to the model/implementation abstraction and TLC's documented state-fingerprint collision risk. These checks are not a deductive proof over every JavaScript value or proof of the complete application.
