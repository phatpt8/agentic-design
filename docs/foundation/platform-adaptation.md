# Platform adaptation

**Status:** Accepted adaptation and support policy. Web token output exists; platform generators and native adapters are not implemented.

## Purpose

A shared design model describes a component's intent, content, tokens, behavior, and accessibility requirements. Each platform adapter translates those decisions into the platform's layout, input, rendering, and accessibility APIs. Platform differences and unsupported behavior must remain visible in the model and generated output.

## Shared contract and platform responsibilities

| Concern | Shared foundation | Web adapter | iOS adapter | Android adapter |
| --- | --- | --- | --- | --- |
| Layout | Relative hierarchy, spacing and responsive behavior | Flexbox is the default layout approach; use appropriate browser primitives when needed | Native adaptive layout, safe areas and window behavior | Native adaptive layout, window insets and configuration changes |
| Measurements | Token roles and reference scales | CSS units and browser scaling | Points and native text styles | dp for layout and sp-aware text sizing |
| Interaction | States, actions, focus intent and accessible names | Semantic HTML, keyboard, pointer, touch and browser accessibility APIs | Native controls, touch, VoiceOver and platform accessibility APIs | Native controls, touch, TalkBack and platform accessibility APIs |
| Preferences | Theme intent and accessible alternatives | User color, contrast, motion and zoom preferences where supported | Appearance, Dynamic Type, Reduce Motion and transparency settings | Appearance, font scaling, system animation and accessibility settings |
| Depth | Surface, modal and notification ordering | CSS stacking contexts and top-layer behavior | Native presentation and accessibility conventions | Native window, surface and accessibility conventions |

Reference CSS pixels, points and dp do not represent identical physical sizes. Each target must map values intentionally and test them in context. Native controls may require platform-specific behavior; a single visual reference cannot substitute for a platform contract.

## Web

Use flexbox as the default system for one-dimensional layout, alignment, wrapping and responsive composition. CSS Grid, intrinsic sizing, semantic tables and other browser features remain available when they better express the content. Preserve document and focus order when visual layout changes. Test desktop and mobile browsers, narrow viewports, keyboard use, browser zoom and reflow.

Default web profiles combine semantic HTML, CSS, vanilla JavaScript or TypeScript behavior, and optional React or Vue components. Tailwind is a common styling option alongside plain CSS. Language, framework, and styling are selected independently to fit the user's project. Additional technologies use their own adapters while sharing intent and tokens; see [target profiles](../target-profiles.md). Each generator should produce idiomatic, accessible output for the selected profile. The current React and Vue providers apply CSS variables; they do not generate components or map a third-party library's theme automatically.

For web output, follow [semantic HTML and browser-tree guidance](semantic-html.md). The live DOM, CSSOM/resolved styles, rendering, and accessibility representation answer different questions; native targets use their own object models. Preserve shared purpose, names, relationships, state, reading order, and actions rather than requiring identical markup or platform accessibility objects.

## iOS and Android

Use platform-native accessibility semantics, controls and preference APIs where appropriate. Support text resizing, screen readers, touch targets, adaptive windows and system settings. An adapter must identify unsupported interactions or visual effects and provide an explicit, reviewed alternative. Framework and OS choices belong to the qualified target profile under the policy below.

## Support qualification policy

The initial delivery family is web; the default technology portfolio does not imply that every combination is implemented. Support is granted per capability and evaluated target profile, using the [architecture inventory](../architecture.md#available-and-proposed-capabilities).

There is **no implicit project-wide minimum iOS or Android version** while no native adapter ships. This is a settled scope policy, not an instruction to guess a version later. Before native generation or a support claim, record the consumer's platform/framework, explicit minimum OS/SDK and dependencies, native token/unit and accessibility mappings, fallback behavior, and evaluated environments. If the consumer has not supplied a consequential constraint, ask before dependent implementation. A generic/universal component filename is not compatibility evidence.

Publish only the tested profile range and known gaps. Re-evaluate the oldest supported environment and representative current environments when an adapter or dependency changes. Lowering a minimum requires new evidence; raising one requires a compatibility change and migration notice. Other native or non-web targets follow the same qualification policy, preserving shared intent and the user's selected language/toolchain.

## Validation and generation

Validate token references, target compatibility and component requirements before generation. Generated artifacts should identify their platform, technology, model version, assumptions and unresolved limitations. Evaluate actual component states and complete product flows in representative environments. WCAG 2.2 AA is the web target; [WCAG2ICT](https://www.w3.org/TR/wcag2ict-22/) is informative guidance for non-web software, not an independent conformance standard. See the [accessibility standard](../accessibility/README.md).

## References

- [MUI System flexbox](https://mui.com/system/flexbox/) — web flexbox properties and responsive utilities.
- [Apple Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/) — Apple platform design guidance.
- [Android accessibility guidance](https://developer.android.com/guide/topics/ui/accessibility) — Android accessibility APIs and practices.
