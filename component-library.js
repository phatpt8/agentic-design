(() => {
  const {pickerState, beginCopy, isCurrentCopy}=globalThis.AgenticLibraryState;
  // Reuse Studio's validated saved palette on this separate page.
  try {
    const saved=localStorage.getItem('agentic-foundations');
    if (saved !== null) {
      const values=globalThis.AgenticTokens.normalize(JSON.parse(saved));
      for (const [property,key] of [['accent','accent'],['source-surface','surface'],['source-text','text'],['source-muted','muted']]) {
        document.documentElement.style.setProperty(`--studio-${property}`, values[key]);
      }
    }
  } catch { /* The documented default palette remains usable. */ }
  const form=document.querySelector('#component-picker');
  const category=document.querySelector('#component-category');
  const choice=document.querySelector('#component-choice');
  const status=document.querySelector('#component-picker-status');
  const submit=form.querySelector('button');
  function updateOptions() {
    const state=pickerState(category.value,choice.value,[...choice.options].map(option=>({value:option.value,category:option.dataset.category})));
    for (const option of choice.options) {
      if (!option.value) continue;
      const visible=option.dataset.category===category.value;
      option.hidden=!visible; option.disabled=!visible;
    }
    choice.value=state.choice;
    choice.disabled=!state.available;
    submit.disabled=!state.canSubmit;
    status.textContent=state.noComponents ? 'No components documented in this category yet.' : '';
    return state;
  }
  category.addEventListener('change',()=>{choice.value='';updateOptions();});
  choice.addEventListener('change',updateOptions);
  form.addEventListener('submit',event=>{event.preventDefault();const state=updateOptions();if(state.canSubmit) window.location.assign(state.choice);});
  updateOptions(); form.hidden=false;
  let copyState={revision:0,target:''};
  for (const copy of document.querySelectorAll('#copy-component-prompt, .copy-component-code')) {
    copy.hidden=false;
    copy.closest('.component-code')?.classList.add('has-copy');
    copy.addEventListener('click',async()=>{
      const targetId=copy.dataset.copyTarget || 'component-prompt';
      const target=document.getElementById(targetId);
      const message=copy.id==='copy-component-prompt' ? document.querySelector('#copy-component-status') : copy.nextElementSibling;
      copyState=beginCopy(copyState,targetId);
      const attempt=copyState;
      message.textContent='';
      try {
        if(!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
        await navigator.clipboard.writeText(target.textContent);
        setTimeout(()=>{if(isCurrentCopy(copyState,attempt)) message.textContent='Copied.';},0);
      } catch {
        if(!isCurrentCopy(copyState,attempt)) return;
        const range=document.createRange();range.selectNodeContents(target);const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);
        setTimeout(()=>{if(isCurrentCopy(copyState,attempt)) message.textContent='Copy unavailable. The text is selected; use your browser copy command.';},0);
      }
    });
  }
})();
