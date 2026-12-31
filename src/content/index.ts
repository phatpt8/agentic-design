import { createElement, forwardRef } from 'react';
import type { ComponentPropsWithRef, ComponentPropsWithoutRef, CSSProperties, ReactElement, ReactNode, Ref } from 'react';

/** Text semantics are deliberately limited to common native text elements. */
export type TextElement = 'span' | 'p' | 'strong' | 'em' | 'small';
export type TextProps<E extends TextElement = 'span'> =
  (E extends 'span' ? { as?: E } : { as: E }) & Omit<ComponentPropsWithRef<E>, 'as'>;
export type TextComponent = <E extends TextElement = 'span'>(props: TextProps<E>) => ReactElement | null;

const TextImpl = forwardRef<HTMLElement, { as?: TextElement } & ComponentPropsWithoutRef<'span'>>(
  function Text({ as = 'span', ...props }, ref) {
    return createElement(as, { ...props, ref });
  },
);
/** `as` chooses native semantics; no typography or role is added. */
export const Text = TextImpl as TextComponent;

export type CardElement = 'div' | 'article';
export type CardElevation = 'none' | 'raised';
export type CardProps<E extends CardElement = 'div'> =
  (E extends 'div' ? {as?: E} : {as: E}) &
  {elevation?: CardElevation} & Omit<ComponentPropsWithRef<E>, 'as' | 'elevation' | 'dangerouslySetInnerHTML'>;
export type CardComponent = <E extends CardElement = 'div'>(props: CardProps<E>) => ReactElement | null;

const CardImpl = forwardRef<HTMLElement, {as?: CardElement; elevation?: CardElevation} & Omit<ComponentPropsWithoutRef<'div'>, 'dangerouslySetInnerHTML'>>(
  function Card({as = 'div', elevation = 'none', className, ...props}, ref) {
    if (as !== 'div' && as !== 'article') throw new TypeError('Card requires a div or article element');
    if (elevation !== 'none' && elevation !== 'raised') throw new TypeError('Invalid Card elevation');
    return createElement(as, {...props, ref, className:['ad-card', className].filter(Boolean).join(' '), 'data-ad-card-elevation':elevation});
  },
);
/** A static surface; the caller selects semantics and owns its contents. */
export const Card = CardImpl as CardComponent;

export type BackgroundElement = 'div' | 'main' | 'section';
export type BackgroundSize = 'cover' | 'contain' | 'auto';
export type BackgroundRepeat = 'no-repeat' | 'repeat' | 'repeat-x' | 'repeat-y';
export type BackgroundProps<E extends BackgroundElement = 'div'> =
  (E extends 'div' ? {as?: E} : {as: E}) &
  {image?: CSSProperties['backgroundImage']; size?: BackgroundSize; repeat?: BackgroundRepeat} &
  Omit<ComponentPropsWithRef<E>, 'as' | 'image' | 'size' | 'repeat' | 'dangerouslySetInnerHTML'>;
export type BackgroundComponent = <E extends BackgroundElement = 'div'>(props: BackgroundProps<E>) => ReactElement | null;

const BackgroundImpl = forwardRef<HTMLElement, {as?: BackgroundElement; image?: CSSProperties['backgroundImage']; size?: BackgroundSize; repeat?: BackgroundRepeat} & Omit<ComponentPropsWithoutRef<'div'>, 'dangerouslySetInnerHTML'>>(
  function Background({as = 'div', image, size = 'cover', repeat = 'no-repeat', className, style, ...props}, ref) {
    if (!['div', 'main', 'section'].includes(as)) throw new TypeError('Background requires a div, main, or section element');
    if (!['cover', 'contain', 'auto'].includes(size)) throw new TypeError('Invalid Background size');
    if (!['no-repeat', 'repeat', 'repeat-x', 'repeat-y'].includes(repeat)) throw new TypeError('Invalid Background repeat');
    if (image !== undefined && typeof image !== 'string') throw new TypeError('Background image must be a CSS background-image string');
    return createElement(as, {...props, ref, className:['ad-background', className].filter(Boolean).join(' '), style:image === undefined ? style : {...style, backgroundImage:image}, 'data-ad-background-size':size, 'data-ad-background-repeat':repeat});
  },
);
/** A static visual surface; the caller owns semantic content and image contrast. */
export const Background = BackgroundImpl as BackgroundComponent;

/** A Link is always a native anchor with a destination. */
export type LinkProps = Omit<ComponentPropsWithoutRef<'a'>, 'href'> & { href: string };
export const Link = forwardRef<HTMLAnchorElement, LinkProps>(function Link({ href, ...props }, ref: Ref<HTMLAnchorElement>) {
  return createElement('a', { ...props, href, ref });
});

/** A static inline label; meaning comes from its visible content and context. */
export type BadgeProps = ComponentPropsWithoutRef<'span'>;
export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(function Badge(props, ref) {
  return createElement('span', { ...props, ref });
});

/** SVG artwork is supplied by the consumer; icons are decorative unless named. */
type IconName =
  | { 'aria-label'?: never; 'aria-labelledby'?: never }
  | { 'aria-label': string; 'aria-labelledby'?: never }
  | { 'aria-label'?: never; 'aria-labelledby': string };
export type IconProps = Omit<ComponentPropsWithoutRef<'svg'>, 'aria-hidden' | 'aria-label' | 'aria-labelledby' | 'role' | 'focusable' | 'tabIndex' | 'viewBox'> & IconName & {
  viewBox?: string;
  'aria-hidden'?: never;
};
export const Icon = forwardRef<SVGSVGElement, IconProps>(function Icon(
  {width = 20, height = 20, viewBox = '0 0 24 24', fill = 'currentColor', ...props}, ref,
) {
  const named = props['aria-label'] !== undefined || props['aria-labelledby'] !== undefined;
  return createElement('svg', {
    ...props, width, height, viewBox, fill, ref,
    role: named ? 'img' : undefined,
    'aria-hidden': named ? undefined : true,
    focusable: false,
  });
});

/** A horizontal thematic break; no visual-only or vertical variant is implied. */
export type DividerProps = Omit<ComponentPropsWithoutRef<'hr'>, 'children' | 'dangerouslySetInnerHTML'>;
export const Divider = forwardRef<HTMLHRElement, DividerProps>(function Divider(props, ref) {
  return createElement('hr', { ...props, ref });
});

/** Self-contained content with an optional, caller-supplied caption. */
export type FigureProps = Omit<ComponentPropsWithoutRef<'figure'>, 'dangerouslySetInnerHTML' | 'role'> & {
  caption?: ReactNode;
  role?: never;
};
export const Figure = forwardRef<HTMLElement, FigureProps>(function Figure({caption, children, className, ...props}, ref) {
  return createElement('figure', {...props, ref, className:['ad-figure', className].filter(Boolean).join(' ')}, children,
    caption == null || typeof caption === 'boolean' ? null : createElement('figcaption', null, caption));
});

/** A named, noninteractive drawing surface; the caller provides an equivalent outside it. */
export type CanvasProps = Omit<ComponentPropsWithoutRef<'canvas'>, 'aria-label' | 'aria-labelledby' | 'aria-hidden' | 'role' | 'dangerouslySetInnerHTML' | 'tabIndex'> & {
  label: string;
  'aria-label'?: never;
  'aria-labelledby'?: never;
  'aria-hidden'?: never;
  role?: never;
  tabIndex?: never;
};
export const Canvas = forwardRef<HTMLCanvasElement, CanvasProps>(function Canvas({label, className, ...props}, ref) {
  if (typeof label !== 'string' || !label.trim()) throw new TypeError('Canvas requires a non-empty label');
  return createElement('canvas', {...props, ref, role:'img', 'aria-label':label, className:['ad-canvas', className].filter(Boolean).join(' ')});
});

/** Native video playback; source, tracks, alternatives and content remain caller-owned. */
export type VideoProps = Omit<ComponentPropsWithoutRef<'video'>, 'dangerouslySetInnerHTML' | 'role'> & {role?: never};
export const Video = forwardRef<HTMLVideoElement, VideoProps>(function Video({controls = true, className, ...props}, ref) {
  return createElement('video', {...props, controls, ref, className:['ad-video', className].filter(Boolean).join(' ')});
});

/** A native image requires an explicit source and text alternative. */
export type ImageProps = Omit<ComponentPropsWithoutRef<'img'>, 'src' | 'alt' | 'children' | 'dangerouslySetInnerHTML'> & {
  src: string;
  alt: string;
};
export const Image = forwardRef<HTMLImageElement, ImageProps>(function Image({src, alt, ...props}, ref) {
  if (typeof src !== 'string' || !src.trim()) throw new TypeError('Image requires a non-empty src.');
  if (typeof alt !== 'string') throw new TypeError('Image requires an explicit alt string.');
  return createElement('img', { ...props, src, alt, ref });
});

/** An avatar shares the native image attributes but has an identity-specific purpose. */
export type AvatarProps = ImageProps;
export const Avatar = forwardRef<HTMLImageElement, AvatarProps>(function Avatar(props, ref) {
  return createElement('img', { ...props, ref });
});

/** Native disclosure with a visible summary and a token-aware content container. */
export type SectionProps = Omit<ComponentPropsWithoutRef<'details'>, 'title' | 'children' | 'dangerouslySetInnerHTML'> & {
  title?: string;
  children: ReactNode;
};
export const Section = forwardRef<HTMLDetailsElement, SectionProps>(function Section({title, children, className, ...props}, ref) {
  const summary = title?.trim() ? title : 'Details';
  return createElement('details', {...props, ref, className:['ad-section', className].filter(Boolean).join(' ')},
    createElement('summary', null, summary),
    createElement('div', {className:'ad-section__content'}, children));
});

/** Heading hierarchy is explicit; typography is independent of semantic level. */
export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;
export type HeadingSize = 'display' | 'heading' | 'title';
export type HeadingProps = Omit<ComponentPropsWithoutRef<'h1'>, 'children' | 'dangerouslySetInnerHTML' | 'role' | 'aria-level'> & {
  level: HeadingLevel;
  size?: HeadingSize;
  children: ReactNode;
  role?: never;
  'aria-level'?: never;
};
export const Heading = forwardRef<HTMLHeadingElement, HeadingProps>(function Heading(
  {level, size, className, children, role: _role, 'aria-level': _ariaLevel, ...props}, ref,
) {
  if (!Number.isInteger(level) || level < 1 || level > 6) throw new RangeError('Heading level must be an integer from 1 to 6.');
  if (size !== undefined && !['display', 'heading', 'title'].includes(size)) throw new RangeError('Invalid Heading size.');
  const visualSize = size ?? (level === 1 ? 'display' : level === 2 ? 'heading' : 'title');
  return createElement(`h${level}`, {...props, ref, className:['ad-heading', className].filter(Boolean).join(' '), 'data-ad-heading-size':visualSize}, children);
});
