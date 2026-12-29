# Progress

**Status:** Native HTML and an initial unstyled React web wrapper are available. Vue and native-mobile implementations are not available. Accessibility depends on the surrounding operation and context.

## Anatomy

A native `progress` element expresses a determinate or indeterminate value and needs an accessible label. The browser exposes its state while the caller owns the operation.

## Purpose and semantics

Progress shows an operation's completion using the native `<progress>` element. Supply a visible label associated with its `id`, or another appropriate accessible name. Use `value` and `max` for measurable progress; omit `value` when completion cannot be measured. A progress indicator is not a meter for a static measurement.

The component does not start work, poll for updates, announce changes, or move focus. The caller owns updates, error handling, completion, and any appropriately timed status announcement. Do not announce every incremental change. If a loading region uses `aria-busy`, expose useful status outside it as appropriate and clear the busy state when work finishes. Test with the intended browser and assistive technology.

Native indeterminate visuals vary by browser and may animate. Check reduced-motion behavior in supported environments; use an appropriate static loading message when the browser's native indicator cannot meet the user's motion preference. The component adds no animation or CSS.

## Component API

Import `Progress` and `ProgressProps` from `agentic-design/feedback` after `npm run build`. The wrapper renders `progress`, forwards native attributes and events, and validates numbers before rendering.

| Prop | Type and default | Contract |
| --- | --- | --- |
| `value` | `number`; optional, default omitted | A finite value from zero through `max`, inclusive. Omit for indeterminate progress; zero is determinate. |
| `max` | `number`; default `1` | A finite number greater than zero. Invalid `max` or out-of-range `value` throws a `RangeError`. |
| `id`, `aria-label`, `aria-labelledby`, `aria-describedby` | Native React progress attributes; optional | Associate a visible label or supply an appropriate accessible name; connect contextual descriptions where useful. |
| `children` | `ReactNode`; optional | Fallback content for browsers that do not support native progress; it is not the progress bar's accessible name. |
| `className`, `style`, native events | Native React progress attributes; optional | Forwarded. Browser styles apply unless the consumer adds CSS. |
| `ref` | `Ref<HTMLProgressElement>`; optional | Ref to the native element. |

`role`, `aria-hidden`, `aria-valuemin`, `aria-valuemax`, and `aria-valuenow` are excluded from the TypeScript API to preserve native semantics and value mapping. `defaultValue` is not supported. TypeScript cannot verify label association or all numeric ranges; the caller must supply a meaningful accessible name and the implementation checks the numbers at runtime.

## Examples

### HTML

```html
<label for="upload">Upload progress</label>
<progress id="upload" value="60" max="100">60%</progress>
```

### React

```tsx
import { Progress } from 'agentic-design/feedback';

export function UploadProgress() {
  return <><label htmlFor="upload">Upload progress</label><Progress id="upload" value={60} max={100}>60%</Progress></>;
}
```

For an indeterminate operation, omit `value` and provide an appropriate label. Native HTML works without JavaScript; advancing a value requires the host application or server to provide updated content. See [shared web rendering](../../foundation/semantic-html.md#shared-web-rendering) and the [standalone example](../../../examples/progress-skeleton.html).
