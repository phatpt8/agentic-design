# Layout components

**Status:** Initial web implementation of Content Section, Main, Box, Container, Grid, and Stack. See their individual documents for the supported API and limitations.

## Purpose

Layout components are reusable building blocks for arranging an interface. A designer or engineer should be able to compose them like building blocks, using a shared theme for spacing, sizing, alignment, and responsive behavior. The aim is to make common layouts achievable without writing custom CSS for each screen.

A coherent result also depends on typography, content, visual hierarchy, accessibility, and product decisions. Layout primitives provide a consistent starting point and do not guarantee a finished design or accessibility conformance on their own.

For always-visible page content, see [Content Section](layout/content-section.md); for the page landmark, see [Main](layout/main.md). For individual layout specifications, see [Box](layout/box.md), [Container](layout/container.md), [Grid](layout/grid.md), and [Stack](layout/stack.md). Their [shared API rules](layout/README.md) define token keys and responsive behavior.

## The family

| Component | Responsibility | Use when |
| --- | --- | --- |
| **Content Section** | An always-visible native section for related content. | You need a meaningful content group with optional responsive spacing. |
| **Main** | A page’s native main landmark and optional content boundary. | You need to identify the primary page content and provide a skip-link target. |
| **Box** | A general-purpose, theme-aware wrapper for a single region. | You need a semantic element with controlled spacing, size, surface, or layout properties. |
| **Container** | A content boundary with responsive width and horizontal gutters. | You need to constrain and align a page or section's main content. |
| **Grid** | A responsive arrangement of related items across available space. | You need multiple columns, wrapping, and consistent gaps between items. |
| **Stack** | A one-dimensional arrangement of children with consistent gaps. | You need a row or column of elements, such as a form section or a toolbar. |

These roles can be composed: a Container establishes the content boundary, a Grid arranges regions, and a Stack groups related content within a region. Use Box when a specialized layout primitive does not add useful meaning.

## Box

Box is the smallest general-purpose layout surface. It defaults to a `div` and currently supports padding, logical-axis padding, margin, display, width, surface background, and radius utilities. It does not expose general border or alignment props; use the documented Grid or Stack APIs for their supported alignment behavior. A consumer can choose a semantic element appropriate to the content, such as `section`, `article`, `header`, or `main`.

A Box must not create landmarks or ARIA roles merely because it is a Box. Its chosen element must support the supplied attributes and children. Theme utilities should not block native attributes, events, or ref access in framework implementations.

## Container

Container establishes a consistent boundary for content and provides responsive inline gutters. The initial API provides `maxWidth` (`sm`, `md`, `lg`, `xl`, or `none`), responsive `gutter`, and semantic element selection through `as`. Maximum widths come from the generated stylesheet breakpoint configuration. Additional content-width roles remain open decisions.

Gutters must adapt to the available space and support safe areas where relevant. Container should avoid clipping content at increased text sizes or during localization. It does not replace meaningful page structure or impose a fixed height.

## Grid

Grid currently uses CSS Grid for equal-width tracks. Its `columns` prop accepts 1, 2, 3, 4, 6, or 12, with responsive values; `gap` and `alignItems` are also supported. Minimum-width tracks, spanning, and masonry remain outside the initial API. Stack provides the one-dimensional flexbox path.

Grid is a **layout primitive**, not automatically an ARIA grid or a data table. Use semantic tables for tabular data and the appropriate interactive semantics for a genuine application grid. Preserve meaningful DOM, reading, and keyboard focus order when the visual layout changes.

## Stack

Stack arranges direct children along one axis with a consistent theme-based gap. The initial API exposes responsive `direction`, `gap`, `align`, `justify`, and `wrap`. Use logical directions and platform-aware behavior so layouts work in right-to-left contexts.

A Stack should not add margins to arbitrary child elements as a hidden side effect when a native gap is suitable. A list of items still needs list semantics when the content calls for them; a Stack alone does not make its children a list.

## Shared utility contract

The utility interface exposes a small set of predictable, theme-aware layout decisions:

| Concern | Examples of intent | Theme relationship |
| --- | --- | --- |
| Spacing | Padding, margin, and gaps | Resolve named spacing tokens; support logical inline and block directions. |
| Sizing | Width, maximum width, minimum width, and flexible growth | Use documented size roles or native values where the contract permits them. |
| Layout | Direction, wrapping, alignment, and distribution | Map to appropriate platform layout primitives. |
| Surface | Background, border, and radius | Resolve semantic or component tokens; retain accessible contrast. |
| Responsive behavior | Different values as available space changes | Use documented breakpoint or container rules; define how values inherit or fall back. |

The initial [default theme](../foundation/default-theme.md) provides reference scales and CSS variables. The initial layout utility system maps stable public token identifiers to those values; CSS custom properties cannot be used directly as CSS media-query conditions. Define supported values, precedence, default behavior, and error handling before implementing the API. Do not silently interpret an unknown token as a valid one.

### Illustrative composition

The following describes intent only. It is not a working API or copyable implementation:

```text
Container (content width, responsive gutters)
└── Grid (responsive columns, theme gap)
    ├── Box (semantic main content)
    │   └── Stack (vertical, theme gap)
    │       ├── Heading
    │       └── Content
    └── Box (supporting content)
```

See the [shared implementation guide](layout/README.md) for React imports and the copyable HTML/CSS example.

## Accessibility and responsive behavior

- Preserve semantic HTML and platform controls. Layout wrappers must not introduce unnecessary roles, keyboard stops, or misleading landmarks.
- Keep source, reading, and focus order meaningful. Do not rely on visual reordering to communicate sequence.
- Support text enlargement, reflow, localization, right-to-left layout, and narrow and wide containers without losing content or functionality.
- Keep interactive targets and focus indicators usable across density and layout changes. Test theme combinations and forced colors in context.
- Default layout must work without JavaScript. If a target-specific enhancement requires JavaScript, document the fallback and validate both paths.

## Implementation and validation requirements

Each component needs a technology-independent [component contract](../foundation/component-contracts.md). The current web implementation provides a strict TypeScript React API, theme-token mappings, native HTML attribute and ref compatibility where applicable, and copyable HTML/CSS. Document evaluated browser support. Other target profiles satisfy the shared contract through their selected language and platform APIs and validation tools. Vanilla JavaScript should be included only where behavior requires it. Vue and native iOS/Android implementations remain future targets and must use their own platform layout and accessibility APIs.

Before publication, validate nested composition, responsive values and fallbacks, overflowing content, large text, RTL, keyboard order, semantic element selection, theme customization, and rendering in supported browsers. Include automated and manual evidence; review complete product flows separately.

## Open decisions

- Additional utility props, Grid item spanning, and container width roles beyond the initial API.
- Evaluated browser-version support and future package publication boundaries; the current local package exports generated layout CSS.
- Whether and how consumers can use raw values alongside named theme tokens.
- Native platform mappings and compatibility guarantees.
