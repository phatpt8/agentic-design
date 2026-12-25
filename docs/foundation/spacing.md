# Spacing and layout

## Scale

Start with a base spacing unit and a restrained, named scale. The initial web reference scale is `4, 8, 12, 16, 24, 32` CSS px; zero is available when no space is required. These are not finalized native platform measurements. See the [default theme](default-theme.md).

Use semantic aliases such as `space.control.gap`, `space.form.row`, `space.content.section`, and `space.page.gutter`. Component-specific spacing can be introduced where a real component contract needs it.

## Layout rules

- Separate content spacing from touch-target dimensions.
- Prefer padding and gap relationships that are easy to preserve when content grows.
- Use responsive layout constraints and breakpoints based on content needs, not device names alone.
- Support safe areas, orientation changes, split-screen/resizable windows, RTL, and long localized strings.
- Avoid fixed heights for text-containing controls unless the platform requires them; allow text to scale and wrap.

## Platform mapping

The shared scale communicates relative rhythm. Web adapters emit CSS units (usually rem-based for scalable type/layout). iOS maps to points and Android to dp; typography maps to Dynamic Type and sp-aware sizing. Native touch targets must follow their platform guidance. For reference: Android recommends 48×48 dp; Apple guidance commonly targets 44×44 pt on iPhone/iPad.

## Reference patterns

Material describes spacing in tokens for component gaps and layout. Ant Design commonly uses an 8px rhythm. shadcn projects usually express spacing through utility classes and local CSS conventions. The proposed system adopts named semantic spacing and leaves the exact base scale configurable.
