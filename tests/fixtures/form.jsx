import React, {useRef, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Form, TextField, Button} from '../../dist/inputs/index.js';

function FormFixture() {
  const form=useRef(null);
  const [submitted,setSubmitted]=useState(false);
  const [refReady,setRefReady]=useState(false);
  return <main><h1>Form fixture</h1><Form ref={form} onSubmit={event=>{event.preventDefault();setSubmitted(true);}}>
    <label htmlFor="react-name">Name</label><TextField id="react-name" name="name" required />
    <Button type="submit">Send</Button>
    <Button onClick={()=>setRefReady(form.current instanceof HTMLFormElement)}>Check form ref</Button>
  </Form><p role="status">Submitted: {String(submitted)}; ref: {String(refReady)}</p></main>;
}
createRoot(document.getElementById('root')).render(<FormFixture />);
