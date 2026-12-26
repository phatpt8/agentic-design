# Component documentation template

Use this structure when a component is proposed. Do not mark a component as available until its implementation and evidence exist.

## At a glance

Start with a short table: purpose, composition level, primary category, canonical contract, ownership scope, when to use a different control, platform element/control, contract status, per-target implementation/evaluated scope, and known gaps. Keep it proportional to the component. Make proposed APIs and tokens visibly distinct from shipped artifacts; follow the [hierarchy](hierarchy.md).

## Identity

- Name and status; owner and version.
- Explain the name and distinction from similar components using the [naming convention](naming.md).
- User goal, intended use, and when to choose another element.
- Supported targets, versions, and known limitations.
- Distinguish specification status from delivery and support commitments for each target. Do not label an initial wrapper stable or enterprise-ready because its foundation policy is accepted. Record an actual owner or state that ownership is unassigned; do not invent one.

## Contract

- Anatomy, required and optional content, and labeling requirements.
- Native element or platform control and rationale. For web targets, describe live state properties, meaningful source order, naming/description relationships, and hidden/disabled behavior; follow [semantic HTML guidance](../foundation/semantic-html.md).
- Props or attributes, types, defaults, events, refs, state ownership, and valid combinations.
- Variants, interaction and validation states, transitions, and expected behavior for each supported input.
- Required theme tokens and fallbacks; mode and platform differences.
- Accessibility semantics and name source; keyboard behavior; focus on entry, validation, dismissal, navigation, and focused-item removal; announcement timing; and consumer responsibilities. Use the [practical patterns](../accessibility/practical-patterns.md).

## Implementation and usage

- Confirmed consumer context and supporting project files; unresolved architecture questions; folder/public-entry and runtime/platform boundaries; data/cache versus interaction-state ownership; lazy-loading, cleanup, and failure behavior. Use the [core structure guide](../foundation/component-structure.md) and only the applicable technology branch. State which production bundle or startup checks were actually performed.
- Implementation and copyable usage for the selected target profiles; state platform, language, framework or no-framework choice, styling, and versions.
- For default web profiles, provide semantic HTML with CSS or Tailwind, vanilla JavaScript/TypeScript where needed, or React/Vue integration as selected. Document setup, cleanup, native attributes and refs where relevant.
- Progressive enhancement and no-JavaScript behavior for applicable web outputs; equivalent lifecycle and fallback behavior for other targets.
- Dependencies, assets, browser or platform support, and integration instructions.
- Future target implementations only when they exist; explicitly mark unsupported targets.

## Evaluation and maintenance

- Acceptance criteria and validation for behavior, types, accessibility, responsive layouts, themes, and user preferences.
- Test environments and evidence, including manual checks and known limitations. Record artifact identity, target profile, states/themes, browser/OS/assistive-technology versions, expected/observed outcomes, evaluator, date, and retest owner using the [maintenance template](../accessibility/maintenance.md#evidence-and-defect-templates).
- Change history, compatibility impact, and migration guidance.
- For shared adoption, name the release/support owner, consumer impact, migration/deprecation and recovery plan, and any scoped exception. Use the [adoption gates](adoption.md#make-promotion-and-release-criteria-explicit); a small team can combine roles, while required behavior, accessibility, and evidence honesty remain unchanged.
