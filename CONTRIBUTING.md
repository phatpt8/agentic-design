# Contributing to Agentic Design

Thanks for helping improve the project. Agentic Design is a local prototype; check the [architecture and capability inventory](docs/architecture.md) before relying on a proposed feature as an implemented one.

## Before making a change

Describe the user need, target platform and technology, relevant foundation or component contracts, and the behavior you expect. Keep changes focused. For components, follow the [component principles](docs/components/principles.md), [naming convention](docs/components/naming.md), and [component template](docs/components/template.md). Use native semantics where appropriate and retain accessible, no-JavaScript behavior where the target supports it.

## Develop and verify

The recorded environment is Node 24.22.2. From the repository root:

```sh
npm ci
npm test
npm run typecheck
```

Run `npm run test:a11y` for changes affecting browser behavior or accessibility after installing the Playwright browsers with `npx playwright install chromium firefox webkit`. See [conformance and evaluation](docs/accessibility/conformance.md) for the scope and limitations of accessibility checks. Use separate ports with `A11Y_STUDIO_PORT` and `A11Y_FIXTURE_PORT` if needed. Documentation-only changes should at least be checked for accurate status and working relative links.

Describe what changed, the tests actually run, and any unverified platforms, assistive technologies, or compatibility risks. Tests and automated accessibility scans are evidence, not proof of complete conformance. Do not include secrets or personal data in fixtures or reports.

For harness transition/budget, token normalization, modeled component contracts,
or Studio/library interaction changes, also run the
[formal contract checks](formal/README.md). Update their implementation mapping
when behavior changes and retain the positive and negative controls. Report
model-checking, theorem-proving, and executable test evidence separately. Run
`npm run test:formal:browser` for the modeled UI handlers, in addition to the
existing browser suite when affected.
