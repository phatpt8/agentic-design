# Blur and materials

Blur and translucency can indicate a temporary layer or separate foreground controls from underlying content. They are decorative and structural cues, not semantic roles.

## Token model

Use a small scale (`blur.subtle`, `blur.standard`, `blur.strong`) and semantic aliases (`material.navigation`, `material.overlay`). Define tint, opacity, blur radius, and fallback behavior together. A blur radius alone does not define a usable material.

## Rules

- Ensure foreground contrast against all plausible underlying content, not just a sample screenshot.
- Provide a solid or low-transparency fallback for reduced-transparency, high-contrast, and unsupported contexts.
- Do not blur content users need to read or interact with.
- Avoid using blur as the sole boundary around a control.
- Consider performance on low-end devices and large scrolling surfaces.
- Native adapters should prefer platform materials where they offer accessible system behavior.

Apple's materials guidance is a platform-specific example: choose materials by semantic use and account for accessibility settings that change translucency or contrast. Ant Design exposes a background blur color token. Neither implies that blur belongs in every theme.
