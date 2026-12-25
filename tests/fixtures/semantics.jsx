import React, {useState} from 'react';
import {createRoot} from 'react-dom/client';
import {createApp,h,ref} from 'vue';
import {Box,Container,Grid,Stack} from '../../dist/layout/index.js';
import {FoundationProvider} from '../../src/react.js';
import {FoundationProvider as VueFoundationProvider} from '../../src/vue.js';

function SemanticReact() {
  const [result,setResult]=useState('');
  const [locked,setLocked]=useState(true);
  return <FoundationProvider as="section" aria-labelledby="react-semantics-title">
    <h2 id="react-semantics-title">React semantic contracts</h2>
    <Container as="form" id="react-profile" aria-label="Semantic profile" onSubmit={event=>{
      event.preventDefault();const data=new FormData(event.currentTarget);
      setResult(`${data.get('displayName')}; alerts ${data.has('alerts') ? 'on' : 'off'}`);
    }}>
      <Grid columns={{xs:1,md:2}}>
        <Box padding="8">
          <label htmlFor="semantic-name">Display name</label>
          <p id="semantic-name-hint">Use a recognizable name.</p>
          <input id="semantic-name" name="displayName" type="text" defaultValue="Initial name" aria-describedby="semantic-name-hint" />
        </Box>
        <Stack>
          <label><Box as="input" name="alerts" type="checkbox" defaultChecked /> Email alerts</label>
          <Box as="fieldset" disabled>
            <legend>Unavailable options</legend>
            <label htmlFor="disabled-note">Disabled note</label>
            <input id="disabled-note" name="disabledNote" type="text" defaultValue="Do not submit" />
          </Box>
          <Box as="button" type="submit">Save semantic profile</Box>
        </Stack>
      </Grid>
    </Container>
    <p role="status" id="semantic-result">{result}</p>
    <Stack as="ol" id="semantic-order" direction={{xs:'column',md:'row'}}>
      <li>First step</li><li>Second step</li>
    </Stack>
    {[Box,Container,Grid,Stack].map((Primitive,index)=><Primitive key={index} id={`hidden-${index}`} hidden {...(index===0 ? {display:{xs:'flex',md:'inline-flex'}} : {})}>
      <button type="button">Hidden action {index}</button>
    </Primitive>)}
    <button type="button" onClick={()=>setLocked(false)}>Enable protected actions</button>
    <Stack id="inert-stack" inert={locked}><button type="button" onClick={()=>setResult('Protected action activated')}>Inert action</button></Stack>
    <Box aria-hidden="true"><p>Decorative sample text</p></Box>
    <Box id="referenced-hidden-name" hidden>Archive project</Box>
    <Box as="button" type="button" aria-labelledby="referenced-hidden-name"><span aria-hidden="true">×</span></Box>
    <Box id="until-found-box" hidden="Until-Found">Findable Box content</Box>
    <div id="until-found-native" hidden="Until-Found">Findable native content</div>
    {['horizontal-tb','vertical-rl'].map(writingMode=><Box key={writingMode} id={`logical-${writingMode}`} paddingInline="4" paddingBlock="16" style={{writingMode}}>
      Logical padding
    </Box>)}
  </FoundationProvider>;
}
createRoot(document.getElementById('react-root')).render(<SemanticReact/>);

createApp({setup(){
  const selected=ref(false),message=ref(''),nickname=ref('Initial nickname');
  return ()=>h(VueFoundationProvider,{as:'form','aria-label':'Vue semantic profile',onSubmit:event=>{event.preventDefault();message.value=new FormData(event.currentTarget).get('nickname');}},()=>[
    h('h2','Vue semantic contracts'),
    h('label',{for:'vue-nickname'},'Nickname'),
    h('p',{id:'vue-nickname-hint'},'Use a short name.'),
    h('input',{id:'vue-nickname',name:'nickname',type:'text','aria-describedby':'vue-nickname-hint',value:nickname.value,onInput:event=>{nickname.value=event.target.value;}}),
    h('label',[h('input',{type:'checkbox',name:'preview',checked:selected.value,onChange:event=>{selected.value=event.target.checked;}}),'Preview enabled']),
    h('button',{type:'submit'},'Save Vue profile'),
    h('p',{role:'status',id:'vue-semantic-result'},message.value),
    h(VueFoundationProvider,{hidden:true},()=>h('button',{type:'button'},'Hidden Vue action')),
    h(VueFoundationProvider,{inert:true},()=>h('button',{type:'button'},'Inert Vue action'))
  ]);
}}).mount('#vue-root');
