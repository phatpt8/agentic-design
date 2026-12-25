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
export type BoxProps<E extends React.ElementType = 'div'> = OwnProps & { as?: E } &
  Omit<React.ComponentPropsWithoutRef<E>, keyof OwnProps | 'as'>;
type BoxComponent = <E extends React.ElementType = 'div'>(props: BoxProps<E> & { ref?: React.ComponentPropsWithRef<E>['ref'] }) => React.ReactElement | null;

const points: Breakpoint[] = ['xs', 'sm', 'md', 'lg', 'xl'];
const allowed: Record<string, readonly string[]> = {
  padding: ['0','4','8','12','16','24','32'], paddingInline: ['0','4','8','12','16','24','32'],
  paddingBlock: ['0','4','8','12','16','24','32'], margin: ['0','4','8','12','16','24','32'],
  display: ['block','flex','inline-flex'], width: ['auto','full'], radius: ['0','4','8','12']
};
function attributes(name: string, value: unknown): Record<string, string> {
  if (value == null) return {};
  const entries = typeof value === 'string' ? [['xs', value]] :
    typeof value === 'object' ? points.map(p => [p, (value as Record<string, unknown>)[p]]) : [];
  const result: Record<string, string> = {};
  for (const [point, item] of entries) {
    if (typeof item === 'string' && allowed[name].includes(item)) result[`data-box-${name.toLowerCase()}-${point}`] = item;
  }
  return result;
}
const BoxImpl = (props: BoxProps<React.ElementType>, ref: React.ForwardedRef<Element>) => {
  const { as: Element = 'div', padding, paddingInline, paddingBlock, margin, display, width, background, radius, className, ...native } = props;
  return <Element {...native} ref={ref} className={['ad-box', className].filter(Boolean).join(' ')}
    {...attributes('padding', padding)} {...attributes('paddingInline', paddingInline)} {...attributes('paddingBlock', paddingBlock)}
    {...attributes('margin', margin)} {...attributes('display', display)} {...attributes('width', width)} {...attributes('radius', radius)}
    data-box-background={background === 'surface' ? 'surface' : undefined} />;
};
export const Box = React.forwardRef(BoxImpl) as BoxComponent;
