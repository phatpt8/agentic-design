# Maintain current design decisions

Use this guide when a project's direction changes or work is handed between people or agents. The goal is a single discoverable account of current choices and their evidence, without turning a working note into an automatic source of truth.

## Replace superseded decisions

1. Identify the changed requirement, the current authoritative token or style, affected states and consumers. Inspect the cascade, theme mappings, generated output and documentation before editing.
2. Update the source decision and its consumers together. Remove obsolete declarations when safe; retain an explicit exception only when it serves a documented target, state or compatibility need. Avoid layering another override over an obsolete rule merely to win the cascade. Preserve unrelated consumer edits.
3. Rebuild any affected derived artifacts, then inspect the final computed result in representative viewports and states. Re-run affected interaction, accessibility and artifact checks. Recheck references to the old value or wording.
4. Update an existing project handoff when the task authorizes it, or create one when requested or required. Mark replaced assumptions as superseded and link to current evidence; never silently erase history that is needed for review. Avoid changing unrelated project records.

## A compact current-state handoff

Keep this in the consumer's established project notes or another agreed location. This is a template, not an automatically generated schema or a requirement to create a file for every task.

```text
Last checked: <date, source revision and dirty state>
Goal and target: <confirmed task, platforms, runtime and versions>
Current choices: <tokens, palette, behavior, formats and source paths>
Provenance: <design-system revision, token snapshot and local overrides>
Superseded: <old decision -> current decision, and when it changed>
Evidence: <actual checks, environments, outcomes, artifact paths>
Open: <unverified assumptions, accessibility/device checks and next decision>
```

A previous note is evidence of what was known then, not proof of the current application. Check the actual code, configuration and observed behavior before reusing a decision. A source change, dependency version, target, content, token, viewport, feature state or user correction can invalidate prior evidence. Record what was actually checked and keep unknowns open. Avoid secrets, private reasoning and personal media in handoffs.
