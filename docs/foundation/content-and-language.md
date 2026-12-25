# Content and language

**Status:** Draft guidance. Product voice, terminology, localization support, and content governance remain open decisions.

## Purpose

Clear content helps people understand an interface, make decisions, and recover from problems. Design content alongside interaction and layout, with language that supports the user's task and works across platforms and locales.

## Writing for interfaces

- Use familiar, specific words and consistent terms for the same concept. Name controls for the action or destination they provide.
- Put the information needed for a decision near the relevant control. Keep labels and instructions concise without removing necessary context.
- Give inputs persistent, visible labels. Placeholder text can provide an example but must not be the only label.
- Explain outcomes and status changes clearly. For errors, identify the problem and offer a practical correction when known; connect the message to the relevant field or action.
- Use inclusive, respectful language. Avoid unnecessary jargon, unexplained abbreviations, and instructions that depend only on color, position, shape, or sensory ability.
- Make link text and accessible names meaningful in context. Icon-only controls need an accessible name; decorative icons should not create redundant announcements.

## Localization and internationalization

- Keep translatable content separate from code and avoid constructing sentences from fragments that cannot be reordered or translated naturally.
- Support language and locale metadata, plural rules, date and time formats, numbers, currencies, and appropriate text direction. Do not infer a person's language from location alone.
- Accommodate longer or shorter translations, different scripts, and text scaling. Allow wrapping and layout expansion; avoid fixed-width assumptions and truncation of essential information.
- Use logical layout directions where appropriate and review right-to-left behavior, including which directional icons should be mirrored.
- Define fallback behavior for unavailable translations and fonts. Check that names, labels, and announcements remain understandable in each supported locale.

## Content in contracts and generated output

Component contracts should identify required labels, descriptions, status and error messages, accessible names, and responsibilities of the consuming product. A design pattern can add guidance for the language of a complete task. See [component contracts](component-contracts.md) and [design patterns](../design-patterns/README.md).

An agent may propose copy or translations, but it should identify assumptions and content that requires product or language review. It must not treat a placeholder as an approved label, invent product facts, or claim a translation has been validated without evidence. Generated code should keep content localizable and preserve the association between controls and their instructions or errors.

## Evaluation and open decisions

Review representative flows with real content, screen readers, enlarged text, long translations, and right-to-left layouts. Involve people familiar with the language and context where possible. Product voice, terminology ownership, supported locales, translation workflow, and fallback policy are not yet defined.

See [typography](typography.md), [responsive layout and density](responsive-layout-and-density.md), and the [accessibility standard](../accessibility/README.md).
