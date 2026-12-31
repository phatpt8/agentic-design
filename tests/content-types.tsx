import { createRef } from 'react';
import { Avatar, Badge, Divider, Icon, Link, Text, Section, Heading, Image, Card, Background, Figure, Video, Canvas } from 'agentic-design/content';
import type { AvatarProps, BadgeProps, DividerProps, IconProps, LinkProps, TextProps, SectionProps, HeadingProps, HeadingLevel, HeadingSize, ImageProps, CardProps, BackgroundProps, FigureProps, VideoProps, CanvasProps } from 'agentic-design/content';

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

const iconRef = createRef<SVGSVGElement>();
const dividerRef = createRef<HTMLHRElement>();
const decorativeIcon: IconProps = {children: <circle cx="12" cy="12" r="4" />};
const namedIcon: IconProps = {'aria-label': 'Online', viewBox:'0 0 24 24'};
const divider: DividerProps = {'aria-hidden': true};
<Icon ref={iconRef} {...decorativeIcon} />;
<Icon {...namedIcon}><circle cx="12" cy="12" r="4" /></Icon>;
<Icon aria-labelledby="icon-name"><circle cx="12" cy="12" r="4" /></Icon>;
<Divider ref={dividerRef} {...divider} />;
// @ts-expect-error a decorative icon cannot override its hidden state
<Icon aria-hidden={false} />;
// @ts-expect-error choose exactly one source for the icon name
<Icon aria-label="Online" aria-labelledby="icon-name" />;
// @ts-expect-error icons are not interactive controls
<Icon tabIndex={0} />;
// @ts-expect-error native hr is a void element
<Divider>Text</Divider>;
// @ts-expect-error native hr cannot contain injected HTML
<Divider dangerouslySetInnerHTML={{__html:'text'}} />;

const avatarRef = createRef<HTMLImageElement>();
const avatarProps: AvatarProps = {src:'/portrait.png', alt:'Alex'};
<Avatar {...avatarProps} ref={avatarRef} width={40} height={40} />;
<Avatar src="/portrait.png" alt="" loading="lazy" />;
// @ts-expect-error a source must be provided
<Avatar alt="Alex" />;
// @ts-expect-error an explicit alternative, including empty for decorative images, is required
<Avatar src="/portrait.png" />;
// @ts-expect-error img is a void element
<Avatar src="/portrait.png" alt="Alex">Alex</Avatar>;
// @ts-expect-error avatar ref must target an image
<Avatar src="/portrait.png" alt="Alex" ref={dividerRef} />;

const detailsRef = createRef<HTMLDetailsElement>();
const sectionProps: SectionProps = {title:'Account', children:'Account details', open:true};
<Section {...sectionProps} ref={detailsRef} name="settings" onToggle={event => event.currentTarget.open} />;
<Section>Default summary</Section>;
// @ts-expect-error titles must be strings
<Section title={42}>Content</Section>;
// @ts-expect-error section children are required
<Section title="Account" />;
// @ts-expect-error refs target the native details element
<Section ref={anchorRef}>Content</Section>;
// @ts-expect-error a section owns its summary and content
<Section dangerouslySetInnerHTML={{__html:'text'}}>Content</Section>;

const headingRef = createRef<HTMLHeadingElement>();
const headingLevel: HeadingLevel = 2;
const headingSize: HeadingSize = 'title';
const headingProps: HeadingProps = {level:headingLevel, size:headingSize, children:'Settings'};
<Heading {...headingProps} ref={headingRef} id="settings" lang="en" />;
<Heading level={1}>Page title</Heading>;
// @ts-expect-error a semantic level is required
<Heading>Title</Heading>;
// @ts-expect-error semantic levels must be between 1 and 6
<Heading level={7}>Title</Heading>;
// @ts-expect-error visual role must be supported
<Heading level={2} size="large">Title</Heading>;
// @ts-expect-error the native heading element supplies its own level
<Heading level={2} aria-level={3}>Title</Heading>;
// @ts-expect-error changing the role would override the native semantics
<Heading level={2} role="button">Title</Heading>;
// @ts-expect-error the ref targets a native heading
<Heading level={2} ref={anchorRef}>Title</Heading>;
// @ts-expect-error heading children must be passed normally
<Heading level={2} dangerouslySetInnerHTML={{__html:'text'}}>Title</Heading>;

const imageRef = createRef<HTMLImageElement>();
const imageProps: ImageProps = {src:'/park.jpg', alt:'A path through a park', width:800, height:450};
<Image {...imageProps} ref={imageRef} srcSet="/park-small.jpg 400w, /park.jpg 800w" sizes="(max-width: 600px) 100vw, 800px" loading="lazy" decoding="async" />;
<Image src="/check.svg" alt="" />;
// @ts-expect-error a source is required
<Image alt="A park" />;
// @ts-expect-error the alternative must be explicit, including an empty decorative alternative
<Image src="/park.jpg" />;
// @ts-expect-error alternative text must be a string
<Image src="/park.jpg" alt={42} />;
// @ts-expect-error image elements cannot contain children
<Image src="/park.jpg" alt="Park">Park</Image>;
// @ts-expect-error image elements cannot contain injected HTML
<Image src="/park.jpg" alt="Park" dangerouslySetInnerHTML={{__html:'text'}} />;
// @ts-expect-error a ref must target an image element
<Image src="/park.jpg" alt="Park" ref={headingRef} />;
// @ts-expect-error loading follows the browser attribute vocabulary
<Image src="/park.jpg" alt="Park" loading="later" />;

const cardDivRef = createRef<HTMLDivElement>();
const cardArticleRef = createRef<HTMLElement>();
<Card ref={cardDivRef} id="profile">Profile</Card>;
<Card as="article" elevation="raised" ref={cardArticleRef}><h2>Profile</h2></Card>;
<Card<'article'> as="article">Article</Card>;
const articleCard: CardProps<'article'> = {as:'article', children:'Article'};
<Card {...articleCard} />;
// @ts-expect-error a non-default element must be specified
<Card<'article'>>Article</Card>;
// @ts-expect-error only div and article are supported
<Card as="button">Button</Card>;
// @ts-expect-error anchors are not card elements
<Card href="/">Link</Card>;
// @ts-expect-error unsupported elevation
<Card elevation="high">Card</Card>;
// @ts-expect-error ref must match selected div
<Card ref={anchorRef}>Card</Card>;
// @ts-expect-error Card does not accept raw HTML
<Card dangerouslySetInnerHTML={{__html:'unsafe'}} />;

const backgroundRef = createRef<HTMLDivElement>();
const mainRef = createRef<HTMLElement>();
<Background ref={backgroundRef}>Content</Background>;
<Background as="main" ref={mainRef} image="url('/scene.jpg')" size="contain" repeat="repeat-x">Content</Background>;
<Background<'section'> as="section" aria-labelledby="section-heading">Content</Background>;
const backgroundProps: BackgroundProps<'main'> = {as:'main', image:'linear-gradient(red, blue)'};
<Background {...backgroundProps} />;
// @ts-expect-error a non-default element needs an as prop
<Background<'main'>>Content</Background>;
// @ts-expect-error supported elements are div, main, and section
<Background as="button">Content</Background>;
// @ts-expect-error image takes a CSS background-image string
<Background image={42} />;
// @ts-expect-error unsupported sizing
<Background size="stretch" />;
// @ts-expect-error unsupported repeat
<Background repeat="space" />;
// @ts-expect-error ref must match selected div
<Background ref={anchorRef} />;
// @ts-expect-error content must be supplied as children
<Background dangerouslySetInnerHTML={{__html:'unsafe'}} />;

const figureProps: FigureProps = {caption:'A park',id:'park'};
<Figure {...figureProps} ref={createRef<HTMLElement>()}><img src="/park.jpg" alt="A path" /></Figure>;
// @ts-expect-error a figure ref targets an HTMLElement
<Figure ref={createRef<SVGSVGElement>()} />;
// @ts-expect-error preserve the native figure semantics
<Figure role="button" />;
// @ts-expect-error content is supplied as children
<Figure dangerouslySetInnerHTML={{__html:'unsafe'}} />;

const videoProps: VideoProps = {'aria-label':'Example',controls:true,preload:'metadata'};
<Video {...videoProps} ref={createRef<HTMLVideoElement>()}><source src="/sample.webm" type="video/webm" /><track kind="captions" src="/captions.vtt" srcLang="en" label="English" /></Video>;
// @ts-expect-error a video ref targets HTMLVideoElement
<Video ref={createRef<HTMLImageElement>()} />;
// @ts-expect-error preserve native video semantics
<Video role="button" />;
// @ts-expect-error supply source and tracks as children
<Video dangerouslySetInnerHTML={{__html:'unsafe'}} />;

const canvasProps: CanvasProps = {label:'Example values',width:320,height:160,'aria-describedby':'chart-description'};
<Canvas {...canvasProps} ref={createRef<HTMLCanvasElement>()}>Chart is described below.</Canvas>;
// @ts-expect-error a name is required
<Canvas width={320} />;
// @ts-expect-error the ref targets HTMLCanvasElement
<Canvas label="Example" ref={createRef<HTMLImageElement>()} />;
// @ts-expect-error preserve the named image semantics
<Canvas label="Example" role="button" />;
// @ts-expect-error keep interaction outside the canvas
<Canvas label="Example" tabIndex={0} />;
// @ts-expect-error the label prop owns the accessible name
<Canvas label="Example" aria-label="Other" />;
// @ts-expect-error content must be supplied as children
<Canvas label="Example" dangerouslySetInnerHTML={{__html:'unsafe'}} />;
