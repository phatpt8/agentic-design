# Kbd

**Status:** Initial unstyled React web wrapper and native HTML.

Kbd represents user input, such as a keyboard key, using native `kbd`. It describes an instruction; it does not register a shortcut or replace an operable control. Explain platform-specific shortcuts in understandable text and verify them in context.

## Anatomy

A native `kbd` marks text that describes user input. It gives the instruction meaning without pretending to implement a shortcut.

## API

Import `Kbd` and `KbdProps` from `agentic-design/docs`. `KbdProps` is React's `ComponentPropsWithoutRef<'kbd'>`.

| Prop | Type | Meaning |
| --- | --- | --- |
| `children` | `ReactNode`; optional | The displayed key or user input. |
| `ref` | `Ref<HTMLElement>` | The native `kbd` element. |
| `className`, `style`, `aria-*`, events | Native React attributes | Forwarded without styles or interaction. |

## Examples

```html
<p>Press <kbd>Enter</kbd> to submit.</p>
```

```tsx
import { Kbd } from 'agentic-design/docs';
export function Example() {
  return <p>Press <Kbd>Enter</Kbd> to submit.</p>;
}
```

See [shared web rendering](../../foundation/semantic-html.md#shared-web-rendering).
