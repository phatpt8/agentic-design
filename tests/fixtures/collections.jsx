import React from 'react';
import {createRoot} from 'react-dom/client';
import {List,ListItem,Table} from '../../dist/collections/index.js';
import {Pagination} from '../../dist/navigation/index.js';
import {VirtualList} from '../../dist/virtualized/index.js';
const labels={previous:'Previous page',next:'Next page',page:n=>`Page ${n}`};
const items=Array.from({length:200},(_,i)=>({id:i,name:`Project ${i+1}`}));
const requested=Number(new URLSearchParams(location.search).get('page') || 1);
const page=Number.isInteger(requested) && requested>=1 && requested<=3 ? requested : 1;
function App() {
  return <main><h1>Projects</h1>
    <h2>Page results</h2><List aria-label="Page results"><ListItem>Page {page} item</ListItem></List>
    <Table><caption>Project status</caption><thead><tr><th scope="col">Name</th><th scope="col">Status</th></tr></thead><tbody><tr><td>Atlas</td><td>Active</td></tr></tbody></Table>
    <Pagination page={page} pageCount={3} getPageHref={n=>`?page=${n}`} label="Project pages" labels={labels} />
    <h2>All projects</h2><VirtualList items={items} getKey={item=>item.id} renderItem={item=>item.name} label="All projects" enableLabel="Use virtual view" showAllLabel="Show all projects" width={300} height={160} rowHeight={40} overscan={2} />
  </main>;
}
createRoot(document.getElementById('root')).render(<App />);
