# Iconography

## System

Choose one primary icon family for common UI actions. Define optical sizes, stroke or fill style, alignment, color inheritance, and supported variants. Keep icon meaning stable across platforms; native adapters may use platform symbols when those are more familiar and accessible.

## Rules

- Use icons with a text label when meaning may be unfamiliar or the action is high-impact.
- Every icon-only control needs an accessible name and a sufficiently large hit target.
- Do not use icons as the only means of communicating a status where a label or shape is needed.
- Use consistent optical weight, corner treatment, and sizing within a context.
- Respect RTL direction for directional icons; do not mirror universal symbols such as play or media controls without product rationale.
- Avoid embedding text in icons. Provide localization-aware labels separately.
- Define app/brand icon artwork separately from in-product UI glyphs.

## Reference patterns

shadcn/ui can configure an icon library and its current starter convention uses Lucide. Ant Design provides a defined icon family with size and style guidance. These are examples of a consistent set, not a requirement to adopt either. Select a set based on coverage, licensing, platform support, visual fit, and agent-readable names.
