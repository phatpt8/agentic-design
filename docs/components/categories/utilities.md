# Utilities

**Purpose:** Provide a small, well-defined capability that supports component composition or delivery.

## Design requirements

- Prefer native HTML, CSS and platform APIs before introducing a helper. Each utility must name its responsibility, supported targets, dependencies, initialization and cleanup, and failure or fallback behavior.
- A utility must not silently remove semantics, focus visibility, user preferences, or a no-JavaScript path that the underlying feature can support.
- Measure actual runtime and bundle cost where applicable. Static CSS or markup does not need JavaScript solely to fit an abstraction.

## Component documents

None yet. [Layout primitives](../layout.md) are cataloged under Layout; their documented utilities are not a separate general-purpose utility library.

See the [shared category direction](README.md#shared-direction) and [implementation guidance](../implementation.md).
