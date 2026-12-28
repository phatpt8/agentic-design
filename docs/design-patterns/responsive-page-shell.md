# Responsive page shell

**Status:** Draft web pattern with a standalone HTML/CSS example. It is guidance for composing a page, not an implemented Page Shell component or a guarantee of application accessibility. Owner, version, native-platform adapters, and a formal support matrix remain open.

Use this pattern to organize a page with a header, optional hero, primary content, optional supporting sidebar, and footer. It fits public pages and enterprise workspaces when those regions support the user's task. Remove regions that are not needed. A page may need a different shell for immersive tasks, full-screen tools, or navigation that changes the primary content.

## Start with requirements

Ask the user about the page's purpose, audience and required content; navigation destinations and logo behavior; whether the hero and sidebar are needed and what they contain; target platforms, existing project conventions and theme; and any actions, states, overlays, or no-JavaScript requirements that affect the outcome. Reuse details already supplied and ask only focused questions that elicit or confirm requirements. Do not invent business content, destinations, behavior, or a component API. See the [agent workflow](../agents/README.md).

## Structure and landmarks

A typical source order is:

```text
Skip link → header (home link, primary navigation) → main
  → optional hero → primary content → optional complementary sidebar
→ footer
```

- Place a visible-on-focus **skip link** before repeated navigation and target the page's single `<main>`. Give the target a stable ID and ensure focus can reach it in the supported browsers. Keep the link visible when focused and unobscured by sticky content.
- Use a page-level `<header>` for branding and navigation. The logo is a real link with an understandable accessible name; a placeholder needs a real agreed destination before publication. Use a labeled `<nav>` containing ordinary links. If there are multiple navigation landmarks, distinguish their purposes. Identify the current page with `aria-current="page"` when applicable. Do not add menu roles or menu keyboard interactions to ordinary navigation links.
- Place the **hero**, when it is introductory content for this page, inside `<main>` before primary content. Give the page one appropriate `<h1>`, normally in the hero, and use heading levels that describe the actual content hierarchy. A decorative image needs empty alternative text; informative imagery needs a useful alternative. Do not depend on image backgrounds for text contrast.
- Use one `<main>` for the page's primary content. Organize substantial topics with native `<section>` and headings when warranted. A page section is not automatically a disclosure: use `<details>` only when content is meant to open and close.
- Use `<aside>` for content complementary to nearby main content. If the sidebar is navigation, put a labeled `<nav>` inside it. If content is central to the task, put it in the primary flow instead of labeling it complementary. Only add an accessible name to a landmark when it helps distinguish its purpose.
- Use a page-level `<footer>` for relevant site or page information and links. Place it after the main content in source and reading order.

The hero and sidebar are optional. Keep the document's natural reading and Tab order meaningful at every size; do not use CSS visual reordering to create a different sequence. Do not add landmarks merely for styling.

## Responsive layout

Start with a single column. At a width where the actual content fits, arrange primary content and sidebar side by side, allowing the main area to grow while keeping the sidebar readable. Return to one column when space is insufficient. Preserve both regions and their meaning; do not silently turn a sidebar into a modal or hide its content on small screens. Wrap navigation and actions or choose a separately specified accessible disclosure when necessary.

Use logical properties for RTL and writing modes. Let headings, controls, translated text, and content grow; avoid fixed heights and viewport-locked scrolling. Apply `min-width: 0` or its logical equivalent to flexible children and define an explicit overflow treatment for unusually long unbroken content. Constrain any necessary two-dimensional scrolling to its own region. Support browser zoom, text resizing, reflow, touch, keyboard, and safe areas when applicable. Sticky headers must not obscure focus or fragment targets.

The default viewport references are `xs=0`, `sm=600`, `md=900`, `lg=1200`, and `xl=1536` CSS px; they are content thresholds, not device labels. Start with a content-appropriate breakpoint and test it. If a user supplies custom breakpoints, generate matching media queries from the selected theme: CSS custom properties alone cannot define media-query thresholds. See [responsive layout and density](../foundation/responsive-layout-and-density.md) and [layout shared rules](../components/layout/README.md).

## Foundation tokens and components

Use the selected theme values and report the defaults used. The existing web token outputs include `--ad-space-16`, `--ad-space-24`, `--ad-space-32`, `--ad-color-surface`, `--ad-color-text`, and `--ad-outline-focus`; apply them to the relevant spacing, surface, text, and focus decisions. The default focus outline is `2px solid #005fcc`, but actual focus and text contrast must be checked in context. The density guidance starts with 16px page gutters, 24px at `md`, and a 24px comfortable section gap. Account for user-supplied values, safe areas, forced colors, and reduced motion.

Existing [Box, Container, Grid, and Stack](../components/layout.md) can supply supported boundaries, spacing, and alignment. The current Grid supports equal-width columns, not a main/sidebar ratio; do not invent a Grid prop for an unequal split. Use a small native CSS recipe such as the example below, or the consuming project's supported layout facilities. The current Container does not automatically add safe-area insets. Header, hero, sidebar, footer, portal, and page-shell components are not provided merely because the pattern names those regions.

## Example: native HTML and CSS

This standalone web example uses a sample content threshold of 900px and the default token fallbacks. Replace the sample content and destinations with the user's requirements. It uses no JavaScript and does not create a modal or notification.

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Workspace</title>
  <link rel="stylesheet" href="page-shell.css">
</head>
<body id="top">
  <a class="skip-link" href="#main">Skip to main content</a>
  <header class="page-header">
    <div class="page-boundary header-content">
      <a href="#top">Workspace home</a>
      <nav aria-label="Primary navigation">
        <a href="#work">Work</a>
        <a href="#help">Help</a>
      </nav>
    </div>
  </header>
  <main id="main" class="page-boundary" tabindex="-1">
    <section class="hero" aria-labelledby="page-title">
      <h1 id="page-title">Workspace</h1>
      <p>Find your work and supporting information.</p>
    </section>
    <div class="content-layout">
      <section id="work" aria-labelledby="work-title">
        <h2 id="work-title">Your work</h2>
        <p>Primary page content goes here.</p>
      </section>
      <aside aria-labelledby="support-title">
        <h2 id="support-title">Supporting information</h2>
        <p>Related information goes here.</p>
      </aside>
    </div>
  </main>
  <footer id="help" class="page-boundary page-footer">
    <p>Help and other footer information go here.</p>
    <a href="#top">Back to top</a>
  </footer>
</body>
</html>
```

```css
/* page-shell.css */
* { box-sizing: border-box; }
html { scroll-padding-block-start: 1rem; }
body {
  margin: 0;
  color: var(--ad-color-text, #202a24);
  background: var(--ad-color-surface, #fff);
  font-family: system-ui, sans-serif;
  line-height: 1.5;
  overflow-wrap: anywhere;
}
a { color: inherit; }
:focus-visible { outline: var(--ad-outline-focus, 2px solid #005fcc); outline-offset: 3px; }
.skip-link { position: absolute; inset-block-start: 0; inset-inline-start: 0; transform: translateY(-200%); padding: 1rem; background: var(--ad-color-surface, #fff); }
.skip-link:focus { transform: none; z-index: 1; }
.page-boundary { width: min(100%, 75rem); margin-inline: auto; padding-inline: var(--ad-space-16, 16px); }
.header-content { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: var(--ad-space-16, 16px); padding-block: var(--ad-space-16, 16px); }
.header-content nav { display: flex; flex-wrap: wrap; gap: var(--ad-space-16, 16px); }
.hero { padding-block: var(--ad-space-32, 32px); }
.content-layout { display: grid; gap: var(--ad-space-24, 24px); }
.content-layout > * { min-inline-size: 0; }
.page-footer { padding-block: var(--ad-space-32, 32px); }
@media (min-width: 56.25rem) {
  .page-boundary { padding-inline: var(--ad-space-24, 24px); }
  .content-layout { grid-template-columns: minmax(0, 1fr) minmax(14rem, 20rem); }
}
@media (forced-colors: active) { :focus-visible { outline: 2px solid Highlight; } }
```

At narrow widths, the header links wrap and the sidebar follows the primary content. At the example threshold, the sidebar appears beside it. The threshold is illustrative; change it when the content or chosen theme requires it. This example does not include safe-area insets or sticky positioning. The user can navigate, follow the skip link, and return to the top without JavaScript; fragment navigation and focus behavior must be checked in supported browsers.

## Optional overlays and enhanced behavior

A page shell may reserve a host for an overlay or notification, but an empty container does not implement a modal, focus containment, announcements, or layering. Add these only when the user requests them and a suitable contract is available. The [accessibility patterns](../accessibility/practical-patterns.md#focus-is-a-lifecycle-not-a-css-rule) describe focus entry, Escape, dismissal, and return. A native `<dialog>` still needs an appropriate no-JavaScript alternative when opening it depends on scripts. Layer tokens are affected by stacking contexts and the browser top layer; numeric z-index alone does not guarantee order.

A “Back to top” anchor is optional and needs no JavaScript. If the design adds smooth scrolling, honor reduced-motion preferences and verify fragment and keyboard focus behavior. Never make essential content or navigation depend on animation.

## Acceptance checks

- Inspect the rendered page for one main landmark, appropriate page-level header/footer, distinguishable navigation, meaningful heading hierarchy and accessible names. Confirm the skip link reaches main content and is visible when focused.
- Verify source, reading, and keyboard focus order at narrow and wide sizes, including 320 CSS px reflow, 400% browser zoom, enlarged text, long translations, RTL, and long unbroken content. Check that sticky elements do not obscure focus.
- Test navigation and any required actions with keyboard, pointer, touch, and JavaScript disabled. Check focus indicators, actual color contrast, forced colors, and reduced motion with the selected tokens.
- Check the sidebar and optional regions against the user's actual requirements. Evaluate dialog/notification behavior separately if included; no blank portal or CSS layer demonstrates that behavior.
- Report browsers, devices, tools, results, and remaining manual assistive-technology checks. This pattern and automated scans do not establish WCAG conformance for a complete page.
