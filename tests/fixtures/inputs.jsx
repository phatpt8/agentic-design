import React, {useRef, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {TextField, Checkbox, Radio, Select, Button, Label, Textarea, FieldGroup} from '../../dist/inputs/index.js';

function InputsFixture() {
  const [updates, setUpdates] = useState(0);
  const emailRef = useRef(null);
  return <main><h1>Input controls</h1><form onSubmit={event => event.preventDefault()}>
    <p><label htmlFor="email">Email address</label><br/><TextField ref={emailRef} id="email" name="email" type="email" required defaultValue="first@example.com" /></p>
    <p><Checkbox id="updates" name="updates" value="yes" defaultChecked /><label htmlFor="updates">Product updates</label></p>
    <FieldGroup legend="Delivery method">
      <Radio id="delivery-email" name="delivery" value="email" defaultChecked /><label htmlFor="delivery-email">Email</label>
      <Radio id="delivery-post" name="delivery" value="post" /><label htmlFor="delivery-post">Post</label>
    </FieldGroup>
    <p><label htmlFor="format">Report format</label><br/><Select id="format" name="format" defaultValue="text"><option value="text">Text</option><option value="html">HTML</option></Select></p>
    <p><Label htmlFor="message">Message</Label><br/><Textarea id="message" name="message" rows={4} defaultValue="Initial note" required /></p>
    <FieldGroup disabled legend="Unavailable settings"><label htmlFor="disabled-note">Unavailable note</label><TextField id="disabled-note" name="disabledNote" defaultValue="not submitted" /></FieldGroup>
    <Button type="reset">Reset</Button> <Button>Preview</Button> <Button type="submit" name="action" value="save">Save</Button> <button type="button" onClick={()=>setUpdates(n=>n+1)}>Rerender</button> <button type="button" onClick={()=>emailRef.current.focus()}>Focus email</button>
    <p>Renders requested: {updates}</p>
  </form></main>;
}
createRoot(document.getElementById('root')).render(<InputsFixture />);
