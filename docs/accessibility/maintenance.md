# Accessibility maintenance playbook

**Status:** Operating guidance with partial automation implemented. The repository's current automation is documented in [conformance and evaluation](conformance.md#existing-automation-and-remaining-evidence); the workflow below is not evidence that every gate is implemented or passed. The [Studio and component audit](studio-audit.md) records the current targeted checks and fixes.

Accessibility needs repeatable evidence for the actual product, not a one-time component audit. Keep the WCAG 2.2 AA target, native-platform guidance, and any separately established legal obligations distinct. A checklist helps maintain coverage but does not replace assessment of all applicable requirements.

## Make each change traceable

```mermaid
flowchart TD
    C["Change to intent, content, tokens, code or target"] --> I["Identify affected contracts and journeys"]
    I --> A["Automated checks on rendered states"]
    A --> M["Manual keyboard, visual and assistive-technology checks"]
    M --> D{"Acceptance met?"}
    D -->|"No"| F["Record impact, owner and remediation"]
    F --> I
    D -->|"Yes"| E["Record snapshot, environments and evidence"]
    E --> R["Release and monitor user feedback"]
    R -->|"Regression or environment change"| I
```

This is the intended workflow. An exception to a release gate records a decision; it does not turn a known applicable failure into conformance.

## Change checklist

For each UI-affecting change, record affected areas, checks performed, and any justified not-applicable decisions:

- **Content and semantics:** meaningful page title, headings, language, reading order, labels, alternatives, captions/media requirements, and native role/state mapping.
- **Operation:** keyboard completion, visible and unobscured focus, modal entry/exit, route changes, pointer/touch alternatives, and behavior when the focused item disappears.
- **Presentation:** relevant theme/state pairs, contrast, density and targets, zoom/reflow, text spacing, forced colors, reduced motion, and translated content.
- **Feedback:** validation, loading, empty, failed, stale, retry, success, and streaming states; announcements have useful timing and do not steal focus.
- **Composition:** real content in representative pages and complete tasks; no inaccessible third-party control or overlay interrupts the journey.
- **Evidence:** exact artifact, environments, observed outcomes, unresolved issues, and person responsible for retesting.

Use [practical patterns](practical-patterns.md) for implementation detail. Contract owners maintain reusable behavior; product owners validate content and composition. Designers maintain approved theme/state pairings; adapter owners evaluate each supported target. Name actual people or teams in work items rather than leaving “accessibility” as an unowned responsibility.

## Automate what is observable

| Layer | Proposed check | Important boundary |
| --- | --- | --- |
| Authoring | Target-appropriate semantic linting and invalid-ARIA checks | Cannot establish the quality of labels, reading order, or interaction. |
| Component/browser | Render representative variants, run an accessibility scanner, and assert roles, names, states, and relationships | Scan open dialogs, errors, menus, and loading/empty states, not only the initial screen. |
| Interaction | Test keyboard actions, focus destinations/restoration, errors, and recovery after async updates | Use actual browser interaction; snapshot markup alone cannot prove focus behavior. |
| Visual/preferences | Evaluate contrast pairs and exercise zoom, spacing overrides, forced colors, and reduced motion | Screenshots do not expose the accessibility tree or prove assistive-technology behavior. |
| Journey | Test important end-to-end paths with realistic content and third-party integrations | Retain manual and user evaluation for what automation cannot judge. |

Choose tools appropriate to each target; a browser scanner such as axe-core is an option, not a new installed capability of this project. Record scanner version, rule configuration, excluded scope, and incomplete/manual-review results. Pin reproducible configurations and review changes when upgrading them. Do not silence a rule globally to hide a local defect, or replace meaningful content with `aria-hidden` to obtain a passing scan.

W3C explains that [evaluation tools require human assessment](https://www.w3.org/WAI/test-evaluate/tools/selecting/). A score of 100 or zero detected violations is not conformance evidence for untested requirements.

## Manual smoke test for an affected journey

1. Start without a pointer. Find main content, traverse controls in both directions, activate actions with their expected keys, and complete the task. Confirm no trap, unexpected focus loss, or obscured control.
2. Trigger errors, loading, empty, retry, cancel, and success states. Open and dismiss overlays. Check focus after deletion, navigation, and data refresh.
3. Use the supported screen reader's reading and control-navigation modes. Verify headings, landmarks, names, descriptions, states, table headers, and announcements. “It spoke” is insufficient; confirm the task is understandable and operable.
4. Apply zoom, text resizing/spacing, forced colors where supported, reduced motion, and relevant themes. Test narrow screens, long labels, and right-to-left content when supported.
5. Repeat critical paths with touch and relevant mobile assistive technology. Include speech input, magnification, switch access, or other methods according to user needs and risk.

For screen-reader testing, document the commands/mode used and observed output. Do not rely solely on browser accessibility-tree inspection, automation emulation, or a sighted tester's first experience. Include compensated research with people with disabilities; W3C describes [involving users throughout a project](https://www.w3.org/WAI/planning/involving-users/).

## Support matrix and retest triggers

Define the matrix from actual users, supported products, and risk. The following is a **candidate baseline**, not a declaration of tested support:

| Candidate combination | Intended coverage |
| --- | --- |
| Windows with Chrome or Firefox and NVDA | Desktop screen-reader navigation and forms. |
| macOS with Safari and VoiceOver | Another browser/OS accessibility stack. |
| iOS with Safari and VoiceOver | Touch exploration, reading order, mobile forms and overlays. |
| Android with Chrome and TalkBack | Android touch and screen-reader behavior. |
| Supported desktop browsers without a screen reader | Keyboard, zoom/reflow, and relevant OS visual preferences. |

Select explicit browser/OS/assistive-technology versions and configurations when recording a result. Add other combinations required by the product; a small matrix cannot establish universal compatibility. Native applications need separate platform-specific rows and procedures.

| Trigger | Re-evaluate |
| --- | --- |
| Theme, token, typography, density, or branding change | Contrast pairings, states, focus, reflow, text spacing, and hit areas in affected contexts. |
| CSS reset, Tailwind, or component styling upgrade | Focus visibility, hidden content, reading order, user preferences, and responsive states. |
| Framework, router, portal, dialog, or virtualization change | IDs/relationships, focus lifecycle, announcements, semantics, hydration, and full interaction. |
| Copy, translation, assets, or media change | Names, label-in-name, alternatives, language, captions, expansion, and error comprehension. |
| New language/platform adapter or changed output profile | All affected target mappings and complete journeys; previous-target results cannot approve the replacement. |
| Browser/AT release, dependency issue, user report, or revised standard | Reproduce affected flows and update support evidence and guidance. |

Retest affected checks on each change. As a suggested team cadence, review support versions and open issues monthly, and revisit representative end-to-end evaluation and user research quarterly or after major changes. These intervals are project policy suggestions, not WCAG requirements. Do not let a calendar cadence delay fixing an identified barrier.

## Evidence and defect templates

Copy this record into the project's chosen issue/report system; serialization and tooling remain open:

```text
Scope: page/component, target profile, complete journey, states and theme
Artifact: commit/build ID or exact snapshot; contract and generator versions if used
Environment: OS, browser, assistive technology, versions and relevant settings
Procedure: setup, input method, steps and expected result
Observed: actual behavior, outcome and supporting artifacts
Requirement: relevant criterion/contract; rationale for any not-applicable decision
Result: pass / fail / not tested / not applicable, with explanation
Limitations: untested scope, assumptions and unresolved issues
Accountability: evaluator, date, owner, issue link and retest result
```

Keep sensitive personal data out of recordings and issue attachments. Prioritize user impact independently of scanner severity: inability to complete login, payment, or another essential task needs urgent action even if few elements are affected.

For a release exception, additionally record affected versions and users, available workaround, decision owner, remediation date, review/expiry date, and communication plan. Follow [release and reporting](conformance.md#release-and-reporting); disclose applicable failures and do not label the affected scope conformant. On a regression, restore a usable path or roll back where appropriate, fix the root cause, and add a focused regression scenario plus manual retest instructions.

## Agent and generator handoff

Require the agent to return the selected target, preserved accessibility contract, unsupported requirements, checks actually run, manual checks still pending, and links to evidence. Never fabricate screen-reader testing or infer accessibility from the framework, a screenshot, or an automated score. Regeneration that changes semantics, behavior, styling, or target invalidates the affected earlier evidence until retested.

Studio should help authors catch problems without silently changing meaning: explain failing color pairs, associate validation feedback with controls, retain previous values, and make generated-code previews and diffs keyboard accessible. Export warnings must travel with the relevant artifact. These are authoring-tool requirements to implement and evaluate, not claims about current Studio behavior.
