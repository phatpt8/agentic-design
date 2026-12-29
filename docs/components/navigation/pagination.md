# Pagination

**Status:** Native HTML and an initial unstyled, URL-based React web implementation are available. Vue and native-mobile implementations are not provided.

## Anatomy

A named `nav` holds a list of page links, with the current page identified. Real URLs keep navigation understandable and usable without client-side scripting.

## Purpose and shared page model

Pagination navigates between pages of a result set. It is independent of whether the current page is shown as a list, table, or another data display. The caller owns a **one-based** `page`, a `pageCount`, page URLs, data retrieval, filters, sorting, and displayed content. Preserve applicable query parameters in the URLs. A working server must return the correct page for each URL so links work without JavaScript. Client-side navigation may enhance these real links but must preserve URLs, browser history, focus, and announcements.

The component renders a named `nav` containing a list of real links. It marks exactly one current page with `aria-current="page"`; omits unavailable previous/next links; and shows first, last, current and adjacent pages with noninteractive, hidden ellipses for larger gaps. One omitted page is shown directly. The output remains bounded for large page counts. An empty set uses `pageCount={0}` and `page={1}` and renders nothing; callers provide an appropriate empty state. A single page still renders its current-page link.

Give each pagination landmark a distinct, meaningful name where multiple navigations appear. Page labels must include their visible number, and translated labels must describe previous and next links. Test links, focus, zoom, and screen-reader behavior in the complete interface. This follows the [W3C pagination pattern](https://design-system.w3.org/components/pagination.html); full conformance is not implied.

## Component API

Import `Pagination`, `PaginationProps`, and `PaginationLabels` from `agentic-design/navigation` after `npm run build`.

| Prop | Type and default | Contract |
| --- | --- | --- |
| `page` | `number`; required | Safe integer, one-based, within `pageCount`; must be `1` for an empty set. |
| `pageCount` | `number`; required | Nonnegative safe integer; the caller derives it from the same data source as the display. |
| `getPageHref` | `(page: number) => string`; required | Returns a nonempty URL for each displayed link; keep it pure and preserve relevant search state. |
| `label` | `string`; required | Nonempty, localized name for the navigation landmark. |
| `labels` | `{ previous: string; next: string; page: (page: number) => string }`; required | Nonempty, localized link labels. Page labels must contain the visible number. |
| `id`, `className`, `style`, events, `aria-controls` | Native React nav attributes | Forwarded. Optional client navigation must preserve native link behavior and real destinations. |
| `ref` | `Ref<HTMLElement>`; optional | Ref to the native `nav`; no nav is rendered for an empty set. |

Invalid page ranges throw `RangeError`; missing labels or empty generated URLs throw `TypeError`. `children`, `aria-label`, and `aria-labelledby` are controlled by the component; use `label` for the navigation name. No styles, data slicing, page-size chooser, request handling, or automatic focus management is included.

## Examples

### HTML

```html
<nav aria-label="Project pages"><ul>
  <li><a href="?page=1" aria-label="Page 1" aria-current="page">1</a></li>
  <li><a href="?page=2" aria-label="Page 2">2</a></li>
  <li><a href="?page=2">Next page</a></li>
</ul></nav>
```

### React

```tsx
import { Pagination } from 'agentic-design/navigation';

export function ProjectPages() {
  return <Pagination page={1} pageCount={3} getPageHref={page => `?page=${page}`} label="Project pages"
    labels={{previous:'Previous page', next:'Next page', page: page => `Page ${page}`}} />;
}
```

### Sharing the page model

The host supplies the same accepted `page` and `pageCount` alongside the rows for that page. It can render those rows as a list, a table, or both; Pagination does not slice or fetch them:

```tsx
import { List, ListItem, Table } from 'agentic-design/collections';
import { Pagination } from 'agentic-design/navigation';

type Project = { id: string; name: string };
type Props = { projects: readonly Project[]; page: number; pageCount: number };

export function ProjectResults({ projects, page, pageCount }: Props) {
  return <>
    <List aria-label="Projects">{projects.map(project => <ListItem key={project.id}>{project.name}</ListItem>)}</List>
    <Table><caption>Project names</caption><thead><tr><th scope="col">Project</th></tr></thead>
      <tbody>{projects.map(project => <tr key={project.id}><td>{project.name}</td></tr>)}</tbody>
    </Table>
    <Pagination page={page} pageCount={pageCount} getPageHref={n => `?page=${n}`} label="Project pages"
      labels={{previous:'Previous page', next:'Next page', page:n => `Page ${n}`}} />
  </>;
}
```

This illustrates shared inputs; choose the appropriate display for the actual task instead of duplicating content. The URLs are illustrative; connect them to a real endpoint or route. For either a list or table, derive its items and pagination props from the same accepted query and handle out-of-range URLs in the host application. See [shared web rendering](../../foundation/semantic-html.md#shared-web-rendering) and the [standalone example](../../../examples/collections.html).
