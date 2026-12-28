import { createElement, forwardRef } from 'react';
import type { ComponentPropsWithRef, ComponentPropsWithoutRef, ReactElement, ReactNode, Ref } from 'react';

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

/** A native image with explicit source and alternative text; no image assets are bundled. */
export type AvatarProps = Omit<ComponentPropsWithoutRef<'img'>, 'src' | 'alt' | 'children' | 'dangerouslySetInnerHTML'> & {
  src: string;
  alt: string;
};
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
