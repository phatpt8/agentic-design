import React, {useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Badge} from '../../dist/content/index.js';
import {Alert} from '../../dist/feedback/index.js';

function FeedbackFixture() {
  const [message, setMessage] = useState('');
  return <main>
    <h1>Project</h1>
    <p>Status: <Badge>Draft</Badge></p>
    <Alert data-testid="static-message">Review your changes before publishing.</Alert>
    <Alert role="status" aria-atomic="true">{message}</Alert>
    <button type="button" onClick={()=>setMessage('Changes saved.')}>Save</button>
  </main>;
}
createRoot(document.getElementById('root')).render(<FeedbackFixture />);
