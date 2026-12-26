import {readFile} from 'node:fs/promises';

// Fixed local references: caller and model cannot select arbitrary filesystem paths.
const references = [
  ['Foundation overview', '../../docs/foundation/README.md'],
  ['Principles and platforms', '../../docs/foundation/principles-and-platforms.md'],
  ['Token architecture', '../../docs/foundation/tokens.md'],
  ['Accessibility requirements', '../../docs/accessibility/requirements.md'],
];

export async function loadFoundationGuidance() {
  const parts = await Promise.all(references.map(async ([title,path]) => `# ${title}\n\n${await readFile(new URL(path, import.meta.url), 'utf8')}`));
  return parts.join('\n\n');
}
