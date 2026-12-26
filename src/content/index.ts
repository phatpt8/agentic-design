import { createElement, forwardRef } from 'react';
import type { ComponentPropsWithRef, ComponentPropsWithoutRef, ReactElement, Ref } from 'react';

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
