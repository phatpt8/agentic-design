# Design patterns

**Status:** Accepted pattern-authoring guidance with an initial runnable settings-form reference. Implementation availability and qualification remain target-specific.

**Scope:** Reusable solutions for recurring user tasks, beginning with the simplest complete solution and preserving product quality as requirements evolve.

Design patterns describe how people, content, and interface elements work together to accomplish a task. They shape the system's look and feel through consistent visual hierarchy, language, interaction, and use of foundation tokens. A pattern can be used directly when it fits the problem or adapted as the starting point for a business-specific solution.

Patterns occupy a distinct level in the [shared hierarchy](../components/hierarchy.md): they explain task composition and recovery, while components expose reusable UI contracts and product features own business data and navigation. A pattern can include a reusable composite without becoming that component's API. Apply one quality model throughout; [adoption guidance](../components/adoption.md) starts with a complete task and adds coordination or release responsibilities when reuse and risk require them.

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

| Pattern | Contract and reference | Availability |
| --- | --- | --- |
| [Settings form](settings-form.md) | Validation, loading, saving, recovery, unknown outcomes, permissions and revision conflicts; one shared core applies to every supported scenario. | Native HTML/CSS/JavaScript with progressive POST and a deterministic local mock service. Automated regressions are supplied; manual assistive-technology and production-service qualification remain consumer responsibilities. |

New entries progress from problem statement to documented composition, implementation examples, contextual evaluation, and reviewed publication. Record ownership, supported targets, dependencies, known gaps, and compatibility notes. This first reference is not an implemented generator or a promise of framework/native parity.
