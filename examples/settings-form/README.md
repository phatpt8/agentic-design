# Run the settings-form reference

This standalone HTML/CSS/JavaScript example implements the [settings-form pattern](../../docs/design-patterns/settings-form.md). It uses fake, in-memory settings and a local service so validation, pending state, save outcomes, and recovery are reproducible. The server renders the page and provides its API and native POST path; there is no standalone static HTML page to open directly.

## Start

From the repository root, with dependencies installed:

```sh
npm run example:settings
```

Open [http://127.0.0.1:4175](http://127.0.0.1:4175). Use the page's example configuration to choose a startup/enterprise profile, workspace, and scenario, then open that example. These controls belong to the demonstration, not the account's editable settings.

To use another port in a POSIX-compatible shell:

```sh
SETTINGS_PORT=4176 npm run example:settings
```

Use the printed address. Stop the process with **Ctrl+C**. Restarting clears stored values and fault history; a separate browser session starts with separate demo state.

## Try the complete journey

1. Let the enhanced form load its settings. Saving is unavailable while initial data is pending.
2. Clear the display name or enter an invalid email, then save. The error summary links to associated field errors, and your values remain available to correct.
3. Enter valid values and change the notification preference. Save and observe the pending feedback, success message, and new revision.
4. Reload current settings to confirm the saved values. If you have unsaved edits, explicitly discard them or choose to keep editing.
5. Use the scenarios below to exercise failure and recovery. Disable JavaScript and repeat native form validation/save to test the server-rendered path.

| Scenario | Example URL | Expected behavior |
| --- | --- | --- |
| Success | `/?profile=startup&scenario=success` | Valid changes save and become the new baseline. |
| Initial API load failure | `/?profile=startup&scenario=load-error` | First enhanced load fails; **Retry loading** can recover. Initial server-rendered data is still available without JavaScript. |
| Save failure | `/?profile=startup&scenario=save-error` | First valid save fails; retain the draft and retry deliberately. |
| Concurrent edit | `/?profile=enterprise&workspace=alpha&scenario=conflict` | First valid save encounters a newer server revision. Retain the draft; explicitly discard/reload before saving against the new baseline. |
| Unknown save outcome | Simulate a network interruption after submission. | Preserve the draft and reconcile through an explicit reload before another save; aborting a request does not undo a committed write. |
| Permission denied | `/?profile=enterprise&workspace=alpha&scenario=forbidden` | The form is read-only and direct writes are rejected by the mock service. |
| Another workspace | `/?profile=enterprise&workspace=beta&scenario=success` | Workspace-specific demo values remain separate. |

Fault history is scoped to the demo session/context and scenario. Reopening the same scenario in the same session does not necessarily reset its first-failure counter. In a JavaScript-disabled page, load-failure simulation is API-specific; server POST errors still preserve submitted values and a successful POST redirects to a result page.

## Understand the boundary

The same core contract applies to both profiles: load a resource/revision, edit and validate a draft, save one snapshot, preserve failures, and reconcile stale revisions. Enterprise adaptation adds visible context and permission/concurrency scenarios, rather than a different input component or weaker/stronger accessibility contract.

This is not a production account service. Workspace selection and cookie-backed fake state do not provide real authentication or tenant isolation. Replace the mock with the product's authorized, context-bound service; retain server validation and revision checks. Do not send sensitive account data to this example or infer that UI read-only state enforces access control.

The implementation is split by responsibility:

- `src/patterns/settings-form/model.js`: pure field rules and value comparison.
- `src/patterns/settings-form/controller.js`: native form lifecycle, requests, draft state, and recovery.
- `src/patterns/settings-form/render.js`: server-rendered HTML structure and values.
- `examples/settings-form/app.js` and `styles.css`: browser transport setup and presentation.
- `scripts/settings-form-server.js`: demo API, native POST handling, scope, and fault simulation.

These paths are relative to the repository root. Framework or native adaptations should reuse the behavior contract and their existing data/lifecycle tools; this example does not publish equivalent React/Vue/native components.

## Check the result

```sh
npm test
npm run test:settings
```

Install Playwright engines first if needed with `npx playwright install chromium firefox webkit`. The settings command starts its own server and checks desktop engines and emulated touch profiles; close a manually started server if it occupies the configured test port. Review the [pattern's verification scope](../../docs/design-patterns/settings-form.md#regression-and-publication-gates) for remaining production, assistive-technology, and real-device evaluation.

The browser test server defaults to port4393 (`A11Y_SETTINGS_PORT` overrides it). Existing `A11Y_FIREFOX_APP_DATA`, `A11Y_OUTPUT_DIR`, and `A11Y_REPORT_DIR` settings also apply; use a fresh Firefox application-data directory on macOS hosts that need it. Reports/traces are ignored local test outputs, not committed audit records. The visual reference is light-themed; qualify any consumer mode/locale adaptation separately.
