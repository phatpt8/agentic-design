import {createRef} from 'react';
import {TextField, Checkbox, Radio, Select, Button, Label, Textarea} from '../src/inputs/index.js';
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

const button = createRef<HTMLButtonElement>();
const label = createRef<HTMLLabelElement>();
const textarea = createRef<HTMLTextAreaElement>();
<Label ref={label} htmlFor="message">Message</Label>;
<Textarea ref={textarea} id="message" name="message" rows={4} defaultValue="Hello" required />;
<Button ref={button} type="submit" name="action" value="save">Save</Button>;
// @ts-expect-error a button type must be a native button type
<Button type="link">Open</Button>;
// @ts-expect-error textarea rows must be numeric
<Textarea rows="four" />;
// @ts-expect-error React textareas use defaultValue instead of children
<Textarea>Message</Textarea>;
// @ts-expect-error a label ref must point to a label
<Label ref={button}>Message</Label>;
