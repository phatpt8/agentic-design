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

/** Native progress; an omitted value represents an indeterminate operation. */
export type ProgressProps = Omit<ComponentPropsWithoutRef<'progress'>, 'value' | 'max' | 'defaultValue' | 'role' | 'aria-hidden' | 'aria-valuemin' | 'aria-valuemax' | 'aria-valuenow'> & {
  value?: number;
  max?: number;
  role?: never;
  'aria-hidden'?: never;
  'aria-valuemin'?: never;
  'aria-valuemax'?: never;
  'aria-valuenow'?: never;
};
export const Progress = forwardRef<HTMLProgressElement, ProgressProps>(function Progress({value, max = 1, ...props}, ref) {
  if (!Number.isFinite(max) || max <= 0) throw new RangeError('Progress max must be a finite number greater than zero');
  if (value !== undefined && (!Number.isFinite(value) || value < 0 || value > max)) throw new RangeError('Progress value must be finite and between zero and max');
  return createElement('progress', {...props, max, value, ref});
});

type SpanProps = ComponentPropsWithoutRef<'span'>;
type SpanEvents = Extract<keyof SpanProps, `on${string}`>;
/** An inert decorative placeholder; the caller provides loading status separately. */
export type SkeletonProps = Omit<SpanProps, SpanEvents | 'children' | 'dangerouslySetInnerHTML' | 'contentEditable' | 'autoFocus' | 'accessKey' | 'draggable' | 'role' | 'tabIndex' | 'aria-hidden' | 'aria-label' | 'aria-labelledby'> & {
  'aria-hidden'?: never;
  'aria-label'?: never;
  'aria-labelledby'?: never;
};
export const Skeleton = forwardRef<HTMLSpanElement, SkeletonProps>(function Skeleton({className, ...props}, ref) {
  const safeProps: SpanProps = {...props};
  for (const key of Object.keys(safeProps)) {
    if (/^on[A-Z]/.test(key) || ['children', 'dangerouslySetInnerHTML', 'contentEditable', 'autoFocus', 'accessKey', 'draggable', 'role', 'tabIndex', 'aria-hidden', 'aria-label', 'aria-labelledby'].includes(key)) {
      delete (safeProps as Record<string, unknown>)[key];
    }
  }
  return createElement('span', {...safeProps, ref, className:['ad-skeleton',className].filter(Boolean).join(' '), 'aria-hidden':true});
});
