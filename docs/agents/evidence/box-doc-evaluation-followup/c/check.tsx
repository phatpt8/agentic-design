import * as React from 'react';
import { Box } from './Box';
const ref = React.createRef<HTMLAnchorElement>();
const ok = <Box as="a" href="/" ref={ref} padding={{xs:'4',md:'8'}}>Link</Box>;
// @ts-expect-error invalid token
const badToken = <Box padding="5" />;
// @ts-expect-error div has no href
const badProp = <Box href="/" />;
// @ts-expect-error wrong ref
const badRef = <Box as="a" ref={React.createRef<HTMLButtonElement>()} />;
void [ok,badToken,badProp,badRef];
