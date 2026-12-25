import * as React from 'react';

export type Breakpoint = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type Space = '0' | '4' | '8' | '12' | '16' | '24' | '32';
export type Radius = '0' | '4' | '8' | '12';
export type Responsive<T> = T | (Partial<Record<Breakpoint, T>> & { xs: T });
type OwnProps = {
  padding?: Responsive<Space>; paddingInline?: Responsive<Space>; paddingBlock?: Responsive<Space>;
  margin?: Responsive<Space>; display?: Responsive<'block' | 'flex' | 'inline-flex'>;
  width?: Responsive<'auto' | 'full'>; background?: 'transparent' | 'surface'; radius?: Responsive<Radius>;
};
type HtmlTag = keyof React.JSX.IntrinsicElements & keyof HTMLElementTagNameMap;
export type BoxProps<E extends HtmlTag = 'div'> = OwnProps & { as?: E } &
  Omit<React.ComponentPropsWithRef<E>, keyof OwnProps | 'as'>;
type BoxComponent = <E extends HtmlTag = 'div'>(props: BoxProps<E>) => React.ReactElement | null;

const points = ['xs', 'sm', 'md', 'lg', 'xl'] as const;
const allowed: Record<keyof OwnProps, readonly string[]> = {
  padding: ['0','4','8','12','16','24','32'], paddingInline: ['0','4','8','12','16','24','32'],
  paddingBlock: ['0','4','8','12','16','24','32'], margin: ['0','4','8','12','16','24','32'],
  display: ['block','flex','inline-flex'], width: ['auto','full'], background: ['transparent','surface'], radius: ['0','4','8','12']
};
const names = { padding: 'padding', paddingInline: 'padding-inline', paddingBlock: 'padding-block', margin: 'margin', display: 'display', width: 'width', radius: 'radius' } as const;

type InternalProps = OwnProps & { as?: React.ElementType; className?: string; [key: string]: unknown };
const BoxImpl = (props: InternalProps, ref: React.ForwardedRef<unknown>) => {
  const { as: Element = 'div', padding, paddingInline, paddingBlock, margin, display, width, background = 'transparent', radius, className, ...native } = props;
  const values = { padding, paddingInline, paddingBlock, margin, display, width, radius };
  const attrs: Record<string, string> = {};
  for (const key of Object.keys(names) as Array<keyof typeof names>) {
    const value = values[key];
    if (value === undefined) continue;
    const entries = typeof value === 'string' ? [['xs', value]] : Object.entries(value);
    if (typeof value !== 'string' && !Object.prototype.hasOwnProperty.call(value, 'xs')) throw new Error(`${key} requires xs`);
    for (const [point, item] of entries) {
      if (!points.includes(point as Breakpoint) || typeof item !== 'string' || !allowed[key].includes(item)) throw new Error(`Invalid ${key} value at ${point}`);
      attrs[`data-box-${names[key]}-${point}`] = item;
    }
  }
  if (!allowed.background.includes(background)) throw new Error('Invalid background');
  return <Element {...native} {...attrs} data-box-background={background} className={['ad-box', className].filter(Boolean).join(' ')} ref={ref} />;
};
export const Box = React.forwardRef(BoxImpl) as BoxComponent;
