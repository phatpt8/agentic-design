import React, {useRef, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Image} from '../../dist/content/index.js';

const source='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="160" height="90"><rect width="160" height="90" fill="green"/></svg>');
function ImageFixture() {
  const image=useRef(null);
  const [loaded,setLoaded]=useState(false);
  const [failed,setFailed]=useState(false);
  const [refWorks,setRefWorks]=useState(false);
  return <main><h1>Image example</h1>
    <Image ref={image} src={source} alt="A green rectangle" width={160} height={90} onLoad={()=>setLoaded(true)} />
    <p><Image src={source} alt="" width={24} height={14} /> Saved</p>
    <Image src="/missing-image.png" alt="Unavailable chart" onError={()=>setFailed(true)} />
    <p>Loaded: {String(loaded)}; failed: {String(failed)}; ref: {String(refWorks)}</p>
    <button type="button" onClick={()=>setRefWorks(image.current instanceof HTMLImageElement)}>Check ref</button>
  </main>;
}
createRoot(document.getElementById('root')).render(<ImageFixture />);
