# Typography

**Status:** Accepted baseline 1.0. These roles and font defaults are authoring policy; the current runtime exports only a base font-size value and does not implement a full typography resolver.

## Default family and asset policy

Use the platform's installed system UI font by default. Web reference stack: `system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`. For code, use `ui-monospace, SFMono-Regular, Consolas, monospace`. Always retain the generic fallback; language coverage and shaping must be evaluated with real content. [CSS font families](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/font-family).

Do not download or bundle a font to satisfy the baseline. A brand override must record asset origin/version, redistribution and subsetting permissions, required notices, supported scripts/weights, fallback metrics, and loading behavior. Keep content readable while a web font loads and test layout shift. Installed system-font use does not authorize redistribution of its font files.

## Web reference scale

Use the following scalable reference values. The rem values are computed against a 16 CSS-pixel reference; preserve the user's root font-size preference. Weight intent is normal/medium/semibold as available; do not require a separate font download for a missing weight.

| Role | Size / line height (rem) | Weight |
| --- | --- | --- |
| `display` | 2.25 / 2.75 | 600 |
| `heading` | 1.75 / 2.25 | 600 |
| `title` | 1.25 / 1.75 | 600 |
| `body` | 1 / 1.5 | 400 |
| `label` | 0.875 / 1.25 | 600 |
| `caption` | 0.75 / 1 | 400 |
| `code` | 0.875 / 1.25 | 400 |

These are defaults, not maximum sizes or mandatory heading levels. Allow wrapping and growth. Native adapters map roles to scalable platform text styles (Dynamic Type on Apple platforms and font-scale-aware text on Android), rather than copying rem values into points or sp. Qualify those mappings in the target profile.

## Roles

Define a compact semantic type scale: `display`, `heading`, `title`, `body`, `label`, `caption`, and `code`. Each role specifies family, size, weight, line height, letter spacing, and casing policy. Avoid relying on font size alone to communicate hierarchy.

## Rules

- Keep body text readable and allow user text-size preferences to scale it.
- Use a limited family and weight set; define robust system fallbacks and language coverage.
- Specify line-height and wrapping behavior alongside size.
- Avoid truncating essential labels and error messages.
- Use tabular numerals where aligned numeric data benefits from them.
- Ensure font files are licensed, subset thoughtfully, and do not block essential content while loading.
- Web output should use scalable units and tolerate browser zoom. iOS should use Dynamic Type; Android should respect font scale/sp.

## Roles are not fixed sizes

Material's display/headline/title/label/body roles and Ant Design's controlled font scale are useful references. Use the reference scale above for a new web target; preserve reviewed product overrides and map roles to native text conventions. A shared role does not require identical physical sizes across platforms.
