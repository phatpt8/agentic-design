# Practical accessibility patterns

**Status:** Implementation guidance and illustrative examples, not evaluated components or conformance evidence. Apply the [requirements](requirements.md) and evaluate the rendered experience under the selected [target profile](../target-profiles.md). Examples use web standards so the same behavior can be implemented with vanilla JavaScript/TypeScript, React, Vue, or another technology. Native targets need their own semantics and tests.

For the underlying browser model, see [semantic HTML, DOM, CSSOM, and accessibility representations](../foundation/semantic-html.md). Its hiding/state matrix explains why visual disappearance, keyboard availability, and accessibility exposure need separate checks.

## Start with the accessibility contract

Before choosing syntax, describe what a person can perceive and do: the control's purpose, name, state, available actions, feedback, and focus destination. Record these in the [component contract](../foundation/component-contracts.md). A screenshot cannot capture this contract.

Prefer native HTML: buttons perform actions, links navigate, labels name form controls, and `fieldset`/`legend` group related inputs. Use headings for document structure and landmarks for major regions. Provide a visible-on-focus skip link to the main content in repeated page shells. Set the page language and identify language changes where needed. Keep DOM order meaningful; CSS ordering must not create a contradictory reading or keyboard sequence.

Adding `role="button"` to a generic element does not implement keyboard activation, disabled behavior, or form semantics. An ordinary navigation list does not need ARIA menu behavior. Do not add positive `tabindex` values or make every table cell and card a Tab stop.

Keep visible wording in the accessible name so speech-input users can refer to what they see. An icon-only action needs a meaningful name, such as “Delete invoice 103”; decorative icons inside an already named button should be hidden from assistive technologies. Verify the computed name rather than assuming an `aria-label` improves it. See [Label in Name, SC 2.5.3](https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html).

## Forms: label, explain, recover

Use a persistent visible label, suitable input type, autocomplete token, and instructions before submission. Placeholders are optional examples, not labels. Preserve entered values after validation or network failure. Group errors with their fields and provide a clear recovery action.

This static fragment illustrates the **post-validation error state**, not a complete submission implementation:

```html
<form action="/profile" method="post">
  <section id="profile-errors" tabindex="-1"
           aria-labelledby="profile-errors-title">
    <h2 id="profile-errors-title">Your profile was not saved</h2>
    <ul><li><a href="#profile-email">Enter a valid email address</a></li></ul>
  </section>

  <label for="profile-email">Email address (required)</label>
  <p id="profile-email-hint">We use this to send account updates.</p>
  <input id="profile-email" name="email" type="email" required
         autocomplete="email" aria-invalid="true"
         aria-describedby="profile-email-hint profile-email-error">
  <p id="profile-email-error">Enter an address such as name@example.com.</p>
  <button type="submit">Save profile</button>
</form>
```

In the initial valid or unvalidated state, omit the error summary and error paragraph, omit `aria-invalid`, and reference only the hint. After a client-rendered failed submission, commit the errors before focusing the summary with `focus()`; verify that its links move focus to the corresponding fields in supported browsers. Server-rendered failures also need a descriptive page title and a discoverable summary. Generate unique IDs when multiple forms are present.

Choose a deliberate feedback strategy: focusing the summary or first invalid field can be appropriate; announcing every field as an assertive alert at the same time is disruptive. Clear stale errors and associations when resolved. Client validation helps usability; server validation remains necessary. The [WAI form notification guidance](https://www.w3.org/WAI/tutorials/forms/notifications/) explains error summaries and field associations.

For login and recovery, allow password managers, autofill, and paste, including into one-time-code fields. Do not require memorization or transcription without an allowed alternative or assistance mechanism. Check the criterion's exceptions rather than banning all authentication challenges indiscriminately. See [Accessible Authentication, SC 3.3.8](https://www.w3.org/WAI/WCAG22/Understanding/accessible-authentication-minimum.html).

## Focus is a lifecycle, not a CSS rule

| Event | Contract to specify and test |
| --- | --- |
| Enter a page or application route | Update the title; for a client-side context change, choose an intentional heading/main focus destination when appropriate. Do not move focus on ordinary data refresh. |
| Open a modal | Give it an accessible name, choose initial focus appropriate to its content, make the background unavailable, and keep keyboard navigation inside while open. |
| Close a modal | Support expected dismissal, normally Escape and a visible close action; return focus to the invoker or a logical fallback if it was removed. |
| Delete or hide a focused item | Move focus to a meaningful remaining item or section; do not let it fall unpredictably to the document body. |
| Display submission errors | Make errors discoverable and associate them with fields; apply the documented summary/field focus strategy. |
| Open a tooltip or hover panel | Also support keyboard access and applicable dismissible, hoverable, persistent behavior. Do not put essential instructions only in a hover state. |

The [modal dialog pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) describes focus and dismissal behavior. A modal attribute or role alone is not proof of correct behavior; native `<dialog>` and custom implementations both need testing with actual content. [Content on Hover or Focus, SC 1.4.13](https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html) includes applicability and exceptions for temporary content.

AA requires visible keyboard focus under SC 2.4.7. [SC 2.4.11](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) additionally prevents author-created content from entirely hiding the focused component, subject to its notes. The project should aim for the whole control and indicator to remain visible. [Focus Appearance, SC 2.4.13](https://www.w3.org/WAI/WCAG22/Understanding/focus-appearance.html), is AAA; do not present its area formula as an AA requirement.

```css
/* Illustrative values: evaluate against each actual adjacent background. */
:focus-visible {
  outline: 3px solid var(--focus-ring, #005fcc);
  outline-offset: 3px;
}

/* Match this value to the actual sticky header at each breakpoint. */
html { scroll-padding-block-start: var(--sticky-header-offset, 5rem); }
[id] { scroll-margin-block-start: 1rem; }

@media (forced-colors: active) {
  :focus-visible { outline-color: Highlight; }
  .action { border: 1px solid ButtonText; }
}

@media (prefers-reduced-motion: reduce) {
  .panel { animation: none; transition: none; }
  html { scroll-behavior: auto; }
}
```

Keep a usable focus fallback in supported environments, check ancestor clipping and overlays, and test controls at page boundaries. Do not remove outlines without a tested replacement. Avoid blanket `forced-color-adjust: none`; shadows and background fills can disappear in forced-colors modes. Removing animation must preserve final state and feedback; logic must not depend solely on an animation completion event.

## Themes, density, zoom, and text

| Check | Practical acceptance procedure |
| --- | --- |
| Text contrast | Measure actual foreground/background pairs: 4.5:1 for normal text or 3:1 for large text, using WCAG's large-text definition. Include errors, placeholders, selected states, themes, images, and transparency. |
| Controls and graphics | Evaluate the visual information needed to identify controls and meaningful graphics at 3:1 against adjacent colors, with the criterion's exceptions. Not every decorative border needs this ratio. |
| Text resizing | Test text at 200% without loss of content or function; do not rely only on a full-page screenshot at normal scale. |
| Reflow | For horizontal writing, evaluate at a viewport equivalent to 320 CSS pixels wide, commonly 400% zoom from 1280 CSS pixels. Avoid requiring both horizontal and vertical scrolling except where two-dimensional layout is essential. |
| Text spacing | Override line height to 1.5 times font size, paragraph spacing to 2 times, letter spacing to 0.12 times, and word spacing to 0.16 times. Content and controls must remain usable; these are override tolerances, not required default typography. |
| Target size | For web pointer targets, evaluate 24 by 24 CSS pixels or a permitted exception, including the precise spacing test. Prefer more generous targets where practical. Density settings must preserve this evaluation. |

See [text contrast](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html), [non-text contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html), [reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html), [text spacing](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html), and [target size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) for definitions and exceptions. Inactive controls have contrast exceptions, but still need understandable state and a usable path forward. A larger ergonomic design target is not the AA minimum.

Tokens need an approved **pairing and state matrix**, not a list of individually “accessible colors.” Re-evaluate combinations after customization. Test forced colors, long translations, right-to-left content, text expansion, and light/dark modes. Scope necessary horizontal table scrolling to the table rather than forcing the entire page sideways; a reflow exception does not excuse clipped cell content or inaccessible controls.

## Dynamic content, agents, and real-time data

Create a persistent status region before updating its text. For example:

```html
<p id="results-status" role="status" aria-atomic="true"></p>
```

```js
// Run after the final result set has been committed to the interface.
document.querySelector('#results-status').textContent =
  '18 results. Filters applied.';
```

Use concise, meaningful updates without moving focus. Reserve interruptive alerts for urgent information. Do not put an entire dashboard or streaming transcript in an assertive live region. Keep visible status and recovery actions available; live announcements alone are transient. Test repeated messages and whether updates actually announce in the supported combinations. See [Status Messages, SC 4.1.3](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html).

For agent interfaces, announce milestones such as “Draft ready” rather than every token. Expose generating, stopped, failed, and retry states; provide keyboard-operable stop/retry actions and retain the draft when recovery is possible. Present proposed actions and results in readable document order. Do not steal focus when generation finishes, and let users find the completed response later.

For real-time tables and filters:

- Start with a semantic table, caption, and associated headers. Put sorting actions in buttons and expose sort direction on the relevant header. Interactive controls inside cells do not automatically require a grid widget. See the [table pattern](https://www.w3.org/WAI/ARIA/apg/patterns/table/).
- Preserve the filter input, selection, and logical focus when results update. Announce a settled result count; avoid announcing every keystroke or arriving row. Keep loading, empty, stale, and error states distinct and provide meaningful recovery.
- Where SC 2.2.2 applies, provide pause, stop, hide, or update-frequency control as appropriate; document any essential exception. Pausing visual updates must not falsely imply that underlying data is current. See [Pause, Stop, Hide](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html).
- Treat virtualization as a separate accessibility design decision. Preserve header relationships and logical row/column positions, prevent focused controls from being unmounted, and verify navigation beyond the rendered window. Correct counts and indices alone do not make unrendered content reachable. See [grid and table properties](https://www.w3.org/WAI/ARIA/apg/practices/grid-and-table-properties/).
- If a virtualized experience cannot be made usable in supported environments, provide an equivalent evaluated route such as pagination with the same data and actions. An export alone does not replace an inaccessible interactive workflow.

## Common WCAG 2.2 maintenance traps

| Change | Tip and source |
| --- | --- |
| Drag-and-drop ordering | Add click/tap controls such as Move up/down, as well as keyboard support. A keyboard alternative alone does not satisfy the single-pointer requirement. [SC 2.5.7](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html). |
| Multi-step forms | Reuse or allow selection of information already provided in the same process, subject to exceptions. [SC 3.3.7](https://www.w3.org/WAI/WCAG22/Understanding/redundant-entry.html). |
| Shared help widgets | Keep repeated help mechanisms in a consistent relative order across pages unless the user initiates a change. This does not require adding help where none exists. [SC 3.2.6](https://www.w3.org/WAI/WCAG22/Understanding/consistent-help.html). |
| Framework or styling changes | React/Vue components must preserve native semantics, names, focus, IDs, and states in rendered output. CSS resets and Tailwind utility changes can remove outlines, hide text, reorder content, or shrink targets. Test the output, not just the source syntax. |
| New adapter or language | Re-map the same observable contract to that target's native accessibility APIs and re-evaluate; never inherit a conformance claim from another implementation. |

Use the [maintenance playbook](maintenance.md) to turn these patterns into owned release and regression checks.
