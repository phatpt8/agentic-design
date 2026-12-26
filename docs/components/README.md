# Components

**Status:** Accepted component authoring and organization rules. The catalog has initial web implementations with component-specific limits; this is not a blanket stable-support or accessibility-conformance claim.

Components are reusable interface elements defined by their purpose, semantics, appearance, and behavior. Agentic Design starts with focused primitives, sometimes called atoms, and composes them into reusable interactions and complete tasks when needed. Start with the simplest complete solution and preserve the same product quality requirements as it evolves.

An atom should have one clear responsibility, a small and intuitive API, minimal runtime and dependencies, and behavior that follows the platform. Define it through a shared [component contract](../foundation/component-contracts.md), then provide target-specific implementation and evidence. Small does not mean stripping away accessible behavior or required states.

## Hierarchy

1. **[Foundations](../foundation/README.md)** define shared design roles, accessibility, content, and adaptation rules.
2. **[Components](hierarchy.md#distinguish-primitive-and-composite-components)** provide primitive or coordinated composite UI contracts.
3. **[Patterns](../design-patterns/README.md)** explain recurring task composition, states, sequence, and recovery. The [settings form](../design-patterns/settings-form.md) is the first native-web reference, with stated qualification limits.
4. **Product experiences** integrate those contracts with domain data, authorization, navigation, and complete journeys in the consuming product.

Read the [hierarchy and ownership guide](hierarchy.md) for boundaries and examples. [Categories](categories/README.md) group components by purpose; targets, lifecycle, evidence, and ownership are separate dimensions. A connected product feature or a brand is not a new primitive category.

## Start simple and evolve deliberately

Start with one real task, available native controls/primitives, a clear feature owner, and focused end-to-end checks. Add shared ownership, qualified support ranges, release/migration practices, or domain extensions when actual reuse, impact, or risk requires them. Use the [adoption guide](adoption.md) to evolve deliberately while preserving the same product quality requirements.

## Documentation

- [Hierarchy and ownership](hierarchy.md) — levels, categories, target mappings, and lifecycle distinctions.
- [Adoption and governance](adoption.md) — simple-first delivery, requirement-driven extension, and readiness gates.
- [Component principles and requirements](principles.md) — semantics, accessibility, portability, theming, and quality requirements.
- [Component naming](naming.md) — generic, clear names and compatibility guidance.
- [API and implementation guidance](implementation.md) — target-specific APIs, language checks, default web profiles, and extensible deliverables.
- [Component documentation template](template.md) — the information each future component specification must provide.

- [Agent discovery and evaluation](agent-usage.md) — proposed registry requirements and tasks for evaluating coding-agent use.

## Targets and scope

The component concept is technology- and language-independent. The default output portfolio covers HTML, CSS, vanilla JavaScript/TypeScript, React, Vue, and Tailwind, with other technologies selected according to user needs. See [target profiles](../target-profiles.md). The following describes current implementation availability rather than the limit of the concept.

The first implementation targets are modern desktop and mobile web. Provide copyable native HTML and CSS, vanilla JavaScript where behavior requires it, and React implementations where requested. Vue foundation providers already exist; Vue component implementations remain a planned web target. iOS and Android require separately designed native implementations using platform accessibility and interaction APIs; browser markup or React DOM does not by itself provide native app support. See [platform adaptation](../foundation/platform-adaptation.md).

The system targets WCAG 2.2 Level AA for complete web experiences. Every component must be designed and evaluated to support applicable requirements, but a component or library alone cannot establish page or application conformance. See the [accessibility standard](../accessibility/README.md).

## Component categories

Find component families and their current availability in the [category overview](categories/README.md): [Inputs](categories/inputs.md), [Data display](categories/data-display.md), [Feedback](categories/feedback.md), [Surfaces](categories/surfaces.md), [Navigation](categories/navigation.md), [Layout](layout.md), and [Utilities](categories/utilities.md). Start with small, native and, where applicable, uncontrolled components; category names do not imply that every component is implemented.

## Component catalog

- [Button](button.md), [Label](inputs/label.md), and [Textarea](inputs/textarea.md) — native-first form atoms with initial unstyled React wrappers.
- [Text field](inputs/text-field.md), [Checkbox](inputs/checkbox.md), [Radio buttons](inputs/radio.md), and [Select](inputs/select.md) — initial unstyled React native controls and standalone HTML example.
- [Text](content/text.md), [Link](content/link.md), [Badge](content/badge.md), [Icon](content/icon.md), [Divider](content/divider.md), [Avatar](content/avatar.md), [Alert](feedback/alert.md), [Spinner](feedback/spinner.md), [Progress](feedback/progress.md), and [Skeleton](feedback/skeleton.md) — native content and feedback atoms with initial React wrappers.
- [Box](layout/box.md)
- [Container](layout/container.md)
- [Grid](layout/grid.md)
- [Stack](layout/stack.md)
