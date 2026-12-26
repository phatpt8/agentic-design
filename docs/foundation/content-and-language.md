# Content and language

**Status:** Accepted content policy. Product-specific terminology, locale coverage, and approved translations are declared by each consumer; this policy does not establish a localization runtime or validated translations.

## Purpose

Clear content helps people understand an interface, make decisions, and recover from problems. Design content alongside interaction and layout, with language that supports the user's task and works across platforms and locales.

## Defaults and ownership

Use a plain, factual, respectful voice with action-oriented labels and consistent terms. Documentation and standalone examples use English by default; application output inherits the consumer's explicit source locale and reviewed copy. Do not equate an English example with product locale support. Foundation maintainers own shared terminology; product/content owners approve domain language and translations.

Keep messages in the host's existing localization/content layer. Declare source locale, supported locales, formatting rules, and fallback per target. Missing strings use the declared source-locale fallback and produce a diagnostic; missing legal, safety-critical, or task-critical content blocks a complete export until resolved. Never fabricate a translation or product fact to fill a gap. A new locale requires content review, script/font coverage, long-text/RTL checks as relevant, and accessible names/status/error evaluation.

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

## Evaluation and publication gates

Review representative flows with real content, screen readers, enlarged text, long translations, and right-to-left layouts. Involve people familiar with the language and context. Publish locale coverage and terminology ownership alongside the target's evidence; an agent-generated translation is a proposal until reviewed under the consumer's content process.

See [typography](typography.md), [responsive layout and density](responsive-layout-and-density.md), and the [accessibility standard](../accessibility/README.md).
