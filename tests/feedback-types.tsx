import {createRef} from 'react';
import {Alert, Progress, Skeleton, Spinner} from 'agentic-design/feedback';
import type {AlertProps, ProgressProps, SkeletonProps, SpinnerProps} from 'agentic-design/feedback';

const ref = createRef<HTMLDivElement>();
const props: AlertProps = {role:'status', children:'Saved'};
<Alert ref={ref}>Static message</Alert>;
<Alert {...props} />;
<Alert role="alert" aria-atomic="true">Action required</Alert>;
// @ts-expect-error role is limited to announcement roles
<Alert role="dialog">Message</Alert>;
// @ts-expect-error a div ref is required
<Alert ref={createRef<HTMLButtonElement>()}>Message</Alert>;

const spinnerProps: SpinnerProps = {label:'Loading projects'};
<Spinner {...spinnerProps} ref={createRef<HTMLSpanElement>()} />;
// @ts-expect-error the loading label is required
<Spinner />;
// @ts-expect-error spinner label is text
<Spinner label={42} />;
// @ts-expect-error the visual label must not be hidden with aria-hidden
<Spinner label="Loading" aria-hidden />;
// @ts-expect-error Spinner owns its visual contents
<Spinner label="Loading">Other content</Spinner>;
// @ts-expect-error the visible label is the accessible text
<Spinner label="Loading" aria-label="Different label" />;

const progressProps: ProgressProps = {id:'upload',value:60,max:100};
const skeletonProps: SkeletonProps = {style:{width:'60%'}};
<Progress {...progressProps} ref={createRef<HTMLProgressElement>()} />;
<Progress aria-label="Loading" />;
<Skeleton {...skeletonProps} ref={createRef<HTMLSpanElement>()} />;
// @ts-expect-error numeric progress only
<Progress value="60" />;
// @ts-expect-error native progress determines its own ARIA value
<Progress value={0.5} aria-valuenow={90} />;
// @ts-expect-error native progress must remain visible to assistive technology
<Progress aria-hidden />;
// @ts-expect-error progress ref targets the progress element
<Progress ref={createRef<HTMLDivElement>()} />;
// @ts-expect-error decorative placeholders cannot contain text
<Skeleton>Loading</Skeleton>;
// @ts-expect-error decorative placeholders cannot receive focus
<Skeleton tabIndex={0} />;
// @ts-expect-error decorative placeholders cannot carry an accessible name
<Skeleton aria-label="Loading" />;
// @ts-expect-error decorative placeholders do not accept events
<Skeleton onClick={() => {}} />;
// @ts-expect-error a decorative placeholder cannot become editable
<Skeleton contentEditable />;
