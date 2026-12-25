import type { ComponentPropsWithoutRef, ElementType, ReactNode, CSSProperties } from 'react';

export interface FoundationTokens {
  accent?: string; surface?: string; text?: string; muted?: string;
  gap?: number; radius?: number; elevation?: number; blur?: number; fontScale?: number; duration?: number;
}
export interface FoundationTheme {
  layout?: { web?: string; zoom?: number };
  spacing?: readonly number[]; radius?: readonly number[];
  zIndex?: Partial<Record<'surface' | 'modal' | 'notification', number>>;
  breakpoints?: Partial<Record<'xs' | 'sm' | 'md' | 'lg' | 'xl', number>>;
  motion?: Partial<Record<'shortest' | 'shorter' | 'short' | 'standard', number>>;
  interaction?: Partial<Record<'hoverShadow' | 'focusShadow' | 'focusOutline', string>>;
}
export type FoundationProviderProps<E extends ElementType = 'div'> = { tokens?: FoundationTokens; theme?: FoundationTheme; children?: ReactNode; as?: E; style?: CSSProperties } & Omit<ComponentPropsWithoutRef<E>, 'tokens' | 'theme' | 'children' | 'as' | 'style'>;
export declare function FoundationProvider<E extends ElementType = 'div'>(props: FoundationProviderProps<E>): React.ReactElement;
export declare function foundationVariables(tokens?: FoundationTokens, theme?: FoundationTheme): Record<string, string>;
export declare const defaultTheme: Readonly<Required<FoundationTheme>>;
