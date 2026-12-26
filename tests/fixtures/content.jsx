import React from 'react';
import {createRoot} from 'react-dom/client';
import {Link, Text} from '../../dist/content/index.js';

createRoot(document.getElementById('root')).render(
  <main>
    <h1>Content example</h1>
    <Text as="p">Read the <Text as="strong">help</Text> page.</Text>
    <Link href="/inputs-example">Open help page</Link>
  </main>,
);
