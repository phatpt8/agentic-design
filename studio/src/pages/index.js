import React, {useEffect} from 'react';
import studioMarkup from '../generated/studio.json';
import '../../../styles.css';
import '../../../src/content/section.css';

export default function StudioPage() {
  useEffect(() => { import('../../../scripts/studio-pages-client.js'); }, []);
  return React.createElement('div', {dangerouslySetInnerHTML: {__html: studioMarkup}});
}
export function Head() {
  return React.createElement(React.Fragment, null,
    React.createElement('html', {lang:'en'}),
    React.createElement('title', null, 'Foundation Studio · Agentic Design'),
    React.createElement('link', {rel:'icon', href:'data:,'}));
}
