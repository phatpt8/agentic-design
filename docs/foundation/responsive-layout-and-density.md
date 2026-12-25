# Responsive layout and density

**Status:** Draft guidance. Initial web breakpoint references are defined in the [default theme](default-theme.md). Density presets and platform mappings remain open.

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

Density expresses a deliberate balance between information visibility, readability, and ease of interaction. A future system may offer density presets for different workflows, but no preset names or values have been adopted.

- Change spacing, row heights, and information grouping only where they improve the task. Avoid shrinking text merely to fit more content.
- Preserve readable text, visible focus, adequate contrast, and appropriate target sizes across every density. A compact visual element can have a larger interactive target when the platform supports it.
- Support user preferences where practical. Do not tie a density choice solely to a screen size or input device.
- Document which component properties a density setting changes and how it interacts with text scaling and localization.

## Platform and agent guidance

A shared model should describe layout intent and density separately from platform-specific measurements. Web generators may use responsive CSS and container-aware layouts; native generators should use their platform's adaptive layout, safe-area, and text-scaling APIs. Exact units, thresholds, and implementations must be selected for each target.

When a request leaves layout or density ambiguous, an agent should identify the content and constraints, propose a reasonable arrangement, and record assumptions. It must not infer that a compact layout permits smaller accessibility targets or removal of content.

## Evaluation and open decisions

Evaluate representative content at narrow and wide widths, browser zoom and text scaling, long translations, right-to-left layouts, touch and keyboard input, and native window sizes. Check clipping, reading and focus order, and target sizes. The use of the initial breakpoint references, maximum content widths, grid rules, density options, and target-specific mappings remain open.

See [spacing](spacing.md), [typography](typography.md), [content and language](content-and-language.md), and the [accessibility standard](../accessibility/README.md).
