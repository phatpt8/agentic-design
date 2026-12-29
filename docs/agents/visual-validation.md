# Inspect and refine a rendered interface

Use this workflow when a task changes an interface or visual output. A successful build establishes that the project compiled; it does not establish that the rendered result matches the brief or that interactions work. Choose the smallest checks that cover the change and the supported target.

## Establish what success looks like

Before visual work, inspect the existing project and collect the user's stated direction, intended audience, target devices and consequential constraints. Reuse answers already given. Ask focused questions when a missing decision would change the design; do independent work while waiting. Identify representative content, a primary workflow and a small set of observable criteria, such as hierarchy, artwork brightness, crop, spacing and interaction feedback. A reference image is guidance, not permission to copy protected assets.

Record which criteria are user-confirmed, which are observed project behavior, and which are provisional defaults. Do not treat a subjective assessment as user approval.

## Render early, inspect, revise

1. Run the existing application or an isolated representative preview when authorized. Verify the actual route, data and build identity. Use representative states and a local test asset without exposing personal media.
2. Inspect the rendered interface before polishing details: check visual hierarchy, palette, legibility, asset brightness and the primary path against the stated direction. Inspect at a wide viewport and a narrow viewport; include enlarged text when relevant. Compare the actual result with the reference and the stated criteria, not just the DOM or CSS declarations.
3. Exercise the primary interaction using relevant pointer, touch and keyboard input. For motion, inspect the reduced-motion state. For media output, use the [media editor pattern](../design-patterns/media-editor.md) and open an exported artifact in an independent viewer when feasible.
4. Identify specific discrepancies and their likely source. Fix the source of a superseded decision, not just its visible symptom. Review token, stylesheet and documentation effects as described in [maintain design decisions](design-decisions.md).
5. Re-render after each consequential visual or behavior change; repeat affected interaction and accessibility checks. Recheck the latest revision, not an earlier screenshot. Validate the final state at the target sizes and representative content.

Record the actual environment, viewport, input state, artifact and observed outcome. A screenshot is useful evidence of a particular state, not evidence of keyboard operation, motion, export correctness or WCAG conformance. Store screenshots or uploaded media only when authorized; use local non-sensitive fixtures by default.

## If rendering is unavailable

Complete independent work, explain the missing tool, environment or input, and provide concrete steps for the remaining check. Mark visual appearance, interaction, device behavior and exported output as **not verified** unless actually observed. Never imply that a build, automated accessibility scan or generated code confirms them. If a target is unsupported, report the limitation rather than choosing an unrequested framework or platform.

## Hand off

Report the intended direction, what was observed and changed, the revision and environment tested, and any material discrepancies or pending checks. Link evidence only if it exists. User acceptance is separate from the agent's inspection.
