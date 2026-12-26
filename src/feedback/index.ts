import { createElement, forwardRef } from 'react';
import type { ComponentPropsWithoutRef } from 'react';

/** Static by default; opt into a native ARIA live-region role when needed. */
export type AlertProps = Omit<ComponentPropsWithoutRef<'div'>, 'role'> & { role?: 'status' | 'alert' };
export const Alert = forwardRef<HTMLDivElement, AlertProps>(function Alert(props, ref) {
  return createElement('div', { ...props, ref });
});

/** A visual indicator and visible loading text; announcement timing belongs to the caller. */
export type SpinnerProps = Omit<ComponentPropsWithoutRef<'span'>, 'children' | 'dangerouslySetInnerHTML' | 'aria-hidden' | 'aria-label' | 'aria-labelledby'> & {
  label: string;
  'aria-hidden'?: never;
  'aria-label'?: never;
  'aria-labelledby'?: never;
};
export const Spinner = forwardRef<HTMLSpanElement, SpinnerProps>(function Spinner({label, className, ...props}, ref) {
  if (typeof label !== 'string' || !label.trim()) throw new TypeError('Spinner requires a non-empty label');
  return createElement('span', {...props, ref, className:['ad-spinner',className].filter(Boolean).join(' ')},
    createElement('svg', {className:'ad-spinner__indicator', width:20, height:20, viewBox:'0 0 24 24', fill:'none', 'aria-hidden':true, focusable:false},
      createElement('circle', {cx:12, cy:12, r:9, stroke:'currentColor', strokeWidth:3, strokeDasharray:'42 15'})),
    createElement('span', null, label));
});
