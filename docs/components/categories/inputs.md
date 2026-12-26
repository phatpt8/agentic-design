# Inputs

**Purpose:** Start an action or enter a value. Start with the native form control or platform control appropriate to the task.

## Design requirements

- Use visible, programmatically associated labels and instructions. Group related controls when their relationship needs to be communicated.
- Prefer native, uncontrolled values and standard form events, validation, reset, submission and `disabled` behavior when they meet the task. The current React controls also forward their documented native controlled props (`value` or `checked`) for deliberate application-owned state; provide appropriate change handling or deliberate read-only behavior where supported, and do not mix or switch modes. Advanced managed form flows and composite widgets need their own contracts.
- Preserve keyboard and touch operation, accessible names, error identification, focus and recovery. Keep native server-backed forms usable without JavaScript when the endpoint exists.
- Use documented tokens and fallbacks; check contrast, focus visibility, target size, text resizing and forced colors in context. Native controls may vary across browsers and operating systems.

## Component documents

- [Button](../button.md) — native action control and initial unstyled React wrapper. Use a link for navigation.
- [Label](../inputs/label.md) — native form label and initial unstyled React wrapper.
- [Textarea](../inputs/textarea.md) — native multiline text control and initial unstyled React wrapper.
- [Text field](../inputs/text-field.md) — initial unstyled React native text-entry wrapper.
- [Checkbox](../inputs/checkbox.md) — initial unstyled React native checkbox wrapper.
- [Radio buttons](../inputs/radio.md) — initial unstyled React native radio wrapper.
- [Select](../inputs/select.md) — initial unstyled React native single-select wrapper.

These controls have initial unstyled React wrappers and a standalone native HTML example. Labels, group structure and server behavior are supplied by the consumer.

See the [shared category direction](README.md#shared-direction), [component principles](../principles.md), and [accessibility patterns](../../accessibility/practical-patterns.md).
