# Button

**Status:** Proposed contract; not implemented or exported. **Version/owner:** not assigned. This document guides design and future implementation; it is not evidence of accessibility conformance.

## At a glance

| Question | Decision |
| --- | --- |
| What does it do? | Starts an action such as saving, deleting, opening a dialog, or submitting a form. |
| What is the web element? | Native `<button>`; use an `<a href>` when the primary purpose is navigation. |
| What does a person need? | A clear action name, an operable control, visible focus, and feedback when the action needs it. |
| What is available today? | Native HTML buttons can be used directly. There is no Agentic Design Button package, CSS, React component, or generator yet. |
| Initial implementation target | Modern desktop and mobile web; HTML/CSS and React with strict TypeScript. Browser versions and support evidence are not yet established. |
| Other targets | Vue, iOS, Android, and other profiles need separate implementations and evaluation. Do not equate mobile web with a native app. |

## Choose the right control

Use a button for an action in the current context. Use a link for navigation to a URL, including navigation that looks like a button. Use a checkbox or switch for an enduring form setting when that better describes the user's choice. A toggle button and a menu button require additional contracts for state, labeling, and behavior; they are outside this first command-button contract. A button can open a dialog, but the dialog owns its focus lifecycle.

## Anatomy and content

1. **Control:** one native interactive element and one activation target.
2. **Label:** concise, action-oriented visible text such as “Save changes”; name the consequence rather than using a generic “Submit” where practical.
3. **Optional decorative icon:** supports the label and is hidden from the accessibility tree. An icon-only button needs a programmatic action name, such as “Search”, and should be used only when the icon and context make the action understandable.
4. **Optional progress indicator:** accompanies, rather than replaces, the action name while an operation is pending. Status and recovery belong to the surrounding flow.

Do not nest links, buttons, inputs, or other interactive descendants inside a button. Labels must remain legible under translation and text resizing; do not make an icon the only visual cue for a destructive action. When visible text is present, the accessible name must contain that text so speech-input users can refer to it. See [content and language](../foundation/content-and-language.md) and [practical accessibility patterns](../accessibility/practical-patterns.md).

## Proposed web API

These are requirements for a future implementation, not importable props. Use the platform's native names and forward supported button attributes, events, and the button ref. An implementation must document its exact types and versions.

| Input | Proposed type and default | Contract |
| --- | --- | --- |
| `children` | Content with an accessible name; required | Normally visible action text, optionally with a decorative icon. Icon-only usage must supply an accessible name. |
| `type` | `'button' \| 'submit' \| 'reset'`; default `'button'` | The component explicitly renders its default to avoid accidental form submission. Use `submit` or `reset` only when intended. Native HTML itself defaults to submit in a form when type is omitted. |
| `variant` | `'primary' \| 'secondary' \| 'text'`; default `'primary'` | Visual emphasis only; does not change semantics or behavior. The exact visual mappings are proposed, not shipped. |
| `size` | `'small' \| 'medium' \| 'large'`; default `'medium'` | Density preference, not permission to violate target-size or text-resizing requirements. Exact dimensions remain open. |
| `disabled` | boolean; default `false` | Maps to native `disabled`, including exclusion from focus order and form submission. Do not attach activation behavior to disabled controls. |
| `onClick` / native events | Platform-native event handler; optional | Forward native events and respect `defaultPrevented`. A `type="submit"` action can work through the form without a click handler. |
| `ref` | Reference to the actual `HTMLButtonElement`; optional | Forward the ref in framework integrations. |
| `aria-label`, `aria-labelledby`, `aria-describedby` | Native accessible-name and description attributes; optional | Required where applicable; never replace useful visible wording with a conflicting accessible name. |
| `name`, `value`, `form` and form override attributes | Native HTML attributes; optional | Preserve native form association and submitter behavior; use only with valid button types. |

Native `disabled` and its behavior remain available even if a containing `fieldset` disables the button. Preserve the native `click`, keyboard activation, form and ref behavior; do not add `role="button"` or another Tab stop to a native button. Preserve normal native attributes rather than redefining their semantics. Implementations should constrain their types to valid combinations where feasible, and validate both React typings and rendered behavior.

### Pending operations

A built-in `loading` prop and its exact focus policy are **not yet specified or implemented**. For a future async flow, the owning application must decide whether to retain focus, communicate progress and completion in context, prevent duplicate actions through all relevant paths, and permit retry or recovery. A visual spinner alone is insufficient. Native `disabled` blocks native activation but can remove focus; `aria-disabled` alone does not block mouse, keyboard, form submission, or scripted activation and needs complete behavior guards and visual styling. Form-level and server-side handling are still needed where submissions can occur independently of the button. Test the chosen policy with assistive technology before standardizing it.

## States and interaction

| State | Expected behavior | Visual and content requirements |
| --- | --- | --- |
| Enabled | Native pointer, touch, keyboard and assistive-technology activation. `Enter` and `Space` activate a focused button. | A readable action name and identifiable interactive boundary. |
| Hover | Available on devices that support hover; no activation until the user acts. | Supplemental feedback; the action remains understandable without hover. |
| Focus-visible | Focus follows native navigation and is not removed by styling. | A visible indicator distinguishable against adjacent colors; test clipping and forced colors. |
| Active | Native pressed interaction ends on release or cancellation. | Feedback may be brief; do not confuse it with a persistent toggle state. |
| Disabled | Native disabled control cannot be activated or focused through normal sequential keyboard navigation. | Explain unavailability nearby when needed; do not rely on an inaccessible tooltip or color alone. |
| Pending, success, failure | Owned by the application flow until a separate loading contract is approved. | Communicate meaningful progress and outcome; keep a clear recovery route after failure. |

Do not invent keyboard handling for a native button or fire the action twice by combining custom key handlers with native activation. Focus generally stays on the button after an in-place action; a dialog, navigation, removal, or other context change must apply the destination pattern's focus rules. If the triggering control disappears, the owning flow must place focus at a meaningful remaining destination. See the [WAI-ARIA Button Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/button/).

## Theme and responsive layout

Use theme-provided component or semantic roles rather than hardcoding product colors. The following are **required roles to resolve during implementation**, not currently exported token names or approved values:

| Role | Required decision |
| --- | --- |
| Foreground, background, and boundary | Per variant and state; define fallback values and contrast against actual adjacent surfaces. |
| Focus indicator | Visible outline and offset, including forced-colors treatment; the existing theme focus outline is a starting point, not proof of contrast. |
| Spacing, radius, typography, and icon gap | Map to existing foundation tokens where suitable; define size and text-scaling behavior without fixed-height clipping. |
| Hover, active, and disabled treatment | Define distinct visible feedback without making state depend only on color or motion. |
| Motion | Respect reduced-motion preferences; motion is optional and never conveys essential state alone. |

The current foundation exposes `--ad-color-primary`, `--ad-color-surface`, `--ad-color-text`, `--ad-space-*`, `--ad-radius-*`, and `--ad-outline-focus`; it does not yet expose a complete Button foreground/background/state token set. An implementation must specify and test each actual fallback and state pairing instead of assuming those variables alone are sufficient. See [tokens](../foundation/tokens.md), [default theme](../foundation/default-theme.md), and [interaction states](../foundation/interaction-states.md).

Allow the label to grow or wrap without clipping; use logical spacing for RTL and avoid reordering focusable controls with CSS. At narrow widths, allow action groups to wrap or stack in meaningful source order. Target sizes should be comfortable for touch and satisfy [WCAG 2.2 target-size requirements](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum), including their exceptions; a 24 × 24 CSS-pixel minimum is not automatically satisfied by a 24px bounding box with rounded or clipped corners. An initial project target of 44 × 44 CSS pixels is recommended where practical; native platform guidance may differ.

For enabled controls, evaluate normal-size text against its actual background at 4.5:1 and meaningful control/state cues against adjacent colors at 3:1 where applicable. These are contextual checks, not guarantees from a token name. See W3C guidance on [text contrast](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) and [non-text contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html).

## Native HTML starting points

These are native HTML examples, not an implemented Agentic Design component. A submit button works without JavaScript when the form's server endpoint exists. A `type="button"` is keyboard-operable natively, but an application action requires working behavior; do not present an actionless button as a complete feature.

```html
<form action="/profile" method="post">
  <label for="display-name">Display name</label>
  <input id="display-name" name="displayName" required>
  <button type="submit">Save changes</button>
</form>
```

```html
<!-- Add behavior for the action in the application. -->
<button type="button" aria-label="Search">
  <span aria-hidden="true">⌕</span>
</button>
```

Use a meaningful icon appropriate to the product; a text label is preferable when the symbol could be unclear. The icon-only example illustrates naming and does not provide a complete search interaction. Native HTML's form behavior and default button type are documented by [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/button).

## Implementation acceptance checklist

Before publishing a Button implementation or generated copyable artifact:

- [ ] Document target, versions, dependency and stylesheet setup, exported API, token fallbacks, and what is not supported. Compile strict TypeScript consumers, including native attributes, a button ref, and expected invalid props.
- [ ] Verify `type="button"` does not submit a form; `type="submit"`, form association, submitter name/value and overrides work as documented. Verify native `disabled` including disabled fieldsets, and distinguish it from `aria-disabled`.
- [ ] Verify accessible name, visible label, decorative/icon-only cases, keyboard and touch activation, focus visibility and context-appropriate focus after actions. Do not add a duplicate keyboard handler.
- [ ] Check states, actual text and non-text contrast, target geometry, long localized labels, zoom/text resizing, RTL, forced colors, and reduced motion in supported environments.
- [ ] Verify native form behavior without JavaScript, and document which actions require client code or a server. If asynchronous behavior is introduced, test duplicate prevention, status, focus, errors and recovery across all submission paths.
- [ ] Record tested artifact identity, browsers, operating systems and assistive technologies, actual results, known gaps, owner and retest triggers in the [accessibility maintenance evidence template](../accessibility/maintenance.md#evidence-and-defect-templates). Do not infer WCAG conformance from automated checks or from the component alone.

## Research and open decisions

[W3C Button Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/button/) informs action semantics, labeling, keyboard behavior and focus. [MDN's button reference](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/button) informs native form behavior. [shadcn/ui](https://ui.shadcn.com/docs/components/button), [Material UI](https://mui.com/material-ui/react-button/), and [Ant Design](https://ant.design/components/button/) provide examples of visual variants, sizes, icons and pending-state APIs; their implementation choices are not assumed to be Agentic Design behavior.

Decisions still needed before implementation: approved visual and destructive-action variants; exact sizes and tokens; icon-only API; async/loading state and focus policy; target browser and React-version support; Vue/native mappings; ownership, versioning and evidence. This document defines no generated React, Vue, iOS or Android code.
