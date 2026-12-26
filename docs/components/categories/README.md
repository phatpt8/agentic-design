# Component categories

**Status:** Category documentation and organization. A category is not a promise that its components exist or are available on every platform.

Use these categories to find the smallest building block for a user's task. The organization is informed by the [Material UI overview](https://mui.com/material-ui/getting-started/) and its [component catalog](https://mui.com/material-ui/all-components/); Agentic Design defines its own scope and contracts.

Categories classify purpose within the [shared hierarchy](../hierarchy.md); they are not dependency levels, organizational tiers, or support ratings. Keep one canonical component contract and cross-link it from other relevant categories. A source folder or package entry may contain several categories without redefining that hierarchy.

| Category | Purpose | Current component documentation |
| --- | --- | --- |
| [Inputs](inputs.md) | Start actions or enter values. | Native HTML and initial unstyled React wrappers; see the category for available component contracts. |
| [Data display](data-display.md) | Present content and relationships. | Native HTML and initial unstyled React content atoms; see the category for available contracts. |
| [Feedback](feedback.md) | Communicate status and outcomes. | Native HTML and initial React feedback atoms; see the category for available contracts. |
| [Surfaces](surfaces.md) | Group content on a visual surface. | None yet. |
| [Navigation](navigation.md) | Move between locations. | [Link](../content/link.md): native HTML and an unstyled React wrapper. |
| [Layout](../layout.md) | Arrange and size content. | [Box](../layout/box.md), [Container](../layout/container.md), [Grid](../layout/grid.md), and [Stack](../layout/stack.md): initial React and HTML/CSS web implementations. |
| [Utilities](utilities.md) | Provide narrowly scoped supporting capabilities. | None yet. |

## Shared direction

- **Start simple and native.** Choose semantic HTML and built-in browser behavior for web targets. Use platform-native controls for iOS and Android when those targets are implemented. Prefer small components with one responsibility; do not add a wrapper or script when the platform already meets the need.
- **Choose input ownership deliberately.** Native/uncontrolled input is the initial default where it meets the task. React wrappers also support the controlled props documented in their contracts; use them when the existing feature needs that ownership, without conflicting controlled/uncontrolled props or switching modes during a control's lifetime. Advanced managed/composite behavior needs its own contract. Non-input components do not need an artificial state model.
- **Keep native form and no-JavaScript behavior.** Preserve labels, validation, form association, submission, reset, keyboard operation and native disabled semantics. Server-backed forms can work without JavaScript when an endpoint is available; client-only actions need an explicit fallback or explanation. No-JavaScript support does not mean a client-side React component renders by itself without server-rendered or static HTML.
- **Use foundations and clear contracts.** Map visual decisions to documented theme tokens and describe fallbacks. Specify target, API, semantics, states, responsive behavior and consumer responsibilities in the [component template](../template.md). Do not advertise a proposed contract as an export.
- **Make accessibility and performance release requirements.** Target complete accessibility and efficient behavior for every supported use, with the [WCAG 2.2 AA web target](../../accessibility/README.md) as a baseline. Verify applicable criteria, semantics, names, focus, keyboard, touch, contrast, zoom and assistive technology in context. Record a component-specific performance budget, target environment, measurements, runtime/dependency cost and regressions before release; a universal “100% performance” score is not a measurable guarantee. Automated checks and a component alone do not prove complete conformance or performance.
- **Add complexity only with a contract.** The current published catalog prioritizes native primitives. Categories can also contain composite widgets or overlays when a canonical contract, implementation, and relevant evidence exist. Product data integration belongs to a connected feature or explicit domain extension. Category membership alone does not make an unimplemented capability available.

Every category page lists only component documents that exist. Empty lists mean no component contracts are published in that category, not that native HTML is unavailable. See the [component catalog](../README.md) and [agent usage guide](../agent-usage.md) for availability and discovery.
