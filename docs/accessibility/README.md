# Accessibility standard

**Status:** Draft standard; adoption target, not a statement of current conformance.  
**Scope:** Design tokens, components, documentation, Foundation Studio, framework adapters, and their supported use on web. Future native adapters apply the platform guidance described below.

This standard establishes the accessibility requirements for Agentic Design. Accessibility is a design and engineering requirement throughout the component lifecycle. The system should support people using keyboards, touch, screen readers, magnification, voice control, and other assistive technologies, as well as people with cognitive, visual, auditory, and motor disabilities.

- [Requirements](requirements.md) — high-level requirements for foundations, components, and authoring tools.
- [Semantic HTML and browser trees](../foundation/semantic-html.md) — DOM/CSSOM, machine reading, hiding, source order, and platform mappings.
- [Practical patterns](practical-patterns.md) — forms, focus, themes, zoom, dynamic content, and real-time tables.
- [Maintenance playbook](maintenance.md) — change checklist, proposed testing layers, support matrix, regression triggers, and evidence templates.
- [Conformance and evaluation](conformance.md) — target, responsibilities, evidence, and release decisions.
- [Studio and component audit](studio-audit.md) — implemented fixes, regression commands, evaluated scope, and remaining checks.
- [W3C references](references.md) — normative standards and supporting guidance.

## Target

Web experiences produced and maintained by the project target **WCAG 2.2 Level AA**, including all applicable Level A and AA success criteria. This is a target, not evidence that the current project or any consuming application conforms. WCAG conformance applies to complete web pages and complete processes; a token, component, or library cannot by itself establish conformance of a consuming page.

For native applications, use the relevant operating system accessibility APIs and platform guidance. [WCAG2ICT](https://www.w3.org/TR/wcag2ict-22/) provides informative guidance for applying WCAG concepts to non-web software; it does not itself impose requirements or replace applicable platform or legal requirements.

## Principles

Follow WCAG's four principles: content and controls must be perceivable, operable, understandable, and robust. Design for accessibility from the start, expose meaningful semantics by default, respect user preferences, and preserve flexibility for the consuming product. Consult people with disabilities throughout design and evaluation.

## How to use this guidance

Start with the user's task and a technology-independent accessibility contract. Map it to the selected platform's semantics, evaluate the actual rendered experience, and retain evidence for that target and scope. Changing the language, framework, styling, content, or theme requires retesting affected behavior. Default HTML/CSS, vanilla JavaScript/TypeScript, React, Vue, and Tailwind outputs follow the same observable web requirements; other targets need appropriate mappings and evidence.

Use the practical patterns during implementation and the maintenance playbook during review and release. Neither document is an exhaustive WCAG assessment. Targeted checks and fixes are recorded in the Studio and component audit. Formal conformance evaluation and manual assistive-technology testing remain outstanding; the practical guidance alone is not evidence that a requirement has been met.
