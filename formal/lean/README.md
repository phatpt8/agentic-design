# Kernel-checked contracts

Run with the version in `lean-toolchain`, using `elan` or that toolchain's
`lean`/`lake` binaries on `PATH`:

```sh
cd formal/lean
lake build
lake env lean --run Main.lean
```

`lake build` checks the proof library without external packages or Mathlib.
Each public theorem prints its axiom dependencies. Proofs use no `sorry`,
custom axioms, `native_decide`, or unchecked computation. Built-in `propext`
and `Quot.sound` appear in some proof terms; other theorems use no axioms.

| Module | What is proved |
| --- | --- |
| `Normalization` | For arbitrary integer bounds and a valid fallback, numeric normalization produces a bounded value, preserves valid input, rejects invalid input to the fallback, and is idempotent. For lists of arbitrary length, scale normalization preserves required length, bounds, and strict order, preserves valid lists, rejects invalid lists, and is idempotent. |
| `Tokens` | The concrete numeric and ordered-scale defaults corresponding to `src/tokens.js` satisfy those predicates. Their normalizers always produce valid results and are idempotent. |
| `Harness` | The first completion has one message and subsequent completions add two. The prospective message-budget guard implies the completed-turn limit for every positive natural-number maximum. |

The predicates, algorithms, and theorems are mathematical abstractions. They do
not execute or formally translate JavaScript. In particular, numeric proofs use
integers rather than IEEE-754 values. They do not prove JavaScript number/type
classification, CSS validity, contrast calculations, input getters, parsing,
browser semantics, rendering, service authorization, or model behavior. The
JavaScript differential checks connect sampled production behavior to the Lean
model; sampling is regression evidence, not a refinement proof.

## Executable differential oracle

The interpreter reads one JSON request per line and writes one JSON result per
line. It exits nonzero for invalid operations or non-integral JSON numbers,
rather than rounding or claiming to model unsupported fractional behavior.
Missing values and nonnumber JSON values represent rejected numeric input.

```json
{"op":"normalize","field":"gap","value":17}
{"op":"scale","field":"spacing","value":[4,8,12,16,24,32]}
{"op":"scale","field":"zIndex","value":[0,1300,1400]}
```

The corresponding output lines are `17`, `[4,8,12,16,24,32]`, and
`[0,1300,1400]`.

`normalize` accepts `gap`, `radius`, `elevation`, `blur`, `fontScale`, and
`duration`. `scale` accepts `spacing`, `radius`, `zIndex`, and `breakpoints`.
For object-backed groups the bridge supplies values in canonical key order:
`surface, modal, notification` or `xs, sm, md, lg, xl`. Each object entry receives
its own bounded fallback before the group-wide ordering check, matching the
production algorithm. Missing entries use defaults and extra entries are ignored.
Spacing/radius arrays use all-or-default validation.

Use the interpreter for the oracle instead of generating a native executable;
this also avoids relying on the pinned toolchain's native linker compatibility
with the host operating system.
