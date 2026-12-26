import React, {useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Avatar} from '../../dist/content/index.js';
import {Spinner} from '../../dist/feedback/index.js';

const image="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Crect width='40' height='40' fill='%23ddd'/%3E%3C/svg%3E";
function AvatarSpinnerFixture() {
  const [loading,setLoading]=useState(false);
  return <main><h1>Team</h1>
    <p><Avatar src={image} alt="" width={40} height={40} /> Alex</p>
    <Avatar src="/missing-image.png" alt="Portrait of Sam" width={40} height={40} />
    <button type="button" onClick={()=>setLoading(true)}>Load team</button>
    <div role="status">{loading && <Spinner label="Loading team" />}</div>
  </main>;
}
createRoot(document.getElementById('root')).render(<AvatarSpinnerFixture />);
