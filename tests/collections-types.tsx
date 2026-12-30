import {createRef} from 'react';
import {List, ListItem, Table} from 'agentic-design/collections';
import type {ListProps, ListItemProps, TableProps} from 'agentic-design/collections';
import {Pagination, Navigation, Header, Footer, SkipLink, Breadcrumbs} from 'agentic-design/navigation';
import type {PaginationProps, NavigationProps, HeaderProps, FooterProps, SkipLinkProps, BreadcrumbsProps} from 'agentic-design/navigation';
import type {VirtualListProps} from 'agentic-design/virtualized';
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

type Project = {id: string; name: string};
const projects: readonly Project[] = [{id:'one', name:'One'}];
const typedList: VirtualListProps<Project> = {items:projects, getKey:item=>item.id, renderItem:item=>item.name, label:'Projects', enableLabel:'Use virtual view', showAllLabel:'Show all', width:300, height:200, rowHeight:40};
<VirtualList<Project> {...typedList} />;
// @ts-expect-error key callback receives the item type
const badKey: VirtualListProps<Project> = {...typedList, getKey: (item: number)=>item};
// @ts-expect-error key must be a React key
const badKeyResult: VirtualListProps<Project> = {...typedList, getKey: item=>item};
// @ts-expect-error item data must match the explicit generic
<VirtualList<Project> {...typedList} items={[{id:1,name:'One'}]} />;
const navRef = createRef<HTMLElement>();
const navProps: NavigationProps = {label:'Main', id:'primary'};
<Navigation {...navProps} ref={navRef}><a href="/" aria-current="page">Home</a></Navigation>;
// @ts-expect-error navigation requires its accessible label
<Navigation><a href="/">Home</a></Navigation>;
// @ts-expect-error use label for the accessible name
<Navigation label="Main" aria-label="Other" />;
// @ts-expect-error the native navigation landmark cannot be replaced
<Navigation label="Main" role="menu" />;

const headerRef=createRef<HTMLElement>();
const headerProps: HeaderProps = {id:'site-header',children:'Example'};
<Header {...headerProps} ref={headerRef} className="site"><a href="/">Home</a></Header>;
// @ts-expect-error a header ref cannot target an SVG element
<Header ref={createRef<SVGSVGElement>()} />;
// @ts-expect-error a native header does not have an href
<Header href="/" />;
// @ts-expect-error use children rather than raw HTML
<Header dangerouslySetInnerHTML={{__html:'unsafe'}} />;

const footerRef=createRef<HTMLElement>();
const footerProps: FooterProps = {id:'site-footer',children:'Example'};
<Footer {...footerProps} ref={footerRef} className="site"><a href="/about/">About</a></Footer>;
// @ts-expect-error a footer ref cannot target an SVG element
<Footer ref={createRef<SVGSVGElement>()} />;
// @ts-expect-error a native footer does not have an href
<Footer href="/" />;
// @ts-expect-error use children rather than raw HTML
<Footer dangerouslySetInnerHTML={{__html:'unsafe'}} />;

const skipProps: SkipLinkProps = {href:'#main-content',children:'Skip to main content'};
<SkipLink {...skipProps} ref={createRef<HTMLAnchorElement>()} />;
// @ts-expect-error a fragment destination is required
<SkipLink>Skip</SkipLink>;
// @ts-expect-error the destination must be an in-page fragment
<SkipLink href="/other">Skip</SkipLink>;
// @ts-expect-error native semantics cannot be replaced
<SkipLink href="#main" role="button">Skip</SkipLink>;
// @ts-expect-error the ref targets a native anchor
<SkipLink href="#main" ref={createRef<HTMLButtonElement>()}>Skip</SkipLink>;

const breadcrumbsProps: BreadcrumbsProps = {label:'Breadcrumb',children:<li>Current</li>};
<Breadcrumbs {...breadcrumbsProps} ref={createRef<HTMLElement>()} />;
// @ts-expect-error a localized landmark label is required
<Breadcrumbs><li>Current</li></Breadcrumbs>;
// @ts-expect-error name comes from label
<Breadcrumbs label="Breadcrumb" aria-label="Other"><li>Current</li></Breadcrumbs>;
// @ts-expect-error native landmark semantics cannot be replaced
<Breadcrumbs label="Breadcrumb" role="menu"><li>Current</li></Breadcrumbs>;
// @ts-expect-error ref targets an HTMLElement
<Breadcrumbs label="Breadcrumb" ref={createRef<SVGSVGElement>()}><li>Current</li></Breadcrumbs>;
