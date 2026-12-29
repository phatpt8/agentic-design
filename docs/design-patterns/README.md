# Design patterns

**Status:** Draft framework with documented patterns; no complete pattern implementations are implied.

**Scope:** Reusable solutions for recurring interface problems across products, including enterprise and creative applications.

Design patterns describe how people, content, and interface elements work together to accomplish a task. They shape the system's look and feel through consistent visual hierarchy, language, interaction, and use of foundation tokens. A pattern can be used directly when it fits the problem or adapted as the starting point for a business-specific solution.

## How to use patterns

1. Start with the user's goal, context, constraints, and the problem to solve.
2. Choose a documented pattern whose intended use and limitations fit the task. Review its accessibility, platform, content, and interaction guidance.
3. Apply the system's foundation tokens and available components. Adapt the pattern when business needs require it, preserving its intent and accessibility requirements.
4. Evaluate the resulting experience with representative content, states, devices, and users. Document meaningful adaptations and feed reusable discoveries back into the system.

Patterns are guidance for composing experiences. Foundation tokens express design decisions; components provide reusable interface building blocks; patterns explain how those pieces work together in a specific context. A pattern does not guarantee that a complete page or product is accessible: apply the [accessibility standard](../accessibility/README.md) to the finished experience.

## Principles

- **Clear and intuitive:** Make the purpose, next action, and outcome understandable. Use familiar language and predictable interactions.
- **Consistent and adaptable:** Preserve shared visual and behavioral conventions while accommodating product, platform, and business context.
- **Efficient for complex work:** Support frequent tasks and dense information without sacrificing clarity or accessibility.
- **Accessible and inclusive:** Address keyboard use, assistive technology, content, contrast, user preferences, and responsive layouts as part of the pattern.
- **Explicit about states:** Account for relevant empty, loading, success, error, and permission states when a pattern is specified.
- **Evidence informed:** Base guidance on user needs and validate it in context; record limitations and tradeoffs.

## Pattern documentation

Each future pattern should document its problem and user goal; when to use it and when to choose another approach; structure and content; interaction and states; accessibility and platform considerations; foundation tokens and components used; adaptation guidance; and evidence or open questions. Add examples when the pattern and supporting components exist.

## Pattern catalog

- [Secure server-backed form](secure-form.md) — a native form contract, local reference flow, and server-side responsibilities.
- [Scene editor](scene-editor.md) — a draft contract for selection, movement, layers, recovery and accessible alternatives.
- [Asset catalog](asset-catalog.md) — names, categories, capabilities and provenance for consumer-owned assets.
- [Interfaces for children](child-friendly.md) — age-aware guidance and research considerations.
- [Media editor](media-editor.md) — a draft contract for media input, editing, preview, export, recovery and validation.
- [Responsive page shell](responsive-page-shell.md) — a draft web pattern for page landmarks, header, optional hero and sidebar, content, footer, tokens, responsive behavior, and no-JavaScript use.

Pattern entries should progress from problem statement to documented composition, implementation examples, contextual evaluation, and reviewed publication. Record an owner, supported targets, dependencies, known gaps, and compatibility notes before marking a pattern as reviewed.
