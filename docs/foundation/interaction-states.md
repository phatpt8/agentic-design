# Interaction states

**Status:** Accepted shared state vocabulary. States and examples define authoring requirements; they do not establish implemented component availability.

## Purpose

Interaction states communicate what a control is, what it can do, and what is happening after an action. Define behavior and accessible meaning alongside appearance. A state may be relevant to one component or input method and not another.

## Shared vocabulary

| State | Meaning | Design and behavior guidance |
| --- | --- | --- |
| Default | The control is available and idle. | Show its purpose and available action. |
| Hover | A pointer is over the control. | Provide optional feedback; never make hover the only way to discover essential content. Touch devices may not support hover. |
| Focus | The control receives keyboard or other input focus. | Keep an identifiable indicator visible and expose focus through the platform. |
| Pressed | An action is being activated, or a toggle button has a persistent pressed value. | Distinguish temporary activation from a persistent toggle state in the component contract. |
| Selected | An item or option is chosen. | Indicate selection visually and programmatically using the appropriate control semantics. |
| Disabled | An action is unavailable. | Prevent activation and explain the reason where useful. Follow the platform's focus and semantic conventions. |
| Loading | Work is in progress. | Preserve context, communicate progress or waiting, and define whether actions remain available. |
| Error | An input or operation needs attention. | Describe the error in text and associate it with the relevant control or status. |
| Success | An operation has completed successfully. | Confirm the outcome when needed without interrupting the next task. |

## Combining states

States can coexist: a selected option can receive focus, an invalid field can be focused, and a loading control can be unavailable. A component contract must specify which combinations are valid, how they appear, what is announced, and what actions remain possible. Focus must remain visible alongside validation or selection styling. Do not impose a universal priority order that hides important information.

## Input and platform behavior

- Define keyboard, pointer, touch, and assistive-technology behavior for the inputs the target supports. Do not require hover or a gesture as the sole path to a task.
- Prefer native controls and platform accessibility APIs. On the web, use semantic HTML first; use ARIA roles and states only when necessary and implement the associated behavior.
- Respect reduced motion, forced colors, text scaling, and platform settings. Any motion must have an appropriate reduced-motion alternative.
- Define focus movement and restoration for interactions that change context. Do not move focus unexpectedly.

## Visual and accessible feedback

Use semantic tokens for surfaces, text, borders, icons, and focus indicators; document state-specific overrides where necessary. Validate contrast in each actual combination and theme. Do not convey state by color or animation alone. Preserve a clear label and programmatic name, role, value, and state. Use status announcements for meaningful updates without repeatedly interrupting the user.

## Contract checklist

For each state record its trigger, appearance, accessible semantics, supported inputs, available actions, transitions, and exit conditions. Document relevant combinations and platform differences. Verify the actual rendered component in context; these guidelines do not establish conformance on their own.

See [component contracts](component-contracts.md), [motion](motion.md), and [accessibility requirements](../accessibility/requirements.md).
