import React, {useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Progress, Skeleton} from '../../dist/feedback/index.js';

function ProgressFixture() {
  const [value,setValue]=useState(60);
  return <main><h1>Uploads</h1>
    <label htmlFor="upload">Upload progress</label>
    <Progress id="upload" value={value} max={100}>{value}%</Progress>
    <Progress aria-label="Preparing upload" />
    <button type="button" onClick={()=>setValue(80)}>Update progress</button>
    <p role="status">Loading project details</p>
    <div aria-busy="true"><Skeleton data-testid="skeleton" /></div>
  </main>;
}
createRoot(document.getElementById('root')).render(<ProgressFixture />);
