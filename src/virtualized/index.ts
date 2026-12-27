import {createElement, Fragment, useEffect, useState} from 'react';
import type {Key, ReactElement, ReactNode} from 'react';
import {List as WindowedList} from 'react-virtualized';
import type {RowRendererParams} from 'react-virtualized';
import {List, ListItem} from '../collections/index.js';

export type VirtualListProps<T> = {
  items: readonly T[];
  getKey: (item: T, index: number) => Key;
  renderItem: (item: T, index: number) => ReactNode;
  label: string;
  enableLabel: string;
  showAllLabel: string;
  width: number;
  height: number;
  rowHeight: number;
  overscan?: number;
};

/** Full native list by default; windowing is an explicit, reversible client choice. */
export function VirtualList<T>({items, getKey, renderItem, label, enableLabel, showAllLabel, width, height, rowHeight, overscan = 5}: VirtualListProps<T>): ReactElement {
  const [hydrated, setHydrated] = useState(false);
  const [windowed, setWindowed] = useState(false);
  useEffect(() => { setHydrated(true); }, []);
  if (![width,height,rowHeight].every(n => Number.isFinite(n) && n > 0) || !Number.isSafeInteger(overscan) || overscan < 0 || ![label,enableLabel,showAllLabel].every(s => typeof s === 'string' && s.trim())) {
    throw new TypeError('VirtualList requires positive dimensions, nonnegative overscan, and non-empty labels');
  }
  const rowRenderer = ({index, key, style}: RowRendererParams) => {
    if (index < 0 || index >= items.length) throw new RangeError('VirtualList row is unavailable');
    const item = items[index] as T;
    return createElement('div', {key, style, role:'listitem', 'aria-posinset':index+1, 'aria-setsize':items.length},
      createElement(Fragment, {key:getKey(item,index)}, renderItem(item,index)));
  };
  const content = windowed
    ? createElement(WindowedList, {'aria-label':label, role:'list', containerRole:'presentation', width, height, rowCount:items.length, rowHeight, overscanRowCount:overscan, rowRenderer})
    : createElement(List, {'aria-label':label}, items.map((item,index) => createElement(ListItem, {key:getKey(item,index)}, renderItem(item,index))));
  return createElement('div', null,
    hydrated && items.length > 0 ? createElement('button', {type:'button', onClick:()=>setWindowed(!windowed)}, windowed ? showAllLabel : enableLabel) : null,
    content);
}
