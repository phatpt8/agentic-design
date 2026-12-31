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
  const demo=document.querySelector('#canvas-demo');
  if (demo) {
    try {
    const context=demo.getContext('2d');
    if (context) {
      context.fillStyle='#e7f2e9'; context.fillRect(0,0,320,160);
      context.fillStyle='#245c37';
      for (const [x,height] of [[35,40],[125,80],[215,120]]) context.fillRect(x,150-height,50,height);
    }
    } catch { /* The adjacent description remains available. */ }
  }
  const form=document.querySelector('#component-picker');
  const choice=document.querySelector('#component-choice');
  choice.addEventListener('change',()=>{if(choice.value) window.location.assign(choice.value);});
  form.hidden=false;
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
