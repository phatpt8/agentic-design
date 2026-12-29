# Inspect token drift

Use the advisory scanner to find literal CSS colors that may be candidates for existing semantic or foundation tokens. It reports locations; it does not change CSS, decide whether a value is wrong, validate contrast, or find every source of drift.

From the Agentic Design repository with Node.js available:

```sh
npm run audit:tokens -- path/to/consumer.css
```

Pass one or more CSS file paths; use paths appropriate to your checkout. The command prints file, line and detected literal for hex colors and common `rgb()`, `hsl()`, `hwb()`, `lab()`, `lch()`, `oklab()`, `oklch()` and `color()` functions. It skips comments and quoted strings. It exits successfully when findings exist and returns an error for unreadable files or missing arguments. Use this as a review aid, not a CI conformance gate. CSS escapes, nested functions, named colors, non-CSS styles, generated files, and dynamic values may be missed; selectors and unquoted URLs can yield false positives; review custom properties and stylesheet context manually.

For each candidate, identify the purpose and actual surfaces and states. Map repeated interface roles to the consumer's semantic custom properties, which may reference available `--ad-*` foundation variables. For example:

```css
:root { --project-control-text: var(--ad-color-text); }
.control { color: var(--project-control-text); }
```

These project roles are illustrative; the current provider does not generate a complete semantic-token layer. Do not replace intentional artwork palettes, brand assets, contrast-safe fallbacks, or unrelated literals mechanically. Record justified exceptions and validate visual output, contrast and focus against the actual consuming surface. When a token changes, update the authoritative source and its consumers, remove obsolete overrides where safe, and recheck affected states as described in [design decisions](design-decisions.md).
