import * as React from 'react';
import { Box } from './Box';
const ref = React.createRef<HTMLElement>();
const good = <Box as="section" ref={ref} aria-label="Summary" padding={{xs:'4',md:'8'}}><p>Hi</p></Box>;
const anchor = <Box as="a" href="/" />;
// @ts-expect-error unsupported token
const badToken = <Box padding="5" />;
// @ts-expect-error incompatible native prop
const badProp = <Box as="button" href="/" />;
// @ts-expect-error wrong ref
const badRef = <Box as="button" ref={React.createRef<HTMLAnchorElement>()} />;
void [good, anchor, badToken, badProp, badRef];
