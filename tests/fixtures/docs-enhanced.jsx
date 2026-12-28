import React from 'react';
import {hydrateRoot} from 'react-dom/client';
import {App} from './docs-enhanced-app.js';
hydrateRoot(document.getElementById('root'), React.createElement(App));
