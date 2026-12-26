# Foundation Studio and component accessibility audit

**Status:** Targeted implementation audit and regression evidence, evaluated on 2026-12-25. This is not a complete WCAG conformance assessment or certification. The web target remains WCAG 2.2 AA; manual assistive-technology and complete criterion coverage remain outstanding. The cross-browser follow-up below extends the initial Chromium-only results.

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

Subsequent touch testing found that WebKit rendered native select controls 23 CSS pixels high despite the declared minimum height. Selects now use styled native controls with a 44-pixel minimum height; portrait and landscape WebKit touch target checks pass. This does not replace testing on physical devices.

## Checks and reproducibility

```sh
npm test
npm run typecheck
npx playwright install chromium firefox webkit
npm run test:a11y
```

The initial evaluation used installed Chrome through `PLAYWRIGHT_CHANNEL=chrome`; the cross-browser follow-up uses Playwright-managed Chromium, Firefox, and WebKit. The channel override now applies only to the desktop Chromium project. The fixture and Studio servers are isolated test processes; default ports are 4381 and 4382. For concurrent sessions, override `A11Y_STUDIO_PORT`, `A11Y_FIXTURE_PORT`, `A11Y_OUTPUT_DIR`, and `A11Y_REPORT_DIR` to avoid collisions.

Environment: macOS 27.2.1, arm64; Node 24.22.2; Chrome 159.0.8154.108 in headless mode; Playwright 1.66.1; axe integration 4.14.1; React/React DOM 19.3.1; Vue 3.5.48. Exact installed dependencies are recorded in the lockfile. No human-operated screen reader was used.

`npm test` includes the existing layout checks plus token contrast, HTTP recovery, and standalone export regressions. `npm run test:a11y` runs the scenarios in [the browser suite](../../tests/browser/accessibility.spec.js). axe runs all its default rules in the selected JavaScript-enabled states; no failing rule is excluded to obtain a pass. It cannot run inside a JavaScript-disabled frame, so those browser contexts use explicit behavior/name/description assertions and HTTP evidence instead.

To refresh embedded fallback exports after changing tokens or renderers, run `npm run sync:studio`, then rerun the regressions. The static export test detects stale fallback muted-color values. Do not edit a generated marker block in isolation and assume the server renderer changed with it.

Keyboard checks cover skip/navigation, native radio keys, correction links, reset focus, form activation, disabled controls, and a forwarded focus ref. The fixture includes all four layout primitives and both foundation providers. Browser comparisons include a 320-CSS-pixel viewport, 200% root text-size stress, spacing overrides, RTL in the component fixture, and emulated forced colors/reduced motion. These are targeted checks; the root-size stress is not a substitute for testing actual browser zoom and user text settings.

## Initial Chromium result and snapshot

| Check | Result |
| --- | --- |
| `npm test` | 14 tests passed, including build/type fixtures and Node/HTTP/static regressions. |
| `npm run typecheck` | Passed. |
| `npm run test:a11y` with installed Chrome | 17 browser tests passed; the axe-scanned selected states had no detected violations. |
| Documentation structure | 10 Mermaid diagrams parsed; relative file links resolved. |

At the initial audit the repository had no commits and concurrent edits continued during validation, so the final combined run used a fixed copy of the current source with the same installed dependencies. The [evaluated source manifest](evidence/studio-source-manifest.json) records SHA-256 values for that source, configuration, lockfile, examples, and tests. Its canonical digest is `77199dd4b7211f940969961e0451a3beee0da0acf2fcad5acb03b582eb15a117` (JSON keys sorted using Python default separators). Documentation and this evidence file are excluded. This record describes the evaluated snapshot; later edits require affected checks to be revisited.

## Cross-browser and mobile follow-up

This follow-up exercises the current source with three desktop browser engines and four touch-enabled device profiles. Mobile profiles simulate viewport, screen, user agent, device scale, and touch input; they are not physical Android/iOS devices. Playwright WebKit is not a shipping Safari conformance assessment. See [Playwright emulation](https://playwright.dev/docs/emulation) and [browser builds](https://playwright.dev/docs/browsers).

| Project | Engine/build | Initial CSS viewport | Coverage |
| --- | --- | --- | --- |
| `desktop-chromium` | Chromium 161.0.8219.4 | 1280 × 720 | 20 desktop scenarios. |
| `desktop-firefox` | Firefox 162.0.1 | 1280 × 720 | Same 20 desktop scenarios. |
| `desktop-webkit` | WebKit 27.2 | 1280 × 720 | Same 20 desktop scenarios. |
| `touch-chromium-portrait` | Chromium; Pixel 7 descriptor | 412 × 839 | 6 touch/mobile scenarios. |
| `touch-chromium-landscape` | Chromium; Pixel 7 landscape descriptor | 863 × 360 | Same 6 touch/mobile scenarios. |
| `touch-webkit-portrait` | WebKit; iPhone 13 descriptor | 390 × 664 | Same 6 touch/mobile scenarios. |
| `touch-webkit-landscape` | WebKit; iPhone 13 landscape descriptor | 750 × 342 | Same 6 touch/mobile scenarios. |

These are descriptor **viewport** dimensions, not physical screen dimensions. Tests additionally resize to 320 CSS pixels and apply text-size/spacing stress. Changing viewport size in a test does not simulate physical rotation, browser chrome, or a software keyboard.

The [desktop suite](../../tests/browser/accessibility.spec.js) now includes clipboard denial/unavailability and actual keyboard scrolling. The [mobile suite](../../tests/browser/mobile.spec.js) uses `tap()` and verifies delivered touch events, category navigation, invalid-draft recovery, summary/field focus, JavaScript-disabled forms, component actions, rendered names/descriptions, target areas, and reflow. Label hit areas are included for radios. Its target check enforces a project minimum of 24 × 24 CSS pixels for these controls; it is not a general evaluator of every WCAG target-size exception. Selected visible states are scanned with axe under each engine. No rule is disabled to obtain a passing scan.

### Follow-up findings and fixes

| Observation | Resolution and scope |
| --- | --- |
| Mobile WebKit drew a styled select only 23 CSS pixels high despite `min-height` | Use a styled select appearance to honor the intended 44-pixel minimum and retain a visible dropdown marker. This strengthens the intended control sizing; the measured height alone does not establish failure of all WCAG exceptions. |
| Custom dropdown markers need to survive system color modes | Restore the platform select appearance in forced-colors mode with an explicit scalable height. Tests retain target-size and control-operation checks. |
| WebKit ignored unmodified arrow keys in a focused CSS preview, although Page Down/Space worked | Add unmodified arrow scrolling for focusable code regions. Preserve modifiers, native paging, Tab exit, and page scrolling at boundaries; cover vertical and horizontal scrolling. This is a keyboard usability improvement, not a claim that Page Down was inaccessible. |
| Chromium clipboard permission names are not portable to Firefox/WebKit | Keep real clipboard integration in Chromium; verify denied/unavailable selection and feedback paths in every engine. Firefox/WebKit clipboard success is not claimed by those fallback tests. |
| macOS WebKit uses platform keyboard-navigation conventions | Test all-item traversal with Option-Tab on macOS WebKit and Tab elsewhere; activate Reset through keyboard focus. Do not treat Safari's pointer-click focus policy as an application defect. [Apple documents the shortcut](https://support.apple.com/guide/safari/keyboard-shortcuts-and-gestures-cpsh003/mac). |
| Some asynchronous document callbacks do not settle when JavaScript is disabled | Use polling of synchronous rendered-layout reads in script-disabled contexts. Keep the actual no-JavaScript interaction checks; do not enable scripts to make them pass. |
| WebKit can deliver emulated touch while reporting `maxTouchPoints` as zero | Assert delivered touch events and successful taps rather than that engine-specific numeric value. |
| A separately created no-JavaScript context dropped project options | Use fixture-level JavaScript-disabled configuration so viewport/touch settings remain inherited. |
| Firefox initially failed before loading the app with “Could not find profile folder” | An opt-in fresh application-data directory resolved launch on this host. Existing Firefox data and OS privacy controls were not changed. This is consistent with the [reported macOS 27 startup issue](https://github.com/microsoft/playwright/issues/42768); the test result does not prove its underlying cause. |

### Follow-up results and source identity

The complete matrix passed **84 of 84 tests**, with no retries or skipped projects: 20 in each desktop engine and 6 in each touch profile. The selected axe-scanned states had no detected violations. The 14 Node/HTTP/static checks and `npm run typecheck` also passed; this does not increase automated WCAG coverage to all criteria.

The [follow-up source manifest](evidence/cross-browser-source-manifest.json) records the current files captured after the passing matrix run. Its canonical digest is `b2edfa84001836361abf30d75472573040e4d28118aaeb2e0c0bd3e75196c43e` (JSON keys sorted using Python default separators). It includes source, test fixtures, configuration, and the dependency lockfile; it excludes documentation, browser binaries, and runtime artifacts. The initial Chromium manifest above remains a historical record.

### Run the matrix

```sh
npx playwright install chromium firefox webkit
npm run test:a11y
# A faster single-engine run:
npm run test:a11y -- --project=desktop-webkit
# Only emulated touch projects:
npm run test:a11y -- --project='touch-*'
```

If Firefox has the profile-folder startup failure on macOS 27, use a fresh disposable application-data directory:

```sh
A11Y_FIREFOX_APP_DATA="$(mktemp -d /tmp/agentic-firefox.XXXXXX)" npm run test:a11y
```

The config passes this directory only to Firefox's `CFFIXED_USER_HOME` launch environment. It does not replace the shell home or open an existing personal browser profile. Other hosts can omit it. Engine availability failures should be reported as environment failures, not passed or silently skipped browser coverage.

All tests remain targeted automation. Native color-input filling checks value wiring, not the operating system picker UI. Taps do not establish VoiceOver/TalkBack usability, switch access, software-keyboard behavior, browser pinch zoom, safe-area behavior, or real-device compatibility. Those remain manual evaluation tasks.

## Semantic HTML audit

This audit applies the [semantic HTML guide](../foundation/semantic-html.md) to the current Studio, server-rendered error/success pages, standalone layout example, and representative React/Vue component compositions. It extends the historical Chromium and 84-case matrices above; it does not replace manual platform accessibility evaluation.

### Confirmed fixes and semantic improvements

| Observation | Resulting behavior | Regression |
| --- | --- | --- |
| Author `display` rules revealed ordinarily hidden Box/Grid/Stack content | Scoped layout rules preserve ordinary `hidden` for all four primitives, including responsive Box display utilities. `hidden="until-found"` is excluded from that override so supported engines retain native handling. | Actual geometry, focus attempts, role queries and multiple viewport widths; comparison with a native until-found element where supported. |
| Box mapped logical padding through a physical shorthand | Actual `padding-inline` and `padding-block` follow the writing axes instead of swapping in vertical layouts. | Computed CSSOM values in horizontal/vertical writing modes and LTR/RTL direction. |
| Named focusable `pre` elements relied on a generic implicit role | Each intentional preview scroll region has an explicit `region` role and a useful accessible name while preserving preformatted content. | User-facing region/name locators, scroll behavior, and scans of rendered states. |
| Native Studio forms had no accessible names | The forms are discoverable as “Theme settings” and “Foundation settings.” | Form/name lookup, field associations and actual `FormData` in both script modes. |
| The clearly global footer was nested inside main | The footer is a document-level contentinfo landmark, with scoped styling preserving its width and spacing. | One banner, main, navigation and contentinfo landmark in initial and response pages. |
| Invalid no-JavaScript foundation submissions removed the Downloads fragment destination | `#exports` remains with correction instructions; download links return only after a valid submission. | Fragment-target checks through rejection and recovery. |

The preview-role issue is an authoring semantics problem even when a scanner accepts the original markup: [ARIA in HTML](https://www.w3.org/TR/html-aria/#el-pre) identifies the generic role and naming restrictions for `pre`. Form names and the document-level footer are semantic improvements; their absence alone was not classified as proof of a WCAG failure.

### New regression evidence

The [semantic browser suite](../../tests/browser/semantics.spec.js) adds seven scenarios per desktop engine. It checks unique IDs, resolved ARIA ID references, associated labels, a single main/page heading, absence of positive tabindex, meaningful landmarks, current radio state, validation relationships, error recovery, and supported preview names. Intentional JavaScript category links are exercised through the application; script-disabled navigation is checked against actual fragment destinations.

A dedicated [component fixture](../../tests/fixtures/semantics.jsx) exercises all four primitives, both foundation providers, hidden and inert descendants, a hidden labeling reference, disabled fieldset inheritance, responsive source order, logical padding, and live input/checkbox properties. It verifies native submission data and state retention after React/Vue updates. This is representative coverage, not validation of arbitrary consumer markup or every polymorphic `as` combination.

The Node suite now validates authored Studio/example HTML and the actual tested HTTP success/error responses with HTML-validate 11.30.0. Representative React and Vue server output is validated too. Recommended rules are used with two documented project choices in [the validator helper](../../tests/html-validation.js): valid lowercase doctypes are accepted, and the optional native-element preference for `region` is relaxed for intentional preformatted scroll regions. Content-model, attribute, duplicate-ID, label, and ARIA checks remain active. Passing this validator is not full accessibility evidence.

### Semantic audit results and source identity

The complete matrix passed **105 of 105 browser tests** with zero failures, retries, flaky results, or skipped tests: 27 scenarios in each desktop engine plus 6 in each of four emulated touch profiles. This includes all 21 new semantic scenarios. The **16 Node/HTTP/static tests**, build, and `npm run typecheck` passed. The evaluated axe-scanned states had no detected violations. Retained mobile/landscape error-state screenshots were visually inspected; this is a limited rendering check, not a visual comparison baseline.

The [semantic source manifest](evidence/semantic-source-manifest.json) records source, fixtures, configuration (including root TypeScript configuration), and dependency lockfile captured after the passing run. Its canonical digest is `ebad82d48177e95c438a51bb12ebeff7ebe9e1a89ddb6eacfe2da2743997f639` (JSON keys sorted using Python default separators). Documentation, generated output, browser binaries, and runtime artifacts are excluded. Earlier manifests remain historical records. The engine/host versions and Firefox isolation procedure recorded above also apply to this run. Re-run the matrix with `npm run test:a11y` and the Node/source validators with `npm test`.

### Inspection-tool limitations found during the audit

Playwright role locators and its DOM-derived accessibility snapshot are not the operating system accessibility tree. In this environment a role locator still matches an inert descendant. Tests therefore verify native focus blocking, pointer actionability, and behavior after inert is removed instead of adding contradictory ARIA to satisfy the locator. Chromium additionally checks its native accessibility tree through CDP. Equivalent native accessibility-tree inspection was not performed for Firefox or WebKit; those engines retain DOM/name/relationship and native interaction evidence. No screen-reader speech or usability is inferred from these checks.

The audit found no duplicate IDs or unresolved ARIA references in the evaluated Studio states. The new invariants guard against regression; they are not claims that all possible states, external content, or future components were assessed. Source validation covers the authored/server output exercised here; browser checks cover parsed/runtime output. These are complementary checks because parsing can repair invalid HTML.

## Outstanding evaluation and ownership

| Remaining work | Responsible role | Required evidence |
| --- | --- | --- |
| Real screen-reader navigation and announcement quality | Component/Studio owners with accessibility evaluators | Relevant Windows/NVDA, macOS/VoiceOver, iOS/VoiceOver, and Android/TalkBack tasks according to the agreed support matrix. |
| Real browser zoom, text settings, OS forced colors, and mobile input | Product/Studio owners | Manual results, versions, content variants, and visual/focus observations. Emulation alone cannot establish this. |
| Complete WCAG A/AA applicability and process evaluation | Product owner and accessibility evaluator | Criterion-by-criterion scope, complete journeys, third-party content review, and known gaps. |
| Research with people with disabilities | Design/research owner | Observed task outcomes and remediation follow-up, including cognitive and motor access needs. |
| Shipping browser/OS combinations beyond the tested engine builds, other framework versions, and future adapters | Adapter owners | Target-specific test/evaluation records; the engine matrix above does not establish universal compatibility. |
| Arbitrary authored themes and consumer compositions | Consumer product owners | Actual foreground/background pairs, interaction states, labels, focus, content, and end-to-end outcomes. |

Use the [maintenance evidence template](maintenance.md#evidence-and-defect-templates) when extending this evaluation. Reopen affected checks when semantics, theme, content, routing, framework, rendering, or output profile changes. No project-wide conformance claim follows from a passing suite.
