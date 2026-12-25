# Conformance and evaluation

## Scope and responsibility

| Scope | Responsibility | Evidence |
| --- | --- | --- |
| Design system team | Provide accessible defaults, component behavior, semantics, documentation, and supported adapter contracts. Evaluate Studio and documentation as web experiences. | Component and page results, supported environment matrix, known issues and remediation status. |
| Product team | Provide meaningful content and labels, compose components correctly, validate custom themes, and evaluate complete pages and journeys. | Product-level evaluation, including real content and complete processes. |
| Native adapter team | Apply platform accessibility APIs and interaction conventions; use WCAG2ICT as applicable guidance. | Platform-specific evaluation and assistive-technology results. |

A component passing its checks does not make an application conformant. WCAG 2.2 AA conformance for a web page requires all applicable A and AA criteria and the other conformance requirements, including complete pages and complete processes. Claims are optional; any claim must follow the [WCAG conformance requirements](https://www.w3.org/TR/WCAG22/#conformance-reqs). Do not claim conformance without evaluation of the stated scope.

## Evaluation process

1. Define the scope, target, representative pages and flows, variants, states, themes, supported browsers, and assistive technologies.
2. Evaluate designs and tokens early. Measure color pairs in context, including focus, error, disabled, translucent and image backgrounds where applicable.
3. Run automated checks for detectable issues, then manually assess keyboard use, focus visibility and order, accessible names and state announcements, text resizing, reflow, contrast, user preferences, and interaction behavior.
4. Exercise representative flows with screen readers and other assistive technologies across the supported matrix. Include disabled users in research and usability evaluation where possible.
5. Record criterion, reproduction steps, affected scope, severity, environment, owner, and remediation. Retest fixes and assess regression risk before release.

Use the [maintenance playbook](maintenance.md) for a change checklist, candidate environment matrix, retest triggers, and copyable evidence records; use [practical patterns](practical-patterns.md) to implement observable behavior. These are proposed practices, not completed evaluation.

Automated checks cannot establish conformance alone. Maintain a documented browser and assistive-technology support matrix and revisit it as products and platforms change.

## Release and reporting

A release candidate should have no known unresolved applicable Level A or AA failures in the evaluated scope. If a release proceeds with an unresolved issue, document its impact, affected versions, workaround if any, owner, remediation plan, decision owner, and review/expiry date; do not represent the affected scope as conformant. Publish known limitations for consumers. Review accessibility when components, tokens, supported platforms, or standards change.

## Current evidence

No formal WCAG conformance evaluation has been completed for this project. Targeted browser accessibility scanning and interaction regressions now exist; screen-reader evaluation and a complete criterion-by-criterion assessment remain outstanding. See the [Studio and component audit](studio-audit.md) for the evaluated scope and limitations. The standard describes the intended target and process; it does not certify the existing prototype or its exported tokens.

## Existing automation and remaining evidence

| Check | Existing mechanism | What it does not establish |
| --- | --- | --- |
| Layout build and types | `npm run build`, `npm run typecheck`, and the type fixture compiled by `npm test` | Compatibility across every declared framework version or browser. |
| Layout static output and CSS | `tests/layout.test.js`, run by `npm test` | Complete product journeys or assistive-technology behavior. |
| Default color pairs and server validation | `tests/tokens-accessibility.test.js` and `tests/studio-server.test.js`, run by `npm test` | Arbitrary theme contrast, rendered focus, or announcement quality. |
| Rendered Studio and component regressions | `npm run test:a11y`: Playwright interactions, visual-preference checks and axe scans in selected states | Full criterion coverage, real screen-reader behavior, other untested browser/OS combinations, or universal compatibility. |
| Manual and product evaluation | Process described above; formal conformance evaluation not completed | A passing automated run is not a substitute for this evidence. |

For each evaluation, record the source revision or artifact identity, command or manual procedure, environment, scope, result, known failures, and reviewer. When the repository has no commit history yet, identify the exact tested snapshot rather than inventing a revision. Publish current results separately from intended release gates.
