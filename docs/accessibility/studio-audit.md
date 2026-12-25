# Foundation Studio and component accessibility audit

**Status:** Targeted implementation audit and regression evidence, evaluated on 2026-12-25. This is not a complete WCAG conformance assessment or certification. The web target remains WCAG 2.2 AA; manual assistive-technology and complete criterion coverage remain outstanding.

## Evaluated scope

- Foundation Studio: category navigation, editable colors and numeric values, theme submission, validation/recovery, previews, exports, reset, and saved-value behavior relevant to those flows.
- Server-rendered foundation and theme forms with JavaScript disabled, including rejected and corrected submissions.
- Shared foundation defaults and exported CSS/JSON snapshots.
- Box, Container, Grid, and Stack in a representative React form, plus the React and Vue foundation providers and the standalone HTML/CSS layout example.
- Selected rendered states using axe, keyboard/focus assertions, narrow viewport and text-spacing checks, and forced-colors/reduced-motion emulation.

The newer category-based settings layout and split preview area were retained during remediation. Neutral layout wrappers are not interactive widgets: the audit did not add artificial roles or Tab stops to them. React/Vue evidence covers the fixture and versions below, not every allowed peer version or arbitrary consumer composition.

## Findings and remediation

| Finding | Change | Regression evidence |
| --- | --- | --- |
| Default muted text `#758078` on white measured about 4.105:1 | Default is now `#68746b`, about 4.885:1. Authored/saved colors remain explicit choices. | Numeric contrast tests and checks of standalone JSON/CSS downloads. |
| Default control boundary `#87999a` on white measured about 2.977:1 | Darkened the boundary to `#708485`, with margin above 3:1. | Browser checks of computed border/background contrast and forced-colors styling. |
| Blank or invalid custom numeric edits left previous export values active without clear feedback | Retain invalid drafts across categories, link errors to controls, expose invalid state, identify last-valid preview, and disable foundation exports until corrected. | Empty/out-of-range/fractional edits, category changes, recovery, preset switching, and reset tests. |
| Custom-color authoring needs the same recovery guarantees | Label the picker and hex field; preserve invalid hex drafts, expose associated feedback, and retain keyboard access to correction. | Hex/picker synchronization, invalid-to-valid recovery, and copy-status checks. |
| Rejected foundation submissions discarded the form and entered values | Return an HTML 422 response with editable submitted values, open affected disclosures, linked summary, inline errors, and a descriptive title. | HTTP and JavaScript-disabled browser recovery checks. |
| Theme validation lacked field-specific programmatic associations | Identify affected fields and ranges/order rules, retain submissions, link descriptions and errors, and expose an error summary. | Scalar/order/effect validation tests and browser summary-to-field focus checks. |
| Error summary focus was displaced by fragment navigation | Set focus after page-load fragment handling when JavaScript is available. Without JavaScript, the titled response and visible summary remain discoverable. | Browser assertion after a rejected theme submission and activation of its field link. |
| Rejected edits could be confused with default output | Label the default preview on server rejection and withhold download links; restored valid submissions regain downloads. | HTTP checks for absent downloads on failure and restored artifacts on success. |
| Keyboard bypass and code-output access could be improved | Add a visible-on-focus skip link with a focusable main destination; retain named, keyboard-focusable scrolling output. | First-Tab/Enter focus test and output focusability checks. This is an access improvement, not a finding that a skip link is the only valid bypass mechanism. |
| Studio offered only generic contrast advice | Show measured text/surface and muted/surface ratios with textual outcomes, including the no-JavaScript response. Keep feedback unchanged for unrelated numeric edits. | Low-contrast customization test and a mutation regression for unchanged live-status content. |
| Standalone example included an actionless button | Replace it with a working next-steps link and focusable destination. | Browser navigation/focus check and an example scan. |

Text contrast and control boundaries address different requirements; see [text contrast](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) and [non-text contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html). Error feedback was evaluated against the project's [form and focus patterns](practical-patterns.md) and [W3C error identification guidance](https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html). Improvement of a default does not establish accessibility for custom themes or composed pages.

## Checks and reproducibility

```sh
npm test
npm run typecheck
npx playwright install chromium
npm run test:a11y
```

This evaluation used installed Chrome through `PLAYWRIGHT_CHANNEL=chrome`, rather than the bundled Chromium download. The fixture and Studio servers are isolated test processes; default ports are 4381 and 4382. For concurrent sessions, override `A11Y_STUDIO_PORT`, `A11Y_FIXTURE_PORT`, `A11Y_OUTPUT_DIR`, and `A11Y_REPORT_DIR` to avoid collisions.

Environment: macOS 27.2.1, arm64; Node 24.22.2; Chrome 159.0.8154.108 in headless mode; Playwright 1.66.1; axe integration 4.14.1; React/React DOM 19.3.1; Vue 3.5.48. Exact installed dependencies are recorded in the lockfile. No human-operated screen reader was used.

`npm test` includes the existing layout checks plus token contrast, HTTP recovery, and standalone export regressions. `npm run test:a11y` runs the scenarios in [the browser suite](../../tests/browser/accessibility.spec.js). axe runs all its default rules in the selected JavaScript-enabled states; no failing rule is excluded to obtain a pass. It cannot run inside a JavaScript-disabled frame, so those browser contexts use explicit behavior/name/description assertions and HTTP evidence instead.

To refresh embedded fallback exports after changing tokens or renderers, run `npm run sync:studio`, then rerun the regressions. The static export test detects stale fallback muted-color values. Do not edit a generated marker block in isolation and assume the server renderer changed with it.

Keyboard checks cover skip/navigation, native radio keys, correction links, reset focus, form activation, disabled controls, and a forwarded focus ref. The fixture includes all four layout primitives and both foundation providers. Browser comparisons include a 320-CSS-pixel viewport, 200% root text-size stress, spacing overrides, RTL in the component fixture, and emulated forced colors/reduced motion. These are targeted checks; the root-size stress is not a substitute for testing actual browser zoom and user text settings.

## Outstanding evaluation and ownership

| Remaining work | Responsible role | Required evidence |
| --- | --- | --- |
| Real screen-reader navigation and announcement quality | Component/Studio owners with accessibility evaluators | Relevant Windows/NVDA, macOS/VoiceOver, iOS/VoiceOver, and Android/TalkBack tasks according to the agreed support matrix. |
| Real browser zoom, text settings, OS forced colors, and mobile input | Product/Studio owners | Manual results, versions, content variants, and visual/focus observations. Emulation alone cannot establish this. |
| Complete WCAG A/AA applicability and process evaluation | Product owner and accessibility evaluator | Criterion-by-criterion scope, complete journeys, third-party content review, and known gaps. |
| Research with people with disabilities | Design/research owner | Observed task outcomes and remediation follow-up, including cognitive and motor access needs. |
| Other browsers, framework versions, and future adapters | Adapter owners | Target-specific test/evaluation records; evidence is not inherited from this fixture. |
| Arbitrary authored themes and consumer compositions | Consumer product owners | Actual foreground/background pairs, interaction states, labels, focus, content, and end-to-end outcomes. |

Use the [maintenance evidence template](maintenance.md#evidence-and-defect-templates) when extending this evaluation. Reopen affected checks when semantics, theme, content, routing, framework, rendering, or output profile changes. No project-wide conformance claim follows from a passing suite.
