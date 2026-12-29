import { createRef } from 'react';
import { Box, Container, Grid, Stack, Main, ContentSection, type MainProps, type ContentSectionProps, type Responsive } from '../dist/layout/index.js';
import { FoundationProvider } from '../src/react.js';
const buttonRef = createRef<HTMLButtonElement>();
const valid = <Box as="button" type="button" ref={buttonRef} padding={{xs:'4',md:'16'}}>Save</Box>;
const grid = <Grid as="ul" columns={{xs:1,md:2}}><li>Item</li></Grid>;
const stack = <Stack direction={{xs:'column',sm:'row'}} gap="8" wrap />;
const container = <Container as="main" maxWidth="lg" />;
const direction: Responsive<'row'|'column'> = {xs:'column',md:'row'};
// @ts-expect-error unsupported token
const invalidSpace = <Box padding="5" />;
// @ts-expect-error responsive objects require xs
const noBase = <Stack direction={{md:'row'}} />;
// @ts-expect-error unsupported native attribute for the chosen element
const invalidHref = <Box as="button" href="/" />;
// @ts-expect-error column count is constrained
const invalidColumns = <Grid columns={7} />;
const themed = <FoundationProvider theme={{spacing:[3,8,12,16,24,32]}}><Box padding="4" /></FoundationProvider>;
void [valid,grid,stack,container,direction,invalidSpace,noBase,invalidHref,invalidColumns,themed];

const mainRef = createRef<HTMLElement>();
const mainProps: MainProps = {id:'main-content', tabIndex:-1};
<Main {...mainProps} ref={mainRef}><h1>Overview</h1></Main>;
// @ts-expect-error a main ref cannot target an SVG element
<Main ref={createRef<SVGSVGElement>()} />;
// @ts-expect-error a native main does not have an href
<Main href="/" />;
// @ts-expect-error native main semantics must not be overridden
<Main role="navigation" />;
// @ts-expect-error use children rather than raw HTML
<Main dangerouslySetInnerHTML={{__html:'unsafe'}} />;

const sectionRef = createRef<HTMLElement>();
const sectionProps: ContentSectionProps = {'aria-labelledby':'features-title', id:'features'};
<ContentSection {...sectionProps} ref={sectionRef}><h2 id="features-title">Features</h2></ContentSection>;
// @ts-expect-error a section ref cannot target an SVG element
<ContentSection ref={createRef<SVGSVGElement>()} />;
// @ts-expect-error a native section does not have an href
<ContentSection href="/" />;
// @ts-expect-error native section semantics must not be overridden
<ContentSection role="button" />;
// @ts-expect-error use children rather than raw HTML
<ContentSection dangerouslySetInnerHTML={{__html:'unsafe'}} />;
