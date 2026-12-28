(() => {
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
    let available=0;
    for (const option of choice.options) {
      if (!option.value) continue;
      const visible=option.dataset.category===category.value;
      option.hidden=!visible; option.disabled=!visible;
      if (visible) available++;
    }
    if (choice.selectedOptions[0]?.disabled) choice.value='';
    choice.disabled=!available;
    submit.disabled=!available || !choice.value;
    status.textContent=category.value && !available ? 'No components documented in this category yet.' : '';
  }
  category.addEventListener('change',()=>{choice.value='';updateOptions();});
  choice.addEventListener('change',updateOptions);
  form.addEventListener('submit',event=>{event.preventDefault();if(choice.value) window.location.assign(choice.value);});
  updateOptions(); form.hidden=false;
  const revisions=new WeakMap();
  for (const copy of document.querySelectorAll('#copy-component-prompt, .copy-component-code')) {
    copy.hidden=false;
    copy.closest('.component-code')?.classList.add('has-copy');
    copy.addEventListener('click',async()=>{
      const target=document.getElementById(copy.dataset.copyTarget || 'component-prompt');
      const message=copy.id==='copy-component-prompt' ? document.querySelector('#copy-component-status') : copy.nextElementSibling;
      const attempt=(revisions.get(copy) || 0)+1; revisions.set(copy,attempt);
      message.textContent='';
      try {
        if(!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
        await navigator.clipboard.writeText(target.textContent);
        setTimeout(()=>{if(revisions.get(copy)===attempt) message.textContent='Copied.';},0);
      } catch {
        if(revisions.get(copy)!==attempt) return;
        const range=document.createRange();range.selectNodeContents(target);const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);
        setTimeout(()=>{if(revisions.get(copy)===attempt) message.textContent='Copy unavailable. The text is selected; use your browser copy command.';},0);
      }
    });
  }
})();
