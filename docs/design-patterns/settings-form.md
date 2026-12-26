# Settings form: load, edit, validate, and save

**Status:** Initial runnable web reference pattern with a technology-independent behavior contract. The reference uses native HTML/CSS/JavaScript, a light-theme presentation, and a local mock service. It does not establish React/Vue/native implementations, production authorization, or complete accessibility conformance.

Use this pattern when a person reviews an existing set of preferences, changes them deliberately, and saves an explicit result. Use a different contract for autosave, multi-step onboarding, sensitive credential changes, or an irreversible action. Those workflows need their own timing, confirmation, and recovery decisions.

## Start the reference

From the repository root, with dependencies installed:

```sh
npm run example:settings
```

Open [http://127.0.0.1:4175](http://127.0.0.1:4175). The page presents one settings form, with optional workspace and fault controls under the example details. Those controls configure the demonstration; they are not consumer settings or a production permission interface. See the [example instructions](../../examples/settings-form/README.md).

The server stores fake values in memory, scoped to a demo browser session and workspace/profile. Restarting it loses those values. No audit log, account service, external email delivery, or persistent database is provided.

## Keep the contract independent of technology

The shared intent is to load a settings snapshot, edit a draft, validate it, submit a known revision, and communicate the outcome without silently losing changes. It specifies observable behavior and responsibilities; a framework, storage syntax, HTTP endpoint, or component filename does not define its meaning.

| Part | Contract |
| --- | --- |
| Snapshot | Current values, an opaque revision token, stable resource/context identity, and whether saving is permitted. The mock service uses an integer revision. |
| Draft | The person's editable values, separate from the last accepted snapshot. Preserve them on validation and expected save failures. |
| Validation | Required field rules and useful field/form diagnostics, applied again by the trusted service. Client feedback is not enforcement. |
| Load | Obtain the selected resource/context and its latest revision, with cancellation/stale-result protection appropriate to the target. |
| Save | Submit a validated snapshot of the draft and its expected revision to the same context. A successful response supplies canonical saved values and a new revision. |
| Conflict | Refuse an obsolete write. Preserve the draft, explain that the resource changed, and require an explicit reconciliation or discard/reload decision. |
| Permission | Reflect save capability in the UI and enforce it at the service. A hidden or disabled control does not grant or deny authority. |
| Lifecycle | Prevent duplicate pending saves, remove owned listeners/subscriptions, ignore obsolete responses, and stop applying results after disposal. |

A native application can map this contract to its own controls, accessibility APIs, service client, and lifecycle. A React or Vue implementation can use the existing application's form/data layer. Neither must duplicate this reference's DOM controller or invent a new global store.

### Reference fields

| Field | Rule and meaning |
| --- | --- |
| Display name | Required after trimming; 1–80 Unicode code points on one line, without embedded control characters. Preserve the draft while displaying errors. |
| Email address | Required after trimming; at most 254 characters, with one `@`, no whitespace, and no control characters. This is intentionally basic example validation, not a complete email-address parser or a deliverability check. |
| Email notifications | Boolean preference. An unchecked native checkbox maps to `false`; it is not a missing required value. |

The server accepts only the contract's supported fields. A consumer extending the data must also extend its validation, persistence/authorization rules, examples, and regression coverage. Names, help, status, and errors belong in the consumer's localization/content layer.

## Own the responsibilities

```mermaid
flowchart LR
    C["Shared task, field rules and recovery contract"] --> V["Native form view and draft"]
    V --> O["Controller or target data integration"]
    O --> S["Service: validation, capability and revision check"]
    S --> O
    O --> V
    C --> E["Target and complete-task evaluation"]
    V --> E
    S --> E
```

| Layer | Reference location | Responsibility |
| --- | --- | --- |
| Pure rules | `src/patterns/settings-form/model.js` | Field validation and value comparison without DOM, framework, or network dependencies. |
| Interaction adapter | `src/patterns/settings-form/controller.js` | Draft/loading/save behavior, native form semantics, request lifetimes, and recovery. |
| Web presentation | `src/patterns/settings-form/render.js`, `examples/settings-form/` | Server-rendered structure, browser transport integration, styles, and progressive enhancement. |
| Mock product service | `scripts/settings-form-server.js` | Demo session/workspace scope, server validation, permission simulation, revision checks, and deterministic failures. |
| Consumer product | Supplied by the adopting team | Actual identity, authorization, persistence, API/data ownership, privacy, localization, and operational support. |

These roles express the [component hierarchy](../components/hierarchy.md). The settings pattern composes controls and task guidance; a connected product feature owns its business integration. They need not become separate packages or files in every target.

## Preserve a coherent state lifecycle

```mermaid
stateDiagram-v2
    [*] --> Loading
    Loading --> Ready: Snapshot available
    Loading --> LoadFailed: Load failed
    LoadFailed --> Loading: Retry loading
    Ready --> ReadOnly: Save not permitted
    Ready --> Saving: Submit current valid values
    Ready --> Editing: Change a value
    Editing --> Validation: Submit invalid values
    Validation --> Editing: Correct the draft
    Editing --> Saving: Submit valid draft
    Validation --> Saving: Submit corrected draft
    Saving --> Saved: Canonical values and new revision
    Saved --> Editing: Make another change
    Saving --> ReadOnly: Service denies save
    Saving --> SaveFailed: Expected save failure
    SaveFailed --> Editing: Change the retained draft
    SaveFailed --> Saving: Retry retained valid draft
    Saving --> Conflict: Stale revision
    Saving --> SaveUnknown: Save outcome cannot be established
    SaveUnknown --> Loading: Explicit reconciliation reload
    Conflict --> Loading: Explicit discard and reload
    Editing --> Loading: Explicit discard and reload
    Saved --> Loading: Reload current settings
```

The diagram describes user-observable behavior, not mandatory enum names or one file per state. Permission checks still apply to every write, including a request made outside the UI. A target may represent dirty/validation state alongside a loaded snapshot if it prevents contradictory outcomes.

During initial load, communicate waiting and prevent saving incomplete data. During a save, capture one draft snapshot, communicate progress, and prevent repeated submissions until that attempt settles. Do not silently replace a failed draft with defaults. After success, update the baseline and revision so reset/reload and later saves have the correct meaning.

A definite not-applied save failure retains values and permits a deliberate retry. An obsolete revision must not be “fixed” by simply attaching a newer token to the same unreviewed payload. An uncertain save outcome preserves the draft but blocks another write until an explicit reload/reconciliation establishes current state. Cancellation or unmount does not undo a write already accepted by the server.

## Accessibility and progressive enhancement

Use persistent visible labels, native form elements, useful autocomplete, and associated help text. On validation failure, show a focused error summary with links to the affected controls, add field errors to their descriptions, and mark known-invalid values. Keep entered values visible and editable for correction.

Place status feedback outside the region marked busy so waiting, save results, and recovery messages remain available. Preserve useful focus when loading and saving; do not make every status an urgent alert or move focus automatically on every successful update. A reload that discards edits needs an explicit choice, with a way to keep editing.

The HTML form uses `novalidate` deliberately so the shared client/service validation supplies consistent inline errors and a focused summary. Native types, labels, required semantics, autocomplete, and form submission are retained; Unicode length limits are checked in the shared model rather than a conflicting UTF-16 `maxlength`. The HTML form has a native server submission path. Without JavaScript, the server validates submitted values, preserves them in error responses, and redirects after a successful save. Client-side loading and duplicate-save suppression enhance that path; they are not substitutes for service validation and revision checking. The `load-error` demo scenario affects the enhanced API load, while the initial server-rendered page already has data.

Verify actual labels, focus, keyboard/touch operation, contrast, reflow, enlarged text, forced colors, and announcements in the selected target. Automated role checks and axe scans do not establish native screen-reader usability. Follow the [accessibility patterns](../accessibility/practical-patterns.md) and [maintenance guidance](../accessibility/maintenance.md).

The demo protects enhanced context switching with a discard/keep choice and blocks switching during an active operation. Its native fallback warns that opening another example replaces the page. A consuming application must connect the same draft-ownership policy to its own router/navigation lifecycle. Reference styles consume existing `--ad-*` foundation variables with baseline fallbacks; custom themes still need contrast and state evaluation.

## Start simple and extend for real requirements

Use one quality bar for every product. Begin with the smallest complete journey: load, edit, validate, save, and recover. Accessibility, retained drafts, clear status, server validation, and appropriate security boundaries remain requirements; simplicity removes unnecessary machinery, not necessary behavior.

| Requirement | Start with | Extend when needed |
| --- | --- | --- |
| Ownership | A clearly accountable feature/service owner; roles can be combined. | Add domain or shared-library maintainers when reuse and change impact require coordination. |
| Data | One known account/resource and the application's existing data adapter. | Add explicit context binding and cache identity when multiple workspaces/resources are involved. |
| Permissions | Enforce actual resource access in the trusted service. | Integrate the required denied/expired access and permission workflows; UI state remains a reflection of authority. |
| Concurrency | Preserve edits and refuse an obsolete save whenever another update is possible. | Add a merge/reconciliation interface only when reload/discard is insufficient for the task. |
| Delivery | Qualify the actual journey and supported environments. | Add required locale/brand/target ranges, staged rollout, and migration/operational processes as their scope grows. |

Optional demo scenarios expose separate workspaces, read-only simulation, and a stale-write case through this same form. Cookie/session and workspace maps are test fixtures, not production authentication, tenant isolation, or RBAC. A production service derives authority and resource scope from trusted identity rather than copying the selectable demo context. See [simple-first adoption](../components/adoption.md).

## Regression and publication gates

```sh
npm test
npm run test:settings
```

The first command runs repository build/type and Node checks. The settings suite exercises the rendered pattern in Chromium, Firefox, WebKit, and emulated touch profiles. Its scope includes field validation/relationships, pending state, retained drafts, save/retry, conflict/reload, read-only behavior, context separation, and native no-JavaScript submission. HTTP checks cover trusted-service validation and revision/permission behavior independently of the UI.

Before production adoption, connect the actual service and evaluate its complete workflow, supported locales/targets, failure ambiguity, data/privacy policies, and operational constraints. Perform manual assistive-technology and real-device checks for the agreed support scope. Test outcomes apply to the recorded revision/environment; this reference is not a blanket stable-support or conformance claim.

Return to the [pattern index](README.md) to choose other task guidance, or the [example walkthrough](../../examples/settings-form/README.md) to exercise these outcomes locally.
