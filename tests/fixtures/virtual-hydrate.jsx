import React from 'react';
import {hydrateRoot} from 'react-dom/client';
import {VirtualList} from '../../dist/virtualized/index.js';
const items=Array.from({length:200},(_,i)=>({id:i,name:`Project ${i+1}`}));
hydrateRoot(document.getElementById('root'), <VirtualList items={items} getKey={item=>item.id} renderItem={item=>item.name} label="All projects" enableLabel="Use virtual view" showAllLabel="Show all projects" width={300} height={160} rowHeight={40} />);
