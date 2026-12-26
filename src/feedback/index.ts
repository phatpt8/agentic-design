import { createElement, forwardRef } from 'react';
import type { ComponentPropsWithoutRef } from 'react';

/** Static by default; opt into a native ARIA live-region role when needed. */
export type AlertProps = Omit<ComponentPropsWithoutRef<'div'>, 'role'> & { role?: 'status' | 'alert' };
export const Alert = forwardRef<HTMLDivElement, AlertProps>(function Alert(props, ref) {
  return createElement('div', { ...props, ref });
});
