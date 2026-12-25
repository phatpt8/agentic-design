# React Native and universal components

**Status:** Technology-specific implementation guidance. Agentic Design does not currently ship a React Native adapter. Apply this branch after the [shared structure and bundling rules](../component-structure.md), using the consuming application's actual React Native, Expo, Metro, routing, and state configuration.

## Establish the execution context

Inspect the target platforms, installed versions, resolver configuration, app/router conventions, native dependencies, web rendering mode, and existing state/data ownership. State the relevant context before creating files. Ask when a missing platform, runtime, or data requirement changes the boundary; reuse established choices for routine details.

Shared intent can preserve a task's content, outcomes, and accessibility obligations while each platform supplies suitable controls and interaction. Share pure validation and transformations when their dependencies support the selected targets; share rendered UI only when its dependencies and behavior genuinely work there too.

## Start universal, split at real platform boundaries

Use the consuming project's language and naming conventions. The following TypeScript tree is illustrative; create only the files needed:

```text
src/
  app/
    account.tsx                    # thin Expo Router route, when applicable
  features/account/
    AccountScreen.tsx              # task orchestration and state ownership
    account-contract.ts            # inputs, outcomes, state requirements
    account-model.ts               # pure validation and transformations
    account-data.ts                # existing query/cache integration
    components/
      AccountView.tsx              # universal UI when feasible
      AvatarPicker.native.tsx      # shared iOS/Android implementation
      AvatarPicker.web.tsx         # browser implementation
    account.test.ts
```

A small component can begin with one implementation and its tests. Loading/error presentations may remain local; separate files when they become substantial or reused. A dedicated `.ios` or `.android` implementation is warranted only when the corresponding platform needs different behavior or dependencies.

| File choice | Appropriate use |
| --- | --- |
| `Name.tsx` | Universal implementation or generic fallback understood by the configured toolchain. |
| `Name.native.tsx` | Shared native implementation where the resolver supports it. |
| `Name.web.tsx` | Web implementation under a web-aware resolver. |
| `Name.ios.tsx`, `Name.android.tsx` | Material differences between native platforms. |
| `Platform` checks | Small differences that remain clear within one module. |

Import the unsuffixed module, such as `./AvatarPicker`, and verify resolution in each build. Do not statically import every implementation into a shared selector and assume the unused dependencies disappear. React Native documents platform suffixes and the native/generic split; web resolution remains a build-tool responsibility. [React Native platform-specific code](https://reactnative.dev/docs/platform-specific-code)

### Keep feature modules outside route discovery

For Expo Router, platform-specific files within `src/app` require a non-platform counterpart so routes remain available across platforms. Put feature components outside the route directory and use thin route exports. Confirm the installed Router version and its conventions before applying this pattern. [Expo Router platform modules](https://docs.expo.dev/router/advanced/platform-specific-modules/)

Package exports are another boundary: a matched explicit export can bypass platform-extension probing. Test the package's actual subpaths and conditions on web, iOS, and Android rather than assuming an exported generic file will select its suffixed siblings. See [Metro package exports](https://metrobundler.dev/docs/package-exports/) and [web/package guidance](web-and-packages.md).

## Own data and interaction state deliberately

Keep reusable views usable with supplied data and callbacks. A connected screen or feature boundary can own query/cache subscriptions and mutations using the app's established tools. Avoid introducing a store or networking dependency into a primitive merely to fetch its content.

Define the states required by the task: initial loading, empty, loaded, refreshing with existing data, initial failure, refresh failure, mutation pending, and mutation recovery. Preserve useful data and edits when a refresh or save fails. Give retry behavior an explicit owner, prevent obsolete responses from replacing newer state, and clean up subscriptions or requests according to the existing data layer.

Web-capable shared modules must also respect their rendering environment. Keep DOM globals, browser storage, device-only modules, credentials, and request-specific data out of incompatible shared/module initialization paths. Put platform access behind an appropriate adapter or lifecycle boundary. Verify server rendering or static rendering separately when the selected web setup uses it.

## Distinguish deferred evaluation from bundle splitting

Metro supports dynamic imports, but its documented development splitting does not itself split React Native release bundles. A `lazy` boundary can defer work without proving a smaller native download. Report the measured effect for the chosen runtime. [Metro module API](https://metrobundler.dev/docs/module-api/)

Consider deferred loading for large, infrequently used screens. Keep import-time work minimal: lazy loading and `inlineRequires` can change module evaluation order and expose side-effect dependencies. Framework defaults differ, so inspect Metro configuration before changing it. Measure startup and the first use of the deferred feature in a release build. [React Native JavaScript loading](https://reactnative.dev/docs/optimizing-javascript-loading)

Expo Router's async-route behavior differs by SDK, platform, configuration, and build mode. Current documentation distinguishes production web splitting from experimental development-only native async routes. Verify installed-version guidance; a development loading fallback is not evidence that native production navigation has the same behavior. [Expo async routes](https://docs.expo.dev/router/web/async-routes/)

Tree shaking also depends on the selected bundler and configuration. Expo documents experimental production optimizations, module-syntax requirements, and barrel/side-effect limitations. Prefer clear, analyzable imports and inspect the resulting graph before changing configuration. Do not enable experimental options as a universal component-generation default. [Expo tree shaking](https://docs.expo.dev/guides/tree-shaking/)

## Verify the selected targets

- Check platform module resolution, package exports, and absence of incompatible dependencies in each output.
- Build the intended release variants; measure startup, first interaction, memory, and bundle/asset size for the affected feature.
- Test initial, refresh, empty, error, retry, and mutation states, including retained edits and obsolete responses.
- Check native accessibility semantics, keyboard/input behavior, text scaling, direction, and platform navigation; assess the web output separately.
- Exercise lazy-load failure and recovery where asynchronous loading actually exists. Keep cancellation, cleanup, and side-effect initialization observable.
- Record versions, target/configuration, changed boundaries, checks actually run, measurements, and remaining manual evaluation. A universal filename alone establishes none of these guarantees.

Return to the [core checklist](../component-structure.md) for the final component handoff.
