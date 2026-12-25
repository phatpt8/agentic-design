import * as React from 'react';
import './box.css';

export type Breakpoint = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type Space = '0' | '4' | '8' | '12' | '16' | '24' | '32';
export type Radius = '0' | '4' | '8' | '12';
export type Responsive<T> = T | (Partial<Record<Breakpoint, T>> & { xs: T });
type BoxOwnProps = {
  padding?: Responsive<Space>; paddingInline?: Responsive<Space>; paddingBlock?: Responsive<Space>;
  margin?: Responsive<Space>; display?: Responsive<'block' | 'flex' | 'inline-flex'>;
  width?: Responsive<'auto' | 'full'>; background?: 'transparent' | 'surface'; radius?: Responsive<Radius>;
};
type Element = keyof React.JSX.IntrinsicElements;
export type BoxProps<E extends Element = 'div'> = BoxOwnProps & { as?: E } &
  Omit<React.ComponentPropsWithRef<E>, keyof BoxOwnProps | 'as'>;
type BoxComponent = <E extends Element = 'div'>(props: BoxProps<E>) => React.ReactElement | null;

const breakpoints = ['xs', 'sm', 'md', 'lg', 'xl'] as const;
const space = ['0', '4', '8', '12', '16', '24', '32'];
const radiusValues = ['0', '4', '8', '12'];
function classes(name: string, value: unknown, allowed: readonly string[]): string[] {
  if (value === undefined) return [];
  const entries: [string, unknown][] = typeof value === 'string'
    ? [['xs', value]]
    : value !== null && typeof value === 'object' && !Array.isArray(value)
      ? Object.entries(value as Record<string, unknown>) : [];
  if (!entries.length || (typeof value !== 'string' && !Object.prototype.hasOwnProperty.call(value, 'xs')) ||
      entries.some(([bp, v]) => !breakpoints.includes(bp as Breakpoint) || typeof v !== 'string' || !allowed.includes(v))) {
    throw new Error(`Invalid Box ${name} value`);
  }
  return entries.map(([bp, v]) => `ad-box-${name}-${bp}-${v}`);
}

const BoxImpl = React.forwardRef<HTMLElement, BoxOwnProps & { as?: Element; className?: string }>(
  function Box({ as: Tag = 'div', padding, paddingInline, paddingBlock, margin, display, width, background = 'transparent', radius, className, ...rest }, ref) {
    if (!['transparent', 'surface'].includes(background)) throw new Error('Invalid Box background value');
    const names = [
      'ad-box', `ad-box-background-${background}`,
      ...classes('padding', padding, space), ...classes('padding-inline', paddingInline, space),
      ...classes('padding-block', paddingBlock, space), ...classes('margin', margin, space),
      ...classes('display', display, ['block', 'flex', 'inline-flex']),
      ...classes('width', width, ['auto', 'full']), ...classes('radius', radius, radiusValues), className,
    ].filter(Boolean).join(' ');
    return React.createElement(Tag, { ...rest, className: names, ref });
  },
);
export const Box = BoxImpl as BoxComponent;
