import { createRef } from 'react';
import { Badge, Link, Text } from 'agentic-design/content';
import type { BadgeProps, LinkProps, TextProps } from 'agentic-design/content';

const spanRef = createRef<HTMLSpanElement>();
const paragraphRef = createRef<HTMLParagraphElement>();
const anchorRef = createRef<HTMLAnchorElement>();
<Text ref={spanRef}>Plain text</Text>;
<Text as="p" ref={paragraphRef} lang="en">A paragraph.</Text>;
<Text as="strong">Important</Text>;
<Link href="/help" ref={anchorRef} target="_self">Help</Link>;
const textProps: TextProps<'p'> = { as: 'p', children: 'Details' };
const linkProps: LinkProps = { href: '/help', children: 'Help' };
<Text {...textProps} />;
<Link {...linkProps} />;
// @ts-expect-error a link requires a destination
<Link>Help</Link>;
// @ts-expect-error link destination is a string
<Link href={42}>Help</Link>;
// @ts-expect-error an action is not a supported text element
<Text as="button">Save</Text>;
// @ts-expect-error an anchor attribute is not a span attribute
<Text href="/help">Help</Text>;
// @ts-expect-error a non-default text element must explicitly select its tag
const missingAs: TextProps<'p'> = { children: 'Paragraph' };
// @ts-expect-error a paragraph ref must match the selected element
<Text as="p" ref={anchorRef}>Wrong ref</Text>;
// @ts-expect-error an anchor ref must target an anchor
<Link href="/help" ref={paragraphRef}>Help</Link>;

const badgeRef = createRef<HTMLSpanElement>();
const badgeProps: BadgeProps = {children: 'New', title: 'New item'};
<Badge ref={badgeRef} {...badgeProps} />;
// @ts-expect-error a badge ref points to an HTML span
<Badge ref={createRef<SVGSVGElement>()}>New</Badge>;
