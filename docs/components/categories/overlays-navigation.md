# Overlays & navigation

**Purpose:** Move between locations and, when supported, present temporary contextual layers. Use real links for navigation, and do not assume overlay interaction or focus management exists until its component contract and implementation are available.

## Design requirements

- Preserve meaningful source order, link purpose, visible focus, and current-location information. Distinguish navigation landmarks when needed.
- A future overlay must specify state, keyboard behavior, focus entry and return, dismissal, and a suitable fallback before it is represented as available.

## Components

- [Header](../navigation/header.md)
- [Footer](../navigation/footer.md)
- [Skip Link](../navigation/skip-link.md)
- [Breadcrumbs](../navigation/breadcrumbs.md)
- [Navigation](../navigation/navigation.md)
- [Link](../content/link.md)
- [Pagination](../navigation/pagination.md)

No overlay components are currently implemented. See the [accessibility patterns](../../accessibility/practical-patterns.md) for contextual behavior and focus considerations.
