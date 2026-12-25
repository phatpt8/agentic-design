import * as React from 'react';
import { Box } from './Box';
const ref = React.createRef<HTMLElement>();
const ok = <Box as="section" ref={ref} aria-label="Summary" padding={{ xs: '4', md: '16' }}>Text</Box>;
const anchor = <Box as="a" href="/" />;
// @ts-expect-error unsupported token
const badToken = <Box padding="5" />;
// @ts-expect-error invalid attribute for default div
const badHref = <Box href="/" />;
// @ts-expect-error xs is required
const badResponsive = <Box padding={{ md: '4' }} />;
void [ok, anchor, badToken, badHref, badResponsive];
