# Component documentation template

Use this structure when a component is proposed. Do not mark a component as available until its implementation and evidence exist.

## Identity

- Name and status; owner and version.
- User goal, intended use, and when to choose another element.
- Supported targets, versions, and known limitations.

## Contract

- Anatomy, required and optional content, and labeling requirements.
- Native element or platform control and rationale. For web targets, describe live state properties, meaningful source order, naming/description relationships, and hidden/disabled behavior; follow [semantic HTML guidance](../foundation/semantic-html.md).
- Props or attributes, types, defaults, events, refs, state ownership, and valid combinations.
- Variants, interaction and validation states, transitions, and expected behavior for each supported input.
- Required theme tokens and fallbacks; mode and platform differences.
- Accessibility semantics and name source; keyboard behavior; focus on entry, validation, dismissal, navigation, and focused-item removal; announcement timing; and consumer responsibilities. Use the [practical patterns](../accessibility/practical-patterns.md).

## Implementation and usage

- Implementation and copyable usage for the selected target profiles; state platform, language, framework or no-framework choice, styling, and versions.
- For default web profiles, provide semantic HTML with CSS or Tailwind, vanilla JavaScript/TypeScript where needed, or React/Vue integration as selected. Document setup, cleanup, native attributes and refs where relevant.
- Progressive enhancement and no-JavaScript behavior for applicable web outputs; equivalent lifecycle and fallback behavior for other targets.
- Dependencies, assets, browser or platform support, and integration instructions.
- Future target implementations only when they exist; explicitly mark unsupported targets.

## Evaluation and maintenance

- Acceptance criteria and validation for behavior, types, accessibility, responsive layouts, themes, and user preferences.
- Test environments and evidence, including manual checks and known limitations. Record artifact identity, target profile, states/themes, browser/OS/assistive-technology versions, expected/observed outcomes, evaluator, date, and retest owner using the [maintenance template](../accessibility/maintenance.md#evidence-and-defect-templates).
- Change history, compatibility impact, and migration guidance.
