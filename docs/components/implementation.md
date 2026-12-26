# Component API and implementation guidance

**Status:** Accepted implementation guidance with initial web implementations. Package entry points and peer ranges are declared in `package.json`: React `>=18` and Vue `>=3`. Providers and component implementations have different availability; use the [catalog](README.md) and [inventory](../architecture.md#available-and-proposed-capabilities). Declared peer ranges do not establish qualified version matrices or support commitments.

## API design

- Use the [hierarchy](hierarchy.md) to distinguish reusable primitive/composite contracts from patterns and connected product features. Keep shared core, domain extension, and product ownership explicit; the [adoption guide](adoption.md) scales review and compatibility work without changing the component's semantics.
- Establish consumer context before choosing a folder tree or runtime split. Follow the [component structure and bundling guide](../foundation/component-structure.md): inspect existing conventions, acknowledge data/state and execution ownership, ask about consequential unknowns, then read the selected technology branch. Extract files and lazy boundaries for an observable reason, and verify production behavior.
- Model the component around its native element or platform control. Preserve familiar attributes, events, form participation, ref access, and browser semantics when applicable; document deliberate exceptions.
- Use clear names and a small set of explicit props. Prefer native terminology and behavior over inventing equivalent props. Avoid duplicate sources of truth and ambiguous combinations.
- Define required inputs, defaults, variants, states, events, controlled and uncontrolled behavior where applicable, and what happens for invalid combinations. Expose accessible labeling and description using the target's normal APIs.
- Do not silently override an element's essential semantics or handlers. If composition or a custom element changes behavior, specify the responsibility of both component and consumer.
- Keep target-specific APIs idiomatic; a shared contract describes intent without requiring identical signatures across web, React, and future native implementations.

## Language and API contracts

Apply the language, framework, and styling choices in the selected [target profile](../target-profiles.md). Shared component requirements must not assume TypeScript or JSX. Use idiomatic APIs and appropriate validation for each output language; changing the platform implementation language does not redefine the component's intent.

The following type rules apply when producing JavaScript/TypeScript outputs:

- TypeScript source and generated TypeScript declarations must compile with `strict: true`, without suppressing errors or relying on implicit `any`. Public props, events, refs, and return values must be typed, including supported native attributes.
- Verify the supported TypeScript version and framework typings in each implementation's documentation. Model valid prop combinations and required accessibility inputs where practical.
- Plain HTML, CSS, and vanilla JavaScript remain valid deliverables. JavaScript cannot itself be TypeScript; where it ships as JavaScript, use typed declarations or JSDoc with type checking where appropriate, and verify interoperability with strict TypeScript consumers.

## Default and extensible deliverables

These rows describe output options, not a requirement to implement every option for each component. Defaults do not imply that all listed deliverables are available today.

| Target | Expected form | Requirements |
| --- | --- | --- |
| Browser markup | Copyable semantic HTML | Use native elements and attributes; explain labels and required context. |
| Browser styling | Copyable plain CSS | Consume documented theme tokens and fallbacks; include relevant states and user preference support. |
| Browser behavior | Vanilla JavaScript or TypeScript when needed | Document initialization, cleanup, progressive enhancement, failure behavior, and compilation for TypeScript. |
| React | React implementation in the selected JavaScript or TypeScript profile | Preserve native props, events and refs where applicable, use the same contract and theme roles, and document controlled behavior. |
| iOS / Android | Future platform-specific implementations | Map the shared contract to native layout, input, and accessibility APIs; target framework and versions remain open. |
| Vue | Vue implementation in the selected JavaScript or TypeScript profile | Foundation integration exists; component generation remains future work. Apply the same contract using idiomatic Vue APIs. |
| Tailwind | Styling integration for a selected web profile | Document token mapping, version, configuration, build-time class discovery, and dependencies. A dedicated integration is not yet implemented. |
| Other languages or technologies | User-selected adapter and output | Declare capabilities, native APIs, validation tools, dependencies, and gaps before claiming support. |

A component that needs no JavaScript should not require a script. Copyable artifacts must identify all required CSS variables, assets, dependencies, and browser support; they must not assume a framework or hidden global setup. React source can use TypeScript while exposing usable JavaScript output and declarations appropriate to its eventual build configuration.

## Verification before publication

For each target, use the selected language's build, type, lint, or runtime contract checks and native attribute/ref interoperability where relevant; keyboard and pointer/touch behavior; accessible names and state exposure; theme and preference combinations; and rendering in documented environments. Verify copyable examples in isolation with their stated dependencies. Include automated checks and informed manual review; publish evidence and limitations without claiming that a component alone makes a product conformant.
