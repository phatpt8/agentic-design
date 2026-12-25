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
type Props<E extends keyof React.JSX.IntrinsicElements> = OwnProps & { as?: E } & Omit<React.ComponentPropsWithoutRef<E>, keyof OwnProps | 'as'>;
type BoxComponent = <E extends keyof React.JSX.IntrinsicElements = 'div'>(props: Props<E> & { ref?: React.ComponentPropsWithRef<E>['ref'] }) => React.ReactElement | null;
const breakpoints = ['xs', 'sm', 'md', 'lg', 'xl'] as const;
const allowed = {
  padding: ['0','4','8','12','16','24','32'], paddingInline: ['0','4','8','12','16','24','32'],
  paddingBlock: ['0','4','8','12','16','24','32'], margin: ['0','4','8','12','16','24','32'],
  display: ['block','flex','inline-flex'], width: ['auto','full'], radius: ['0','4','8','12'],
} as const;
function attributes(name: keyof typeof allowed, input: unknown): Record<string, string> {
  if (input === undefined) return {};
  const values = typeof input === 'string' ? { xs: input } : input;
  if (!values || typeof values !== 'object' || Array.isArray(values) || !Object.prototype.hasOwnProperty.call(values, 'xs')) throw new Error(`Box ${name} requires an xs value`);
  const result: Record<string, string> = {};
  for (const [bp, value] of Object.entries(values)) {
    if (!breakpoints.includes(bp as Breakpoint) || typeof value !== 'string' || !(allowed[name] as readonly string[]).includes(value)) throw new Error(`Invalid Box ${name} value at ${bp}`);
    result[`data-box-${name.replace(/[A-Z]/g, c => '-' + c.toLowerCase())}-${bp}`] = value;
  }
  return result;
}
const render = (props: OwnProps & { as?: React.ElementType; className?: string; [key: string]: any }, ref: React.ForwardedRef<any>) => {
  const { as: Element = 'div', padding, paddingInline, paddingBlock, margin, display, width, background = 'transparent', radius, className, ...native } = props;
  if (background !== 'transparent' && background !== 'surface') throw new Error('Invalid Box background');
  return <Element {...native} ref={ref} className={['ad-box', className].filter(Boolean).join(' ')} data-box-background={background}
    {...attributes('padding', padding)} {...attributes('paddingInline', paddingInline)} {...attributes('paddingBlock', paddingBlock)}
    {...attributes('margin', margin)} {...attributes('display', display)} {...attributes('width', width)} {...attributes('radius', radius)} />;
};
export const Box = React.forwardRef(render) as BoxComponent;
