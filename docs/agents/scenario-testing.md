# Scenario testing

**Status:** A static, fictional [scenario fixture](../../examples/scenarios/index.html) and browser regression checks are available. There is no state injection SDK, production data connector, screenshot baseline manager, or automated visual comparison service.

## Define representative states

Before implementing a flow, agree on the states that change what people can perceive or do. Record a stable scenario ID, fixture inputs, expected visible and programmatic state, supported interactions, expected outcome and recovery, and environment. Typical cases include loading, empty, error, selected and permission denied; use only the states relevant to the task. Include network and storage failures only when their actual behavior is under test.

Use synthetic, non-identifying data in an isolated test route or local fixture. Never switch real accounts, permission records, production data, or persistent user settings to create a test state. Avoid presenting a static mock as proof of the real transition or backend authorization. A permission-denied view is presentation, not an access-control test. For a live region, test a real transition separately: text already in a server-rendered `role="status"` is not proof of an announcement.

## Available fixture and checks

Open `examples/scenarios/index.html` directly or use the repository's browser tests. The five sections have stable IDs and fragment links; the selected state uses an actual radio group. No JavaScript, server, network or user data is required. Each section is independent: links to another section do not simulate a request or a successful retry. Browsers may restore form choices across reloads; use a fresh browser context to reset them. The fixture is a starting point for consumer-owned state matrices, not a component or production template.

Run `npm run test:a11y -- --grep 'scenario fixture'` after installing the configured browsers. These tests cover the fixture's semantics, navigation, choice, reflow and a script-free rendering path in the configured browser profiles. Run consumer tests against the real flow separately, including loading-to-result transitions, focus movement, live announcements, keyboard behavior, permissions, and recovery. Accessibility scanners and DOM assertions do not establish conformance or screen-reader usability.

For repeatable screenshots, use a fresh browser context with a pinned browser build, viewport, device scale, locale, font assets, color scheme and reduced-motion preference. Reset local and session storage, freeze or inject time and randomness in the consumer fixture, wait for an explicit ready signal and fonts, then capture each stable scenario ID. Record the repository and fixture revision and compare only against a reviewed baseline in the same environment. Dynamic content, font rendering and OS differences can create noise. Keep snapshots in a user-approved location, avoid real data, and treat visual comparison as a supplement to interaction and manual accessibility checks. No screenshot is created by the fixture itself.

## Example scenario record

```text
ID: projects.permission-denied
Data: synthetic account, no network or production storage
Expected: labeled explanation; request-access guidance; no project data
Interaction: keyboard reaches available recovery link if one is provided
Viewport and locale: record actual values and text direction
Evidence: check, target, result and artifact location; manual checks pending
```

Adapt the wording and interactions to the product. Review long translations, right-to-left direction and enlarged text where relevant; see [content and language](../foundation/content-and-language.md) and [visual validation](visual-validation.md).
