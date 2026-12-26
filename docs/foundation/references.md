# Reference systems and standards

This is the reference index for the accepted [foundation baseline](README.md). References inform the decisions; they do not prove implementation compatibility. Recheck evolving platform documentation when implementing or qualifying an adapter.

## Reference systems

- [shadcn/ui theming](https://ui.shadcn.com/docs/theming) — semantic CSS variables, foreground/background pairs, light/dark overrides, and configurable radius.
- [shadcn/ui CLI and icons](https://ui.shadcn.com/docs/cli) — local component workflow and icon-library configuration/migration.
- [Material Design tokens](https://m3.material.io/foundations/design-tokens/overview) — reference, system, and component token layers.
- [Material elevation](https://m3.material.io/styles/elevation/applying-elevation) — a limited elevation scale and multiple ways to express depth.
- [Material spacing](https://m3.material.io/m3/pages/spacing) — spacing tokens for component gaps and page layout.
- [Material typography](https://m3.material.io/styles/typography/overview/) — semantic roles and adaptive typography tokens.
- [Ant Design theme customization](https://ant.design/docs/react/customize-theme/) — seed, map, alias, and component token customization.
- [Ant Design colors](https://ant.design/docs/spec/colors/) — palette and product-level semantic color guidance.
- [Ant Design motion](https://ant.design/docs/spec/motion/) — purposeful, concise, performant motion principles.
- [Ant Design shadow](https://ant.design/docs/spec/shadow/) — layered elevation and semantic shadow use.
- [Ant Design font](https://ant.design/docs/spec/font/) — family, scale, line height, weight, and color considerations.
- [Ant Design icons](https://ant.design/docs/spec/icon/) — icon sizing and visual style guidance.

## Standards and platform guidance

- [WCAG 2.2](https://www.w3.org/TR/WCAG22/) — web accessibility success criteria, including text contrast, non-text contrast, and focus.
- [Apple Human Interface Guidelines: typography](https://developer.apple.com/design/human-interface-guidelines/typography) — platform typography and text-size behavior.
- [Apple Human Interface Guidelines: motion](https://developer.apple.com/design/human-interface-guidelines/motion) — motion intent and user comfort.
- [Apple Human Interface Guidelines: materials](https://developer.apple.com/design/human-interface-guidelines/materials) — materials, blur, vibrancy, and accessibility settings.
- [Android accessibility: views](https://developer.android.com/guide/topics/ui/accessibility/views) — accessibility implementation and touch target guidance.
- [DTCG 2025.10 Format](https://www.designtokens.org/tr/2025.10/format/) and [Resolver](https://www.designtokens.org/tr/2025.10/resolver/) — adopted token interchange contracts; Community Group reports, not W3C Recommendations.
- [Lucide license](https://lucide.dev/license) — default web glyph family; retain applicable ISC and Feather-derived MIT notices.

## Synthesis

- **shadcn/ui:** practical semantic CSS-variable layer and copyable component source; especially useful as a web implementation example.
- **Material:** clear separation of reference, system, and component decisions plus platform guidance.
- **Ant Design:** algorithmic derivation from seed values and extensive global/component-level theming.
- **Accepted foundation:** semantic cross-platform policy with qualified platform mappings, documented exceptions, and accessible fallbacks. Generation/resolution support is tracked separately in the [architecture inventory](../architecture.md).
