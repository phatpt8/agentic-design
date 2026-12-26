# Feedback

**Purpose:** Communicate the outcome or current status of an action or process.

## Design requirements

- Make the message clear and actionable, including recovery when a process fails. Do not rely on color, an icon, or animation alone.
- Distinguish visible static content from updates that need announcement. Choose appropriate status or alert semantics for the situation; do not announce every change or move focus automatically.
- Prefer static, server-rendered feedback where practical. Client-driven progress or updates require explicit state, announcement and no-JavaScript behavior in their own contracts.

## Component documents

- [Progress](../feedback/progress.md) — a native determinate or indeterminate progress indicator.
- [Skeleton](../feedback/skeleton.md) — a static, decorative loading placeholder.
- [Spinner](../feedback/spinner.md) — a loading indicator with a visible label and reduced-motion support.
- [Alert](../feedback/alert.md) — a static message with opt-in live-region semantics.

See the [shared category direction](README.md#shared-direction) and [accessibility patterns](../../accessibility/practical-patterns.md).
