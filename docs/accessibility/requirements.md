# Accessibility requirements

These are project requirements and design expectations, not a complete restatement of WCAG. The [WCAG 2.2 success criteria](https://www.w3.org/TR/WCAG22/#guidelines) and their exceptions govern any web conformance assessment.

## Perceivable

- Provide text alternatives for meaningful non-text content; mark purely decorative graphics appropriately. Provide captions and other media alternatives when applicable.
- Do not use color, position, shape, sound, or motion as the sole means of conveying information or state. Pair status colors with text, icons, or other cues.
- Meet applicable contrast criteria: generally at least 4.5:1 for normal text and 3:1 for large text, and 3:1 for visual information needed to identify controls and meaningful graphics. Apply WCAG's definitions and exceptions. Verify actual foreground/background pairs, including state, transparency, gradients, and theme variants.
- Support text resizing, reflow, zoom, user-selected colors and contrast settings without clipping essential content or losing functionality. Avoid fixed text containers that prevent expansion.
- Ensure focus indicators, control boundaries, error messages, and selection states remain perceivable in each supported theme and context.

## Operable

- Make every function available by keyboard without a keyboard trap. Provide logical focus order and clearly visible focus; do not obscure focused controls with sticky content or overlays.
- Use familiar interaction patterns for menus, dialogs, tabs, and other widgets. Restore focus when an overlay closes and manage focus when a context changes.
- Provide sufficiently sized targets and spacing; meet WCAG 2.2 target-size requirements and their exceptions on web. Follow platform guidance for native touch targets.
- Respect reduced-motion preferences and offer a non-motion equivalent for essential feedback. Avoid content that flashes in a way that violates WCAG thresholds. Give users control over applicable moving or auto-updating content.
- Avoid requiring timed responses, dragging, path-based gestures, or a particular input method when an accessible alternative is feasible. Apply the relevant WCAG criteria and exceptions.

## Understandable

- Use clear labels, instructions, predictable navigation, and consistent control behavior. Do not rely on placeholder text as the only label.
- Identify errors in text and associate them with the relevant field. Where known, provide useful correction guidance. Do not communicate validation state only through color.
- Make changes of context predictable. Avoid unexpected submission or navigation on focus or input.
- Support language identification, localization, right-to-left layouts, and content expansion where relevant.

## Robust

- Prefer semantic HTML and native controls on the web. Use ARIA only when needed and provide correct names, roles, values, and states; ARIA does not add behavior by itself.
- Expose state changes and status messages programmatically. Make icon-only controls explicitly named. Do not hide meaningful content from assistive technologies.
- Support documented browser and assistive-technology combinations. All adapters, including React and Vue, must preserve required semantics and event behavior. Test the rendered or native output; framework choice does not establish accessibility.

## Foundations and authoring

- Provide documented, accessible default color pairs and focus treatments. Color tokens alone do not guarantee contrast: validate combinations in their actual context.
- Support scalable typography, sufficient spacing, platform preferences, and nonessential-motion alternatives. Never depend on shadow or blur alone to distinguish important controls or layers.
- Foundation Studio itself must meet the web target. When it authors token values, present usable labels and clear feedback, allow keyboard operation, and help users identify combinations that may fail contrast requirements. Exported values require review in their final usage context.
- Component documentation must describe required labels, keyboard behavior, states, accessibility constraints, supported platforms, and consumer responsibilities.

## Dynamic experiences and recoverability

- Specify focus on entry, validation, dismissal, route changes, and removal of the focused item. Preserve meaningful focus during ordinary data updates.
- Announce useful settled outcomes through appropriately scoped status mechanisms; do not announce every streamed token or real-time row. Retain visible status and accessible stop, retry, and recovery actions where needed.
- Provide an evaluated accessibility strategy for virtualized content, including reachable content, header relationships, logical positions, and focus retention. Use an equivalent usable alternative when support is inadequate.
- Support authentication assistance such as password managers and paste; evaluate WCAG 2.2 requirements for accessible authentication, redundant entry, consistent help, and non-dragging pointer alternatives where applicable.

See [practical patterns](practical-patterns.md) for examples, exact criterion distinctions, and source links. These examples supplement all applicable WCAG A/AA requirements; they are not a complete criterion checklist.

## Maintaining the requirements

Track affected contracts, implementation profiles, states, and complete journeys when a change is made. Record checks actually run and manual work still pending. Follow the [maintenance playbook](maintenance.md) for the proposed support matrix, retest triggers, ownership, and evidence records. An accessibility fix must preserve meaningful content and behavior rather than merely suppress a checker result.
