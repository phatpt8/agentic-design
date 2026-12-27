import {createElement, forwardRef} from 'react';
import type {ComponentPropsWithoutRef, ReactElement, Ref} from 'react';

export type ListProps =
  | ({as?: 'ul'} & ComponentPropsWithoutRef<'ul'> & {ref?: Ref<HTMLUListElement>})
  | ({as: 'ol'} & ComponentPropsWithoutRef<'ol'> & {ref?: Ref<HTMLOListElement>});
export type ListComponent = (props: ListProps) => ReactElement | null;
const ListImpl = forwardRef<HTMLUListElement | HTMLOListElement, {as?: 'ul' | 'ol'} & ComponentPropsWithoutRef<'ol'>>(
  function List({as = 'ul', ...props}, ref) { return createElement(as, {...props, ref}); },
);
export const List = ListImpl as ListComponent;
export type ListItemProps = ComponentPropsWithoutRef<'li'>;
export const ListItem = forwardRef<HTMLLIElement, ListItemProps>(function ListItem(props, ref) {
  return createElement('li', {...props, ref});
});
export type TableProps = ComponentPropsWithoutRef<'table'>;
export const Table = forwardRef<HTMLTableElement, TableProps>(function Table(props, ref) {
  return createElement('table', {...props, ref});
});
