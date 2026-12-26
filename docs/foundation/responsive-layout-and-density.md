# Responsive layout and density

**Status:** Accepted baseline 1.0. Web breakpoint references are implemented; named density selection and native mappings require implementation and target-specific evaluation.

## Purpose

Interfaces should adapt to the space, input methods, content, and preferences available to the user. Responsive layout organizes content as the available space changes. Density controls how much information and how many actions appear in that space. The two can be adjusted independently.

## Responsive layout

- Select layout changes based on available space and content needs, including a component's container where relevant. Do not assume a device type from viewport width alone.
- Define containers, columns, gutters, and alignment as named layout decisions. The [spacing scale](spacing.md) supplies the gaps and padding used within those decisions.
- Allow content to reflow and controls to wrap. Avoid fixed heights that clip enlarged or translated text.
- Preserve meaningful reading and focus order when a layout changes. Keep essential actions and information available at every supported size.
- Account for safe areas, orientation changes, resizable windows, split-screen use, and system UI. Test both narrow and wide containers.
- On the web, support browser zoom and applicable WCAG reflow requirements. On native platforms, follow the platform's window, accessibility, and layout conventions.

## Density

Adopt `comfortable` as the default and `compact` as explicit product/user opt-in. Density changes spacing and grouping, not required content, font scaling, or semantic behavior. Use these web reference values; minimum sizes grow for actual content and controls.

| Reference | Comfortable | Compact |
| --- | --- | --- |
| Control padding, inline / block | 16 / 8 CSS px | 12 / 4 CSS px |
| Field-group gap | 16 CSS px | 8 CSS px |
| Section gap | 24 CSS px | 16 CSS px |
| Non-interactive row minimum | 44 CSS px | 32 CSS px |
| Page gutter | 16 CSS px base, 24 at `md` | Same |

Standalone web action/input targets should remain at least 44×44 CSS px in either density; interactive rows grow to meet that policy and text needs. This is the project's preferred design target, not a claim that WCAG AA universally requires 44px. Inline links and other exceptions must satisfy the applicable [WCAG 2.5.8 rule](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html), whose general minimum is 24×24 CSS px with specified exceptions. Do not overlap enlarged hit regions. Native profiles use platform guidance: 44×44 pt on iOS/iPadOS and at least 48×48 dp on Android. [Apple accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility.md), [Android target sizes](https://developer.android.com/develop/ui/compose/accessibility/api-defaults).

- Change spacing, row heights, and information grouping only where they improve the task. Avoid shrinking text merely to fit more content.
- Preserve readable text, visible focus, adequate contrast, and appropriate target sizes across every density. A compact visual element can have a larger interactive target when the platform supports it.
- Support user preferences where practical. Do not tie a density choice solely to a screen size or input device.
- Document which component properties a density setting changes and how it interacts with text scaling and localization.

## Platform and agent guidance

A shared model should describe layout intent and density separately from platform-specific measurements. Web generators may use responsive CSS and container-aware layouts; native generators should use their platform's adaptive layout, safe-area, and text-scaling APIs. Exact units, thresholds, and implementations must be selected for each target.

When a request leaves layout or density ambiguous, an agent should identify the content and constraints, propose a reasonable arrangement, and record assumptions. It must not infer that a compact layout permits smaller accessibility targets or removal of content.

## Breakpoint and container policy

Retain `xs=0`, `sm=600`, `md=900`, `lg=1200`, and `xl=1536` CSS px as the default viewport references. They are content thresholds, not device categories. The existing Container defaults to the `lg` reference; use its documented `maxWidth` contract and the same reviewed configuration for layout CSS and provider theme. Preserve the supported grid column set (1, 2, 3, 4, 6, 12) rather than inventing new runtime values. See the [layout contract](../components/layout/README.md).

Consumer overrides must remain ordered, be recorded in the target profile, and pass reflow/content tests. Container-aware layouts are permitted where supported; they do not silently change the current viewport-based primitive contract. Native adapters map density intent to native units and interaction conventions, rather than treating CSS px as physical device measurements.

## Evaluation and implementation gates

Evaluate representative content at narrow and wide widths, browser zoom and text scaling, long translations, right-to-left layouts, touch and keyboard input, and native window sizes. Check clipping, reading/focus order, actual target geometry, and density changes without lost edits. Native mappings and density controls must pass those gates before their availability is advertised.

See [spacing](spacing.md), [typography](typography.md), [content and language](content-and-language.md), and the [accessibility standard](../accessibility/README.md).
