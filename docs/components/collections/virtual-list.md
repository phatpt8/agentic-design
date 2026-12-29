# Optional virtualized list

**Status:** An opt-in React web integration using `react-virtualized` 10.x is available from `agentic-design/virtualized`. It does not change the native [List](list.md), and no virtualized table, Vue, or native-mobile implementation is provided.

## Anatomy

The initial view is a complete native list; an optional control switches to a windowed list after hydration. The full view remains available because windowing can limit browsing, search, and printing.

## When to use it

Virtualization renders only a window of a large collection and a small overscan area. It can reduce the number of DOM nodes during scrolling, but it does not reduce data download, sorting cost, or the cost of the initial full server-rendered list in this implementation. Start with a native list and measure representative device, row, network, and dataset performance; server pagination may be a better fit. The [react-virtualized project](https://github.com/bvaughn/react-virtualized) documents windowing, its row measurement and overscan tradeoffs, and a lighter alternative. This integration handles lists only, not tables.

## Measure before windowing

Profile a representative page before and after each change. Keep item keys stable, update data immutably, avoid expensive work inside every row, and memoize only where measurements show unnecessary work. Page or filter data at the source when that fits the task. Measure initial render and hydration, scroll responsiveness, memory, bundle cost, resizing, and actual user interactions on the devices you support; a smaller DOM is not by itself a performance guarantee.

## Accessibility and fallback

The initial view is a complete native `ul` and all supplied items. After hydration, an explicit button offers windowing and another returns to the complete list. With JavaScript disabled, the full server-rendered list remains and the nonfunctional toggle is not rendered. This design deliberately incurs the full initial rendering cost; provide a server-rendered page of results with [Pagination](../navigation/pagination.md) when a complete dataset is too large to deliver or render initially.

When windowed, only some rows exist in the DOM. Browser find, screen-reader browsing, printing, and focus may not reach offscreen items; ARIA positions do not eliminate these limitations. **Use this first integration only for noninteractive rows without focusable descendants.** The opt-in control remains outside the virtualized rows and can restore the full list. Clearly explain the tradeoff in `enableLabel` or nearby content. Do not use this as a drop-in replacement for a native table, listbox, keyboard grid, or interactive list. Test the actual assistive-technology, keyboard, zoom, browser-find, and data scenarios with users; no accessibility conformance or universal support is claimed. The [React Aria virtualization guidance](https://reactspectrum.blob.core.windows.net/reactspectrum/7f793bd776645cccb13c4049c976cfdba3d429fd/docs/react-aria/Virtualizer.html) illustrates why keeping focused items available is a distinct implementation responsibility.

## Component API

Install compatible `react`, `react-dom`, and `react-virtualized` 10.x in the consuming React application. The last two are optional peers of this project; importing `agentic-design/collections` does not load the virtualizer. Import `VirtualList` and `VirtualListProps<T>` from `agentic-design/virtualized` after building the project. The item type `T` is inferred from `items`, or may be supplied explicitly as `<VirtualList<Project> ... />`. Both callbacks receive that same `T`, and `getKey` must return a React key. The installed library's MIT license and any applicable notices must be retained.

| Prop | Type and default | Contract |
| --- | --- | --- |
| `items` | `readonly T[]`; required | The current data in source order. The caller owns data loading and updates. |
| `getKey` | `(item: T, index: number) => React.Key`; required | Stable, unique keys for the current collection. |
| `renderItem` | `(item: T, index: number) => ReactNode`; required | Noninteractive row content. Rendering may be repeated or unmounted as the window changes. |
| `label` | `string`; required | Nonempty, localized list name. |
| `enableLabel`, `showAllLabel` | `string`; required | Nonempty, localized toggle labels; make the windowed-view limitation clear. |
| `width`, `height`, `rowHeight` | `number`; required | Positive finite CSS-pixel dimensions. All virtual rows have this fixed height. Measure at the supported text sizes; use the full list if content can clip or overlap. |
| `overscan` | `number`; default `5` | Nonnegative safe integer row count passed to the virtualizer. Greater overscan increases work and does not guarantee accessibility. |

Invalid dimensions, overscan, or empty labels throw `TypeError`. Row dimensions, scrolling, visual styling, and responsiveness are the caller's responsibility. Provide actual sizes and update them on resize if needed; no resize observer, dynamic measurement, sorting, fetching, or stateful selection is included. The windowed rows use `role="listitem"` with position and set-size metadata; verify actual screen-reader behavior rather than inferring it from attributes.

## Example

```tsx
import { VirtualList } from 'agentic-design/virtualized';

type Project = { id: string; name: string };
const projects: Project[] = [{ id: 'a', name: 'Atlas' }, { id: 'b', name: 'Beacon' }];

export function ProjectList() {
  return <VirtualList<Project> items={projects} getKey={item => item.id} renderItem={item => item.name}
    label="Projects" enableLabel="Use virtual view (some items are hidden)" showAllLabel="Show all projects"
    width={320} height={200} rowHeight={40} />;
}
```

This small example demonstrates the API, not a reason to virtualize two items. Profile and test a representative dataset before opting in. Prefer the standard List when content must remain available to browser find, printing, or assistive technology without switching views.
