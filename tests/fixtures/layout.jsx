import React, {useRef, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {createApp, h, ref} from 'vue';
import {Box,Container,Grid,Stack} from '../../dist/layout/index.js';
import {FoundationProvider} from '../../src/react.js';
import {FoundationProvider as VueFoundationProvider} from '../../src/vue.js';

function LayoutFixture() {
  const saveRef = useRef(null);
  const [message,setMessage] = useState('');
  return <FoundationProvider as="section" aria-labelledby="react-title">
    <h2 id="react-title">React foundation</h2>
    <Container as="article" aria-label="Profile editor" gutter="16">
      <Grid as="form" aria-label="Profile" columns={{xs:1,md:2}} onSubmit={event=>{event.preventDefault();setMessage('Profile saved.');}}>
        <Box as="div" background="surface" padding="16">
          <label htmlFor="display-name">Display name</label>
          <p id="name-hint">Use the name your teammates recognize.</p>
          <input id="display-name" name="displayName" aria-describedby="name-hint" autoComplete="nickname" />
        </Box>
        <Stack direction="column" gap="8">
          <Box as="button" type="button" onClick={()=>saveRef.current.focus()}>Focus save</Box>
          <Box as="button" type="submit" ref={saveRef}>Save profile</Box>
          <Box as="button" type="button" disabled>Unavailable action</Box>
        </Stack>
      </Grid>
      <p role="status">{message}</p>
    </Container>
  </FoundationProvider>;
}
createRoot(document.getElementById('react-root')).render(<LayoutFixture/>);
createApp({setup(){
  const enabled=ref(false);
  return ()=>h(VueFoundationProvider,{as:'section','aria-labelledby':'vue-title'},()=>[
    h('h2',{id:'vue-title'},'Vue foundation'),
    h('button',{type:'button','aria-pressed':enabled.value,onClick:()=>{enabled.value=!enabled.value;}},'Enable preview')
  ]);
}}).mount('#vue-root');
