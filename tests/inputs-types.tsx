import {createRef} from 'react';
import {TextField, Checkbox, Radio, Select} from '../src/inputs/index.js';
const input = createRef<HTMLInputElement>();
const select = createRef<HTMLSelectElement>();
<TextField ref={input} name="email" type="email" defaultValue="person@example.com" autoComplete="email" />;
<Checkbox ref={input} name="updates" value="yes" defaultChecked />;
<Radio ref={input} name="method" value="email" defaultChecked />;
<Select ref={select} name="method" defaultValue="email"><option value="email">Email</option></Select>;
// @ts-expect-error unsupported native input type
<TextField type="password" />;
// @ts-expect-error checkbox type is fixed
<Checkbox type="radio" />;
// @ts-expect-error radios cannot have children
<Radio>Choice</Radio>;
// @ts-expect-error multiple selection is outside the initial contract
<Select multiple />;
// @ts-expect-error a single select cannot have an array default
<Select defaultValue={['email']} />;
