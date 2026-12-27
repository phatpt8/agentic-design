import {createRef} from 'react';
import {List, ListItem, Table} from 'agentic-design/collections';
import type {ListProps, ListItemProps, TableProps} from 'agentic-design/collections';
import {Pagination} from 'agentic-design/navigation';
import type {PaginationProps} from 'agentic-design/navigation';
import {VirtualList} from 'agentic-design/virtualized';

const ul = createRef<HTMLUListElement>(), ol = createRef<HTMLOListElement>();
const li = createRef<HTMLLIElement>(), table = createRef<HTMLTableElement>();
const listProps: ListProps = {as:'ol', start:3};
const itemProps: ListItemProps = {value:3};
const tableProps: TableProps = {'aria-label':'Projects'};
<List ref={ul}><ListItem ref={li} {...itemProps}>One</ListItem></List>;
<List {...listProps} ref={ol}><ListItem>Three</ListItem></List>;
<Table {...tableProps} ref={table}><tbody><tr><td>One</td></tr></tbody></Table>;
// @ts-expect-error ordered list attributes require as="ol"
<List start={3} />;
// @ts-expect-error only native list elements are supported
<List as="div" />;
// @ts-expect-error ordered list ref must match
<List as="ol" ref={ul} />;
// @ts-expect-error table ref must match
<Table ref={ol} />;
const pagination: PaginationProps = {page:1,pageCount:4,getPageHref:n=>`?page=${n}`,label:'Results pages',labels:{previous:'Previous',next:'Next',page:n=>`Page ${n}`}};
<Pagination {...pagination} />;
// @ts-expect-error URL construction is required
<Pagination page={1} pageCount={3} label="Pages" labels={pagination.labels} />;
// @ts-expect-error page counts must be numeric
<Pagination {...pagination} pageCount="3" />;
// @ts-expect-error name must use the dedicated label prop
<Pagination {...pagination} aria-label="Pages" />;
<VirtualList items={[{id:'one',name:'One'}]} getKey={item=>item.id} renderItem={item=>item.name} label="Results" enableLabel="Use virtual view" showAllLabel="Show all" width={300} height={200} rowHeight={40} />;
// @ts-expect-error generic item inference rejects nonexisting fields
<VirtualList items={[{id:'one'}]} getKey={item=>item.missing} renderItem={item=>item.id} label="Results" enableLabel="Use virtual view" showAllLabel="Show all" width={300} height={200} rowHeight={40} />;
