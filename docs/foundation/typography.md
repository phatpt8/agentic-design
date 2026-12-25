# Typography

## Roles

Define a compact semantic type scale: `display`, `heading`, `title`, `body`, `label`, `caption`, and `code`. Each role specifies family, size, weight, line height, letter spacing, and casing policy. Avoid relying on font size alone to communicate hierarchy.

## Rules

- Keep body text readable and allow user text-size preferences to scale it.
- Use a limited family and weight set; define robust system fallbacks and language coverage.
- Specify line-height and wrapping behavior alongside size.
- Avoid truncating essential labels and error messages.
- Use tabular numerals where aligned numeric data benefits from them.
- Ensure font files are licensed, subset thoughtfully, and do not block essential content while loading.
- Web output should use scalable units and tolerate browser zoom. iOS should use Dynamic Type; Android should respect font scale/sp.

## Roles are not fixed sizes

Material's display/headline/title/label/body roles and Ant Design's controlled font scale are useful examples. The product should define the actual scale after target platforms, languages, and brand font are known. Do not copy one library's pixel values as universal standards.
