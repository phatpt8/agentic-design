# Components

**Status:** Draft component standards. Initial layout primitives and unstyled React inputs are implemented; accessibility conformance is not claimed.

Components are reusable interface elements defined by their purpose, semantics, appearance, and behavior. Agentic Design starts with small **atoms**: focused building blocks that can be understood, used, and validated independently, then composed into more complex interfaces and patterns.

An atom should have one clear responsibility, a small and intuitive API, minimal runtime and dependencies, and behavior that follows the platform. Define it through a shared [component contract](../foundation/component-contracts.md), then provide target-specific implementation and evidence. Small does not mean stripping away accessible behavior or required states.

## Documentation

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

Find component families and their current availability in the [category overview](categories/README.md): [Actions & input](categories/actions-input.md), [Overlays & navigation](categories/overlays-navigation.md), [Display & content](categories/display-content.md), and [AI](categories/ai.md). A category does not imply that every component is implemented.

## Component catalog

- [Documentation components](docs/README.md) — code, reference, text, and restricted static preview primitives.

- [Form](inputs/form.md) — a native form for submission and validation.
- [Field Group](inputs/field-group.md) — native grouping and a visible legend.
- [Button](button.md), [Label](inputs/label.md), and [Textarea](inputs/textarea.md) — native-first form atoms with initial unstyled React wrappers.
- [Text field](inputs/text-field.md), [Checkbox](inputs/checkbox.md), [Radio buttons](inputs/radio.md), and [Select](inputs/select.md) — initial unstyled React native controls and standalone HTML example.
- [List](collections/list.md), [List Item](collections/list-item.md), [Table](collections/table.md), and [Pagination](navigation/pagination.md) — native data display and page navigation. An [optional virtualized list](collections/virtual-list.md) has separate accessibility and performance limits.
- [Footer](navigation/footer.md) — a responsive native footer for supporting information and navigation.
- [Header](navigation/header.md) — a responsive native header for branding and navigation.
- [Skip Link](navigation/skip-link.md) — a native in-page link that bypasses repeated content.
- [Breadcrumbs](navigation/breadcrumbs.md) — an ordered trail of links to parent pages.
- [Navigation](navigation/navigation.md) — a labelled navigation landmark for links.
- [Background](content/background.md) — a theme-aware decorative surface.
- [Card](content/card.md) — a theme-aware surface for related content.
- [Canvas](content/canvas.md) — a named drawing surface with caller-provided alternatives.
- [Video](content/video.md) — native video playback and caller-provided text tracks.
- [Figure](content/figure.md) — self-contained content and an optional caption.
- [Image](content/image.md) — native images with explicit text alternatives.
- [Heading](content/heading.md) — semantic heading levels and theme-aware typography.
- [Section](content/section.md) — native disclosure and optional theme-aware styling.
- [Text](content/text.md), [Link](content/link.md), [Badge](content/badge.md), [Icon](content/icon.md), [Divider](content/divider.md), [Avatar](content/avatar.md), [Alert](feedback/alert.md), [Spinner](feedback/spinner.md), [Progress](feedback/progress.md), and [Skeleton](feedback/skeleton.md) — native content and feedback atoms with initial React wrappers.
- [Aside](layout/aside.md) — complementary content such as related links or contextual help.
- [Content Section](layout/content-section.md) — an always-visible section for related content.
- [Main](layout/main.md) — a native main landmark with responsive sizing.
- [Box](layout/box.md)
- [Container](layout/container.md)
- [Grid](layout/grid.md)
- [Stack](layout/stack.md)
