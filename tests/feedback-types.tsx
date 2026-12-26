import {createRef} from 'react';
import {Alert, Spinner} from 'agentic-design/feedback';
import type {AlertProps, SpinnerProps} from 'agentic-design/feedback';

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
