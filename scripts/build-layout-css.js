import { writeFile } from 'node:fs/promises';
import { createLayoutCss } from '../dist/layout/css.js';
await writeFile(new URL('../dist/layout.css', import.meta.url), createLayoutCss());
