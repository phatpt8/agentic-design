# Component naming

Use generic, clear names that describe what a component does or represents. A reader should understand a name without knowing the product, team, internal project, visual treatment, or current implementation. Names are part of the public API; choose them deliberately and preserve them as capabilities grow.

## Choose a name

- Name the responsibility or user-facing concept: `Button`, `Checkbox`, `TextField`, `Select`, `Box`, or `Stack`. Use conventional native or platform terminology when it accurately describes the behavior.
- Keep a general building block separate from a business-specific composition. For example, a reusable `AddressField` is appropriate only when its documented behavior is truly address-specific; an ordinary text input for an address can remain a `TextField` with a descriptive label.
- Add a qualifier when it communicates a real distinction, such as `Radio` versus `Checkbox`, not simply a temporary color, size, team, framework, or implementation detail. Use props or composition for supported visual variations; do not make a color a generic component's identity.
- Avoid vague names such as `Thing`, generic numbered variants, unexplained abbreviations, and names that promise behavior the component does not provide. Avoid overly broad names when the scope needs to be explicit.
- Use PascalCase for React component exports and descriptive kebab-case for component documentation filenames. Use familiar platform names and casing for props (`disabled`, `name`, `defaultValue`) unless a documented target-specific reason requires otherwise.
- Keep the accessible label separate from the component name: `TextField` may be labeled “Email address”, and a `Button` may be labeled “Save changes”. Naming a component never supplies an accessible name to its rendered control.

## Review and evolution

Choose a name at the correct [responsibility level](hierarchy.md). Team ownership or a brand does not justify copying a generic component into `TeamButton`/`BrandButton` variants. A domain-specific component needs genuinely different documented behavior; a connected feature can use a domain name without moving its data layer into the generic catalog.

Before adding a public name, search the catalog for an existing responsibility, explain the distinction from similar components, and check its meaning across the selected platforms and locales. Record the name, purpose, scope, and alternatives in the [component template](template.md). Do not rename an existing export merely to make naming uniform: a public rename needs a compatibility and migration plan. Follow native platform semantics and do not claim a target implementation exists until it has been built and evaluated.
