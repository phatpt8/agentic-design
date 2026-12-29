# Component principles and requirements

**Status:** Draft. These requirements guide future components and do not assert that implementations already exist.

## Why anatomy matters

A component is easier to use when its parts have clear jobs. We start with familiar platform elements, so people can interact in expected ways and assistive technology can understand the structure. Clear names and relationships also help engineers and AI agents understand how to compose and adapt it.

Each component's Anatomy section explains its structure and the reason behind it. These choices support accessible, human-centered experiences; they do not establish conformance without evaluating the finished interface.

## Small and composable

- Give each atom one clear responsibility and a clear boundary. Build larger workflows by composing atoms and documented patterns.
- Keep runtime, dependencies, and public API as small as practical. Specify any required dependency and its purpose; do not sacrifice accessibility or platform behavior to reduce code size.
- Prefer composition and native platform features over bespoke wrappers or behavior. Define extension points only when they address a real need.

## Naming

Choose generic, clear names for responsibilities and user-facing concepts. Keep product wording, visual variations, and accessible labels separate from component identity. See the [component naming convention](naming.md).

## Native semantics and behavior

Use the [semantic HTML and browser-tree guide](../foundation/semantic-html.md) for web implementation and inspection. Component source, rendered DOM, computed styles, and accessibility exposure are separate evidence; evaluate their agreement in supported states and environments.

- Start with the semantic HTML element or native platform control that best matches the user's action and content. Preserve its built-in semantics, keyboard behavior, form behavior, and accessibility where applicable.
- Prefer native attributes, events, and browser behavior. Add ARIA only when needed and implement the associated behavior; ARIA does not supply interaction by itself.
- Preserve progressive enhancement: content and essential native behavior should work without JavaScript when the component can support it. Document when JavaScript is essential, the fallback, and any limits.
- Support the documented browsers and native targets for the component. Do not equate web compatibility with iOS or Android native implementation.

## Accessibility

- Design for the project's [WCAG 2.2 AA web target](../accessibility/README.md) and relevant native accessibility conventions. Document names, roles, states, labels, keyboard behavior, focus, contrast, user preferences, and consumer responsibilities.
- Support appropriate keyboard, pointer, touch, and assistive-technology interaction. Do not communicate meaning by color or motion alone.
- Verify the implemented component and representative complete flows, including relevant state combinations. Automated tests alone cannot establish accessibility or conformance.
- Record evaluated versions, environments, known issues, and limitations. A component's checks do not certify every composition, page, or product that uses it.

## Theme and visual implementation

- Use semantic or component-level theme tokens for visual decisions. Document each token role, fallback, supported state, and mode. Use the [default theme](../foundation/default-theme.md) as the initial source where applicable.
- For default web output, use CSS and standard browser features, with Tailwind available when selected by the target profile. Document its token mapping and build requirements. Other targets use their own styling APIs. Avoid implementation hacks, unnecessary specificity, and styling that disables native accessibility behavior.
- Preserve visible focus, target size, text scaling, forced colors, and reduced-motion behavior. Verify contrast in actual contexts; token names alone do not guarantee it.
- Keep visual customization separate from functional requirements so a theme change does not remove essential semantics or interaction.

## Quality and evolution

Each published component requires a contract, accessible usage guidance, target support, an explicit API contract with validation appropriate to its language, behavior and visual-state coverage, and a documented path for changes. Avoid publishing unsupported variants or examples that imply unfinished features exist. Track breaking changes and migrations when public behavior or interfaces evolve.
