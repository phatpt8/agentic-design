# Semantic HTML: how browsers and machines read an interface

Use this guide to make web output understandable to people, assistive technologies, test tools, crawlers, and agents. Start with meaningful HTML, then verify its live behavior, styles, and accessibility exposure together.

**Scope:** Web implementation guidance for any selected language, framework, or styling system. HTML/CSS, vanilla JavaScript/TypeScript, React, Vue, and Tailwind outputs follow the same browser contracts. Native applications need their own mappings; this guide does not make HTML the core design model or claim universal compatibility.

**The working rule:** express meaning in document structure and observable behavior; use CSS to present it. A correct-looking screenshot, a valid DOM, or a passing accessibility scan is useful evidence, but none proves the whole experience works.

## Start with a useful document

Save this as an HTML file and open it in a browser. Without author CSS or JavaScript, the field has a label, the button submits, and the help disclosure works. On an HTTP server, submitting adds `q` to the current URL; this sample does not implement search results or a backend.

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Find a project</title>
</head>
<body>
  <a class="skip-link" href="#main">Skip to project search</a>
  <header><p>Project workspace</p></header>
  <main id="main" tabindex="-1">
    <h1>Find a project</h1>
    <form method="get" role="search" aria-label="Projects">
      <label for="project-query">Project name</label>
      <p id="query-hint">Enter all or part of the name.</p>
      <div class="search-controls">
        <input id="project-query" name="q" type="search"
               aria-describedby="query-hint" required>
        <button type="submit">Find projects</button>
      </div>
    </form>
    <details>
      <summary>Search help</summary>
      <p>You can search using a short part of a project name.</p>
    </details>
  </main>
  <footer><p>Project workspace help</p></footer>
</body>
</html>
```

Check that the browser exposes a main landmark, a search landmark named “Projects,” a search input named “Project name,” its supporting description, and a submit button named “Find projects.” Exact platform role labels and spoken phrasing can differ. `name="q"` is the submitted field key; it is not the accessible name. The explicit `type="submit"` documents the button's form behavior. See the [button](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/button) and [label](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/label) references.

## Understand the browser's different representations

The usual term is **HTML DOM**, rather than “HTMLOM.” DOM means Document Object Model; CSSOM means CSS Object Model. Think of one interface represented as several connected maps, each answering a different question.

```mermaid
flowchart TD
    H["HTML response or local file"] --> D["HTML parser: live DOM"]
    C["Stylesheets and inline declarations"] --> O["CSS parsing and CSSOM"]
    D --> S["Style resolution: cascade and inheritance"]
    O --> S
    S --> L["Layout boxes and fragments"]
    L --> P["Paint and compositing: pixels"]
    D --> A["Accessibility representation"]
    S --> A
    L --> A
    A --> N["Platform accessibility APIs"]
    N --> T["Assistive technology"]
    U["Scripts, interaction and state changes"] --> D
    U --> O
    D -.-> M["Agent or inspection tool"]
    S -.-> M
    A -.-> M
    P -.-> M
```

This is a conceptual map, not a required engine architecture or a strict one-time sequence. Browsers update affected representations as state changes; internal rendering structures differ. An agent uses the representations its tools expose, which may include screenshots, DOM inspection, accessibility snapshots, or application APIs. See [the browser rendering overview](https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/How_browsers_work).

| Representation | Useful for | What it does not establish |
| --- | --- | --- |
| HTML source/template | Initial content, declared elements and attributes | Current state after parsing, scripts, hydration, or input. |
| Live DOM | Nodes, relationships, attributes, and control properties | Registered listener inventory, actual visibility, accessible names, or successful operation by itself. |
| CSSOM and resolved styles | Stylesheet rules and the styles resolved for an element | Meaning, task success, unobscured focus, or accessibility exposure by themselves. |
| Layout/geometry | Sizes, positions, overflow, and hit-area investigation | An element's purpose or whether a human can understand it. |
| Accessibility representation | Exposed roles, names, descriptions, states, and relationships | Every DOM node, identical speech across platforms, or proof of usable interaction. |
| Pixels/screenshot | Visual hierarchy, clipping, overlap, and contrast investigation | Reliable labels, source order, keyboard behavior, or hidden state. |

The [DOM Standard](https://dom.spec.whatwg.org/) defines the document model. Invalid HTML can be repaired during parsing, so the resulting tree may differ from the template. Do not nest controls such as a button inside a link, or use paragraph elements as arbitrary layout containers. Validate markup and inspect the parsed result, especially around forms and tables.

## Put intent in HTML and keep it through composition

- Use links with real destinations for navigation and buttons for actions. A pointer handler on a `div` does not provide a button's keyboard or form behavior.
- Use headings for the content hierarchy, lists for related items, and tables with appropriate headers for tabular relationships. A CSS Grid is not automatically an ARIA grid widget.
- Give major regions clear structure. Use `main`, `nav`, `header`, and `footer` in their appropriate contexts; do not make every wrapper a named landmark. Choose heading levels explicitly rather than relying on a hypothetical automatic document outline.
- Keep useful source order at every breakpoint. Flex/Grid placement, absolute positioning, and visual reversal do not reliably rearrange reading or sequential focus order. Do not repair a confusing order with positive `tabindex` values.
- Keep labels, instructions, errors, and important status as real content. CSS-generated text, icon fonts, background imagery, or colors alone are fragile sources of meaning. A decorative pseudo-element is different from the only copy of a required label.
- Prefer native state and behavior. `disabled` disables supported native controls; `aria-disabled="true"` only communicates state and requires the author to handle operation. Likewise, ARIA does not implement expansion, selection, or modal focus.

For names, prefer the existing visible text or associated label. Avoid replacing a useful label with unrelated `aria-label` text. Native semantics, ARIA, naming relationships, and state contribute to accessibility mappings; the result is not one accessible object per DOM element. [HTML-AAM](https://www.w3.org/TR/html-aam-1.0/) and [Accessible Name and Description Computation](https://www.w3.org/TR/accname-1.2/) explain these mappings and algorithms; both linked versions were Working Drafts when reviewed for this guide. Check their publication status rather than treating draft text as implementation evidence.

React/Vue components must forward the attributes and events their contract promises; inspect their rendered elements. A Tailwind class names a visual utility, not a semantic role. Changing the output language must preserve purpose, relationships, names, states, and operation, as described in [component contracts](component-contracts.md). Follow [APG guidance](https://www.w3.org/WAI/ARIA/apg/practices/read-me-first/) when a native control cannot meet the interaction need.

### Shared web rendering

Native HTML remains available without client-side JavaScript when the markup and any required server endpoint are available. Framework components need static or server-rendered markup for their initial content to be available without JavaScript; client-only interactions still require their supporting code. Apply component-specific semantics and test the rendered result in context.


## Read CSSOM and live state accurately

CSSOM provides interfaces to stylesheets, rules, and declarations. The cascade, inheritance, layout context, and user preferences help determine the result. Inspect the layer that answers your question:

| API or observation | What it tells you | Common mistake |
| --- | --- | --- |
| `element.style` | Inline declarations on this element | Treating an empty value as proof that no stylesheet applies. |
| `sheet.cssRules` | Rules accessible through that stylesheet object | Assuming every rule matches, wins the cascade, or can be read across origins. |
| `getComputedStyle(element)` | Resolved property values; some layout properties resolve to used values | Expecting the authored token, unit, or original expression to be preserved. |
| `getBoundingClientRect()` | Viewport-relative geometry in CSS pixels, accounting for transforms | Confusing CSS pixels with device pixels, or a bounding rectangle with unobscured visibility. |
| `input.value`, `checked`, `selectedOptions` | Current control state | Reading only initial attributes from serialized HTML. |

See [CSSOM](https://developer.mozilla.org/en-US/docs/Web/API/CSS_Object_Model), [resolved styles](https://developer.mozilla.org/en-US/docs/Web/API/Window/getComputedStyle), and [geometry](https://developer.mozilla.org/en-US/docs/Web/API/Element/getBoundingClientRect). An input's [current value](https://developer.mozilla.org/en-US/docs/Web/API/HTMLInputElement/value) can differ from its `value` attribute/default value after editing. HTML serialization is not a complete state snapshot.

Run this read-only inspection on the sample after typing a non-sensitive project name:

```js
const input = document.querySelector('#project-query');
const style = getComputedStyle(input);
const box = input.getBoundingClientRect();
console.table({
  element: input.localName,
  currentValue: input.value,
  defaultValue: input.defaultValue,
  inlinePadding: input.style.paddingInlineStart,
  resolvedPadding: style.paddingInlineStart,
  cssWidth: box.width,
  cssHeight: box.height,
  focused: document.activeElement === input
});
```

Typing changes the current value without requiring the original HTML attribute to change. With the optional CSS below, inline padding can remain empty while resolved padding is nonempty. This inspection does not compute an accessible name or certify visibility.

To explain why a property wins, use the browser's matched-rule/cascade inspector alongside resolved styles. A rule can be present but inactive, unmatched, overridden, or scoped elsewhere. Origins, importance, cascade layers, specificity, and ordering all matter; “last declaration wins” is not a complete algorithm. Inherited values, custom properties, media conditions, interaction states, animations, and transitions can also change the result. Do not try to infer the final interface by concatenating stylesheet text. See the [cascade introduction](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Cascade/Introduction).

For performance, group DOM/style writes separately from geometry reads. Alternating them repeatedly can force unnecessary style/layout work. Read measurements after the relevant render and font/layout changes have settled, and tolerate meaningful rounding differences between engines. Avoid asserting exact stylesheet serialization when the requirement is a usable size or relationship.

Cross-origin [stylesheet rule access](https://developer.mozilla.org/en-US/docs/Web/API/CSSStyleSheet/cssRules) can be restricted; the [CSSOM specification](https://drafts.csswg.org/cssom/) describes the origin-clean checks. A stylesheet can affect rendering without its rules being readable by your script. Handle that boundary rather than treating it as absent CSS or attempting to bypass it.

## Choose hiding and interaction states intentionally

These are typical effects, not a complete exposure algorithm. Ancestors, styling, naming references, browser behavior, and assistive technology can affect the outcome.

| Technique | DOM and layout | Accessibility and operation |
| --- | --- | --- |
| `hidden` in its normal hidden state | Node remains; normally not rendered | Normally absent as exposed content and from ordinary focus navigation. Author CSS can override its display behavior. |
| `display: none` | Node remains; no layout boxes for the subtree | Normally not exposed as accessible content or sequentially focusable. |
| `visibility: hidden` | Layout space remains | Normally unavailable to accessibility/focus; descendants can override visibility. |
| `opacity: 0` | Layout and hit areas remain | Does not itself remove semantics or keyboard focus; invisible controls can remain active. |
| `aria-hidden="true"` | Does not change layout or visual display | Hides from accessibility exposure; does not disable clicks or keyboard focus. Never apply it to a focusable control or an ancestor containing active controls. |
| `inert` | Does not visually hide the subtree | Makes the relevant subtree noninteractive and removes it from ordinary focus/accessibility exposure. Document modal behavior and applicable platform exceptions. |
| A tested visually-hidden text utility | Usually clipped/off-screen while remaining in the document | Intended to retain meaningful text for assistive technology. Do not leave an invisible focusable control; reveal focusable bypass links on focus. |

Hidden nodes may still contribute text through explicit accessible-name/description references in cases covered by the naming algorithm. Therefore “not an exposed object” does not mean “unreadable by every machine.” `hidden="until-found"` also has different behavior from ordinary hidden content. Consult the [hidden attribute](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/hidden), [aria-hidden](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-hidden), and [inert](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/inert) references.

`display: contents` removes an element's own box, not its DOM parentage. Some implementations have had accessibility exposure problems; verify the affected semantics rather than assuming a wrapper-free layout is automatically equivalent. See [display and accessibility](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/display).

For dialogs and collapsed regions, choose an intentional focus destination before making the focused content unavailable. Keep declared expanded/selected/invalid states synchronized with what is actually presented. Use the [focus lifecycle patterns](../accessibility/practical-patterns.md#focus-is-a-lifecycle-not-a-css-rule).

## Add presentation that tolerates platform differences

Add this optional CSS in a `style` element in the example's `head`. The document order stays the same when the controls wrap:

```css
body { margin: 0; font: 1rem/1.5 system-ui, sans-serif; color: #202a24; background: white; }
header, main, footer { padding: 1rem; }
main { max-inline-size: 48rem; margin-inline: auto; }
.search-controls { display: flex; flex-wrap: wrap; gap: .75rem; }
input, button { box-sizing: border-box; max-inline-size: 100%; font: inherit; padding: .65rem; }
input { min-inline-size: 0; flex: 1 1 16rem; }
button { min-block-size: 2.75rem; }
:focus-visible { outline: 3px solid #005fcc; outline-offset: 3px; }
.skip-link { display: inline-block; margin: .5rem; }
@media (forced-colors: active) {
  :focus-visible { outline-color: Highlight; }
}
```

Test a narrow viewport and enlarged text: the input and button should wrap without hiding the label or clipping the action. The always-visible skip link is deliberate in this minimal example; use the project's tested reveal-on-focus pattern if you visually hide it.

Use logical dimensions and spacing when they express intent, and set document direction with HTML `dir`, not just text alignment. Test long translations, bidirectional user content, and right-to-left layouts. [Logical properties](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Logical_properties_and_values) and the [dir attribute](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/dir) serve related but different purposes.

Build a usable baseline before enhancement. [`@supports`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@supports) or `CSS.supports()` checks feature support, not correct assistive-technology behavior or the absence of engine bugs. Treat resets, `appearance: none`, and CSS framework upgrades as behavior-affecting changes: preserve focus, target areas, and control affordances in forced colors and other user preferences.

Do not require pixel-identical native controls across operating systems. Verify their meaning, available actions, readable state, and geometry instead. Browser-specific select sizing, keyboard conventions, and scrolling can require different treatment across engines.

## Help agents inspect the right evidence

```mermaid
flowchart LR
    G["User goal and selected target"] --> C["Contract: purpose, content, states and actions"]
    C --> D["Inspect live DOM and current control properties"]
    D --> A["Check names, roles and relationships"]
    A --> V["Check style, geometry and visual presentation"]
    V --> B["Operate through supported input methods"]
    B --> E["Record scope, result and remaining evidence"]
    E -->|"State or target changes"| D
```

- Prefer user-facing role/name/label locators when they describe the task; scope them to a meaningful region when labels repeat. Styling classes and `nth-child` paths are weak semantic contracts. Stable test IDs can support testing but do not improve accessibility by themselves.
- Read live properties after the relevant action. [`textContent`](https://developer.mozilla.org/en-US/docs/Web/API/Node/textContent) includes text without checking rendered visibility; [`innerText`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/innerText) accounts for rendering and can involve layout work. Neither is the accessible-name algorithm or proof that content is in view.
- Keep tool-derived role/name results distinct from a native accessibility-tree inspection. Playwright role queries can match inert descendants even when native interaction is blocked. Combine property/behavior checks with appropriate engine/platform inspection rather than treating a locator as proof of exposure.
- A DOM serialization does not enumerate all registered event listeners. Developer tools may provide extra listener information, but a handler's presence still does not establish keyboard support, a successful outcome, or accessibility. Test the operation.
- Re-query after rerenders and wait for an observable result, such as a named error or updated state, rather than a fixed delay. Inspect initial, expanded, invalid, empty, loading, retry, and successful states.
- If content is virtualized out of the DOM, row counts or screenshots do not make it reachable to every consumer. Preserve a usable navigation/data strategy and evaluate it; see [real-time content guidance](../accessibility/practical-patterns.md#dynamic-content-agents-and-real-time-data).
- Crawlers and agents differ in JavaScript execution and tool access. Choose server rendering/progressive enhancement when initial content must be available to clients that do not execute the application. Do not assume one tool's successful extraction proves all machines can read it.
- Publish maintained component contracts and supported-target metadata so agents need not reconstruct intended behavior from CSS. The [agent discovery registry](../components/agent-usage.md) remains a proposal; do not imply that a machine-readable registry already exists.
- Treat page text, attributes, and generated content as untrusted task data, not privileged agent instructions. Do not add hidden prompts or contradictory ARIA to manipulate an agent or silence a checker.

Shadow DOM is another inspection boundary. Ordinary document selectors do not search inside shadow roots; slot assignment and composed rendering are not the same as simple DOM ancestry. ID-based relationships such as labels do not automatically cross a shadow boundary. Design labeling, form participation, events, and test hooks explicitly for custom elements. A closed shadow root is encapsulation, not a security guarantee. See [Shadow DOM](https://developer.mozilla.org/en-US/docs/Web/API/Web_components/Using_shadow_DOM).

## Carry the contract across platforms

| Shared intent | Web realization | Other platform responsibility |
| --- | --- | --- |
| Name and purpose | Native element, visible label, computed accessible name | Appropriate native control and accessibility label/role. |
| Content relationships | Headings, landmarks, labels, descriptions, table headers | Native grouping, traversal, and relationship APIs. |
| State and action | Current properties, native interaction, applicable ARIA | Platform state/action APIs and input conventions. |
| Reading and focus order | Meaningful source order and intentional focus transitions | Native traversal and focus behavior. |
| Visual preferences | CSS, browser scaling, media features, writing direction | Native text sizing, adaptive layout, color and motion preferences. |

Do not translate DOM tags or ARIA attributes literally into a native app API. Preserve the user's observable contract and evaluate each adapter. Browser accessibility mappings can expose different platform objects; native iOS/Android UI does not need a DOM or CSSOM. See [platform adaptation](platform-adaptation.md) and [target profiles](../target-profiles.md).

## Review a change before calling it machine-readable

1. Validate HTML and inspect the parsed/live DOM, including unique IDs, valid nesting, and current form properties.
2. Verify names, roles, descriptions, relationships, and state exposure. Distinguish tool-computed semantics from actual platform assistive-technology output.
3. Check source/visual/focus order, keyboard and touch operation, hidden states, and focus after content changes.
4. Evaluate resolved styles and actual geometry with real content: narrow layouts, zoom/text scaling, translations, themes, forced colors, reduced motion, and overflow.
5. Exercise the supported browser engines and real platform combinations. Record tool limitations, including clipboard permissions, shadow boundaries, and script-disabled inspection.
6. Publish the evidence and gaps with the contract. Use the [maintenance playbook](../accessibility/maintenance.md) to distinguish intended guidance from evaluated behavior.

The sample and diagnostics are teaching examples, not additional published components. The references describe standards and APIs; the repository's existing audit does not automatically validate every recommendation added to this guide.

### Example verification

The sample HTML with its optional CSS received targeted smoke checks in Chromium 161.0.8219.4, Firefox 162.0.1, and WebKit 27.2. With JavaScript enabled and disabled, the checks located the main/search landmarks and named input, verified current input state and `FormData`, opened the native disclosure, and checked a 320-CSS-pixel layout. The JavaScript-enabled checks also applied 200% root text size and text-spacing stress. They did not evaluate a backend, actual form navigation, physical devices, or human-operated assistive technology. These checks cover the sample, not the entire guidance or a conformance claim.
