import React from 'react';
import {createRoot} from 'react-dom/client';
import {Divider, Icon} from '../../dist/content/index.js';

createRoot(document.getElementById('root')).render(
  <main>
    <h1>Project</h1>
    <p><Icon data-testid="decorative-icon"><circle cx="12" cy="12" r="4" /></Icon> Draft</p>
    <Icon aria-label="Online"><circle cx="12" cy="12" r="4" /></Icon>
    <span id="sync-label">Sync complete</span>
    <Icon aria-labelledby="sync-label"><circle cx="12" cy="12" r="4" /></Icon>
    <Divider />
    <h2>Details</h2>
    <button type="button" aria-label="Open project"><Icon><circle cx="12" cy="12" r="4" /></Icon></button>
  </main>,
);
