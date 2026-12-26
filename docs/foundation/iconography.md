# Iconography

**Status:** Accepted default and contribution policy. This decision does not install an icon package, bundle icon artwork, or qualify native symbol mappings. An initial web [Icon wrapper](../components/content/icon.md) accepts consumer-provided SVG artwork.

## Default family and licensing

Use **Lucide** for new web UI glyphs when the consumer has not already selected a reviewed icon family. Import only the icons used through a supported package entry or reviewed SVG assets; do not load a whole runtime icon catalog for convenience. Lucide uses ISC terms, with retained MIT terms for listed Feather-derived icons. Preserve the applicable license/copyright notices in distributed source/assets and notices files. [Lucide license](https://lucide.dev/license).

Use a 20 CSS-pixel glyph as the ordinary web reference, with 16px dense and 24px prominent variants when appropriate. Keep the family's 24-unit artwork coordinate system and optical treatment; visible glyph size is separate from the control's interaction target. Inherit color from the semantic icon/foreground role. Do not redraw a glyph merely to match a CSS size.

Native adapters can map semantic names such as `search`, `close`, and `warning` to appropriate platform symbols or a qualified vector library. Record the mapping, fallback, supported OS, and applicable asset rights; platform-specific artwork is not automatically portable. Preserve the consuming application's existing family where changing it would break consistency.

## Custom icon contribution

Propose the semantic name, purpose, existing-family alternatives, source/author, asset version, license/notices, optical size/stroke treatment, and whether directionality changes meaning. Keep brand marks in a separate asset category. Store reviewed source artwork and target outputs with a named maintainer; require design/accessibility review, rendering checks at supported sizes, and approved distribution rights before publication. Decorative icons are hidden from assistive technology; meaningful icons and their controls retain useful localized naming without duplicate announcements.

## System

Use one primary family per product context under the policy above. Keep icon meaning stable across platforms; native adapters may use platform symbols when those are more familiar and accessible.

## Rules

- Use icons with a text label when meaning may be unfamiliar or the action is high-impact.
- Every icon-only control needs an accessible name and a sufficiently large hit target.
- Do not use icons as the only means of communicating a status where a label or shape is needed.
- Use consistent optical weight, corner treatment, and sizing within a context.
- Respect RTL direction for directional icons; do not mirror universal symbols such as play or media controls without product rationale.
- Avoid embedding text in icons. Provide localization-aware labels separately.
- Define app/brand icon artwork separately from in-product UI glyphs.

## Reference patterns

shadcn/ui's configurable icon workflow and Ant Design's icon family illustrate consistent optical and naming systems. Lucide is this project's default web choice; a consumer override must document coverage, licensing, platform support, visual fit, and agent-readable semantic mappings.
