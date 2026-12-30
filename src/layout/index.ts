import { createElement, forwardRef } from 'react';
import type { ComponentPropsWithRef, ComponentPropsWithoutRef, ElementType, ReactElement, Ref } from 'react';
import { breakpointNames } from './css.js';
import type { Breakpoint, Responsive, Space, Radius } from './css.js';
export { createLayoutCss, defaultBreakpoints } from './css.js';
export type { Breakpoint, Breakpoints, Responsive, Space, Radius } from './css.js';

export type MainProps = Omit<ComponentPropsWithoutRef<'main'>, 'dangerouslySetInnerHTML' | 'role'> & {role?: never};

/** A native main landmark; callers provide its content and skip-link target. */
export const Main = forwardRef<HTMLElement, MainProps>(function Main({className, ...props}, ref) {
  return createElement('main', {...props, ref, className:['ad-main', className].filter(Boolean).join(' ')});
});

export type ContentSectionProps = Omit<ComponentPropsWithoutRef<'section'>, 'dangerouslySetInnerHTML' | 'role'> & {role?: never};

/** An always-visible native section; callers provide its heading and accessible name. */
export const ContentSection = forwardRef<HTMLElement, ContentSectionProps>(function ContentSection({className, ...props}, ref) {
  return createElement('section', {...props, ref, className:['ad-content-section', className].filter(Boolean).join(' ')});
});

type ElementProps<E extends ElementType, P> = P & { as?: E } & Omit<ComponentPropsWithRef<E>, keyof P | 'as'>;
type Component<P> = <E extends ElementType = 'div'>(props: ElementProps<E, P>) => ReactElement | null;
type RenderProps = Record<string, unknown> & { as?: ElementType; className?: string; children?: React.ReactNode };
type LayoutValue = string | number | boolean;
type LayoutInput = LayoutValue | ({ xs: LayoutValue } & Partial<Record<Exclude<Breakpoint, 'xs'>, LayoutValue>>);
type LayoutMap = Record<string, { attribute: string; allowed: readonly LayoutValue[] }>;

function attributes(props: RenderProps, map: LayoutMap): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [key, spec] of Object.entries(map)) {
    const value = props[key] as LayoutInput | undefined;
    if (value === undefined) continue;
    const entries = typeof value === 'object' && value !== null ? Object.entries(value) : [['xs', value]];
    if (typeof value === 'object' && value !== null && !Object.hasOwn(value, 'xs')) throw new TypeError(`${key} requires an xs value`);
    for (const [bp, entry] of entries) {
      if (!breakpointNames.includes(bp as Breakpoint) || !spec.allowed.includes(entry as LayoutValue)) throw new TypeError(`Invalid ${key} value at ${bp}`);
      out[`data-ad-${spec.attribute}-${bp}`] = String(entry);
    }
  }
  return out;
}
const spaces = ['0','4','8','12','16','24','32'] as const;
const radii = ['0','4','8','12'] as const;
const align = ['start','center','end','stretch'] as const;
const baseMap: LayoutMap = {padding:{attribute:'padding',allowed:spaces},paddingInline:{attribute:'padding-inline',allowed:spaces},paddingBlock:{attribute:'padding-block',allowed:spaces},margin:{attribute:'margin',allowed:spaces},display:{attribute:'display',allowed:['block','flex','inline-flex']},width:{attribute:'width',allowed:['auto','full']},radius:{attribute:'radius',allowed:radii}};

type BoxOwnProps = { padding?: Responsive<Space>; paddingInline?: Responsive<Space>; paddingBlock?: Responsive<Space>; margin?: Responsive<Space>; display?: Responsive<'block'|'flex'|'inline-flex'>; width?: Responsive<'auto'|'full'>; background?: 'transparent'|'surface'; radius?: Responsive<Radius> };
type ContainerOwnProps = { maxWidth?: 'sm'|'md'|'lg'|'xl'|'none'; gutter?: Responsive<Space> };
type GridOwnProps = { columns?: Responsive<1|2|3|4|6|12>; gap?: Responsive<Space>; alignItems?: Responsive<typeof align[number]> };
type StackOwnProps = { direction?: Responsive<'row'|'column'>; gap?: Responsive<Space>; align?: Responsive<typeof align[number]>; justify?: Responsive<'start'|'center'|'end'|'between'>; wrap?: Responsive<boolean> };
export type { BoxOwnProps, ContainerOwnProps, GridOwnProps, StackOwnProps };
const containerMap: LayoutMap = {gutter:{attribute:'gutter',allowed:spaces}};
const gridMap: LayoutMap = {columns:{attribute:'columns',allowed:[1,2,3,4,6,12]},gap:{attribute:'gap',allowed:spaces},alignItems:{attribute:'align-items',allowed:align}};
const stackMap: LayoutMap = {direction:{attribute:'direction',allowed:['row','column']},gap:{attribute:'gap',allowed:spaces},align:{attribute:'align',allowed:align},justify:{attribute:'justify',allowed:['start','center','end','between']},wrap:{attribute:'wrap',allowed:[true,false]}};

function makeComponent<P>(name: string, map: LayoutMap, extra: (p: RenderProps) => Record<string, unknown> = () => ({})): Component<P> {
  const Impl = forwardRef<unknown, RenderProps>(function LayoutComponent(props, ref) {
    const { as = 'div', className, children, ...rest } = props;
    const generated = attributes(props, map);
    for (const key of Object.keys(map)) delete rest[key];
    if (name === 'Box') delete rest.background;
    if (name === 'Container') delete rest.maxWidth;
    return createElement(as as 'div', {...rest, ...generated, ...extra(props), ref: ref as Ref<HTMLDivElement>, className: [`ad-${name.toLowerCase()}`, className].filter(Boolean).join(' ')}, children as React.ReactNode);
  });
  Impl.displayName = name;
  return Impl as unknown as Component<P>;
}
export const Box = makeComponent<BoxOwnProps>('Box', baseMap, p => {
  if (p.background !== undefined && p.background !== 'surface' && p.background !== 'transparent') throw new TypeError('Invalid background');
  return p.background === 'surface' ? {'data-ad-background':'surface'} : {};
});
export const Container = makeComponent<ContainerOwnProps>('Container', containerMap, p => {
  const value = p.maxWidth ?? 'lg';
  if (!['sm','md','lg','xl','none'].includes(String(value))) throw new TypeError('Invalid maxWidth');
  return {'data-ad-max-width':value};
});
export const Grid = makeComponent<GridOwnProps>('Grid', gridMap);
export const Stack = makeComponent<StackOwnProps>('Stack', stackMap);

/** Complementary content in the document's natural reading order. */
export type AsideProps = Omit<ComponentPropsWithoutRef<'aside'>, 'dangerouslySetInnerHTML' | 'role'> & {role?: never};

export const Aside = forwardRef<HTMLElement, AsideProps>(function Aside({className, ...props}, ref) {
  return createElement('aside', {...props, ref, className:['ad-aside', className].filter(Boolean).join(' ')});
});
