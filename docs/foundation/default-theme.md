# Default theme

**Status:** Accepted legacy web defaults within [foundation baseline 1.0](README.md). Studio configures the listed values through a server-rendered form. The accepted broader mode, density, typography, and interchange policies are documented separately; their resolver/UI and native mappings are not yet implemented.

## Theme hierarchy

The accepted design hierarchy is **reference values → semantic roles → component roles → platform implementation**. A theme supplies coordinated values, a mode supplies context-specific variations, and a component or platform may use a documented override. A future resolver must implement the [accepted precedence](theming-and-modes.md#selection-and-override-policy) and make the value/provenance inspectable; the current prototype does not implement this resolution pipeline.

## Initial defaults

| Area | Default | Source or decision |
| --- | --- | --- |
| Web layout | Flexbox as the default composition approach | Project decision; other layout primitives remain available. |
| Spacing and sizing scale | 4, 8, 12, 16, 24, 32 CSS px | Project decision; zero remains available when no space is required. These are reference sizes, not mandatory control dimensions. |
| Corner radius scale | 4, 8, 12 CSS px | Accepted reference scale. |
| Layer order | Surface 0, modal 1300, notification 1400 | Project decision for ordering; modal and notification values follow MUI's modal and snackbar scale. |
| Breakpoints | xs 0, sm 600, md 900, lg 1200, xl 1536 CSS px | MUI default theme. These are initial references, not device categories or mandatory layout thresholds. |
| Motion duration | 150, 200, 250, 300 ms | MUI shortest, shorter, short and standard durations; the current editable base remains 200 ms. |
| Hover shadow | `0 2px 6px rgba(0,0,0,.2)` | Initial project value; apply to suitable interactive surfaces only. |
| Focus shadow | `0 0 0 2px #1976d2` | Initial project value; supplement with a visible focus outline. |
| Focus outline | `2px solid #005fcc` | Initial project value; check contrast against actual adjacent colors and forced-colors behavior. |
| Default scale | 1 | Unscaled design baseline. This does not set or restrict browser zoom, text scaling, or native accessibility settings. |

The existing editable defaults retain the current palette, 16px base spacing, 12px base radius, 16px base font size, and 200ms duration. Existing saved flat JSON values continue to work. The default-theme form exports a separate theme JSON and CSS. Foundation JSON retains its editable flat format. React and Vue providers accept both `tokens` and `theme` props; consumers apply the resulting variables and behavior in their own components. CSS breakpoint variables document values but cannot be used directly inside CSS media query conditions.

Use the layer values as a coordinated set. CSS z-index operates within stacking contexts, and browser top-layer elements have their own rules; numerical order alone cannot guarantee overlay behavior. Notifications above a modal must not disrupt focus containment or expose inaccessible background interaction. Native adapters use their platform's presentation model rather than these CSS integers.

Focus must be identifiable without relying on shadow alone. Check indicator and control contrast in actual contexts, use a visible outline, support forced colors, and respect reduced motion. Hover is supplemental and must not be required for touch or keyboard use. The colors and shadows are accepted starting values, not a conformance claim.

## MUI comparison and references

- [MUI System flexbox](https://mui.com/system/flexbox/) provides flexbox utilities; this project chooses flexbox as its default web layout approach.
- [MUI spacing](https://mui.com/material-ui/customization/spacing/) uses an 8px multiplier by default. This project's explicit 4–32px scale is a separate choice.
- [MUI shape](https://mui.com/material-ui/customization/shape/) documents a 4px base radius. This project's 4/8/12px scale extends that idea.
- [MUI default theme](https://mui.com/material-ui/customization/default-theme/) documents the breakpoint and motion values above. MUI's full theme contains more values; these are a selected starting subset.
- [MUI z-index](https://mui.com/material-ui/customization/z-index/) documents modal 1300 and snackbar 1400. Surface 0 and the semantic name `notification` are project choices.

See [platform adaptation](platform-adaptation.md), [theming and modes](theming-and-modes.md), and [shape and borders](shape-and-borders.md).
