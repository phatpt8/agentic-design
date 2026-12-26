# Principles and platform model

**Status:** Accepted foundation principles. See [baseline 1.0](README.md) for default values and [platform qualification](platform-adaptation.md#support-qualification-policy) for the distinction between policy and evaluated support.

## Principles

1. **Meaning before appearance.** Name tokens by role (`text.primary`, `surface.canvas`, `feedback.critical`) so a value can change without changing its meaning.
2. **Native behavior, shared intent.** Share semantic intent across platforms, then implement controls, type, motion, and input with platform conventions.
3. **Accessible by default.** Meet WCAG 2.2 AA for web content and use platform accessibility APIs, scalable text, and adequate targets on native apps. Add non-color cues for status and state.
4. **Prefer clear hierarchy over decoration.** Use spacing, type, contrast, and restrained depth first. Effects should reinforce structure, never obscure content.
5. **Responsive and adaptable.** Support narrow and wide layouts, localization, right-to-left writing, text enlargement, input modality changes, and user appearance settings.
6. **Composable and documented.** Components expose a small set of explicit variants and states with usage guidance and examples.
7. **Observable and testable.** Important design decisions have measurable checks, including contrast, minimum target size, reduced-motion behavior, and token-reference validity.
8. **Simple first, consistent quality.** Prefer the smallest complete solution. Add complexity for a demonstrated need while preserving the same behavior, accessibility, security, and evidence requirements.

## Technology and language independence

Shared concepts express intent and behavior independently of implementation syntax. Treat language, framework, styling, and platform as separate target-profile decisions. Default web choices include HTML, CSS, vanilla JavaScript/TypeScript, React, Vue, and Tailwind; extend or replace them when user needs require another supported profile. See [target selection](../target-profiles.md).

## Platform contract

| Concern | Shared system defines | Platform adapter defines |
| --- | --- | --- |
| Units | Relative scale and semantic intent | CSS px/rem, iOS pt, Android dp/sp, device scaling |
| Color | Roles, states, themes, contrast intent | Color-space conversion, system appearance, high-contrast settings |
| Type | Roles, hierarchy, weight intent, line-height intent | Font fallback, Dynamic Type / font scale, text rendering |
| Motion | Purpose, duration class, easing intent, reduced-motion alternative | Native animation APIs and OS accessibility settings |
| Elevation | Layer order and separation intent | Shadow/material implementation and compositor limits |
| Controls | Component role, states, labels, behavior | Native conventions, focus, keyboard, touch, semantics |
| Icons | Meaning, naming, optical-size intent | SVG/vector/PDF assets and platform symbol integration |

Do not treat CSS pixels, points, and dp as interchangeable physical measurements. Define design values by role, then map them in each adapter.

## Minimum platform checks

- **Web:** WCAG 2.2 AA baseline; keyboard operation and visible focus; semantic HTML; `prefers-reduced-motion`; browser zoom and reflow; touch and pointer input.
- **iOS/iPadOS:** Human Interface Guidelines; Dynamic Type; VoiceOver; Reduce Motion and Reduce Transparency; safe areas and pointer/keyboard support where relevant. Aim for 44×44 pt touch regions as a practical baseline.
- **Android:** Material guidance; TalkBack; font scaling; system animation settings; adaptive window sizes. Android accessibility guidance recommends touch targets of at least 48×48 dp.
- **All:** test localization, RTL, contrast, content resizing, disabled/loading/error states, and light/dark appearance.

## Reference anchors

See [references](references.md) for official source links. Platform requirements evolve; re-check the relevant official guidance when a platform adapter is implemented.

## Intuitive by design

People should understand what a control does, what will change, and how to recover without needing to learn the implementation. Use familiar labels, group related decisions by intent, reveal advanced options when needed, and show immediate feedback in a representative preview. Provide sensible defaults, clear units, accessible names, and a reversible path back to those defaults. Keep terminology consistent across design, documentation, and code. Validate these expectations with representative designers and engineers, including keyboard and assistive-technology users.
