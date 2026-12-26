import {validateSettings, sameSettings} from './model.js';

const fields = {displayName:'display-name',email:'email',notifications:'notifications'};
const copy = values => ({displayName:values.displayName,email:values.email,notifications:values.notifications});

/** DOM adapter. Data access is supplied by the consumer, not owned by the view. */
export function mountSettingsForm(root, {load, save}) {
  if (!root || typeof load !== 'function' || typeof save !== 'function') throw new TypeError('Supply a root, load, and save adapter.');
  const get = id => root.querySelector(`#${id}`);
  const form = get('settings-form');
  const inputs = Object.fromEntries(Object.entries(fields).map(([key,id]) => [key,get(id)]));
  const status = get('feedback');
  const summary = get('error-summary');
  const saveButton = get('save-settings');
  const reloadButton = get('reload-settings');
  const retryButton = get('retry-load');
  const confirmation = get('reload-confirmation');
  const progress = get('operation-progress');
  const read = () => ({displayName:inputs.displayName.value,email:inputs.email.value,notifications:inputs.notifications.checked});
  let baseline = {displayName:inputs.displayName.defaultValue,email:inputs.email.defaultValue,notifications:inputs.notifications.defaultChecked};
  let version = Number(root.dataset.version);
  let canSave = root.dataset.canSave === 'true';
  let phase = 'ready';
  let ready = root.dataset.kind !== 'ready';
  let forceDirty = ready && root.dataset.kind !== 'success';
  let blocked = root.dataset.kind === 'conflict' ? 'conflict' : null;
  let disposed = false;
  let sequence = 0;
  let pending;
  let errors = {};
  const cleanups = [];
  const dirty = () => forceDirty || !sameSettings(read(), baseline);
  const busy = () => phase === 'loading' || phase === 'saving';
  const on = (target, event, listener) => {target.addEventListener(event,listener);cleanups.push(() => target.removeEventListener(event,listener));};

  function renderState(nextPhase, message) {
    phase = nextPhase;
    root.dataset.phase = phase;
    form.setAttribute('aria-busy',String(busy()));
    get('settings-fields').disabled = busy() || !canSave || !ready;
    saveButton.disabled = !canSave || !ready;
    saveButton.setAttribute('aria-disabled',String(busy() || !canSave || !ready || Boolean(blocked)));
    reloadButton.hidden = !ready;
    reloadButton.disabled = busy();
    retryButton.hidden = ready || phase !== 'load-error';
    retryButton.disabled = busy();
    progress.hidden = !busy();
    progress.setAttribute('aria-label',phase === 'saving' ? 'Saving settings' : 'Loading settings');
    get('permission-note').hidden = canSave;
    get('settings-version').textContent = `Revision ${version}`;
    if (message !== undefined) status.textContent = message;
  }

  function showErrors(nextErrors, focus = false) {
    errors = {};
    const list = summary.querySelector('ul');
    list.replaceChildren();
    for (const [key,id] of Object.entries(fields)) {
      const message = typeof nextErrors?.[key] === 'string' ? nextErrors[key] : '';
      if (message) errors[key] = message;
      const error = get(`${id}-error`);
      error.textContent = message;
      error.hidden = !message;
      inputs[key].setAttribute('aria-describedby',`${id}-hint${message ? ` ${id}-error` : ''}`);
      if (message) {
        inputs[key].setAttribute('aria-invalid','true');
        const item = document.createElement('li');
        const link = document.createElement('a');
        link.href = `#${id}`;
        link.textContent = message;
        item.append(link);list.append(item);
      } else inputs[key].removeAttribute('aria-invalid');
    }
    const formError = typeof nextErrors?.form === 'string' ? nextErrors.form : '';
    get('form-error').textContent = formError;
    if (formError) errors.form = formError;
    summary.hidden = !Object.keys(errors).length;
    if (focus && !summary.hidden) summary.focus();
  }

  function checkedPayload(payload) {
    const checked = validateSettings(payload?.settings);
    if (Object.keys(checked.errors).length || !Number.isSafeInteger(payload?.version) || payload.version < 1 || typeof payload?.canSave !== 'boolean') {
      throw new Error('The service returned invalid settings.');
    }
    return checked.values;
  }

  function applyPayload(payload, {preserveDraft = false} = {}) {
    const values = checkedPayload(payload);
    const draft = preserveDraft ? read() : null;
    version = payload.version;
    canSave = payload.canSave;
    baseline = copy(values);
    if (!preserveDraft) {
      for (const key of ['displayName','email']) inputs[key].value = values[key];
      inputs.notifications.checked = values.notifications;
      forceDirty = false;
    }
    for (const key of ['displayName','email']) inputs[key].defaultValue = values[key];
    inputs.notifications.defaultChecked = values.notifications;
    if (draft) {
      inputs.displayName.value = draft.displayName;inputs.email.value = draft.email;inputs.notifications.checked = draft.notifications;
    }
    form.elements.namedItem('expectedVersion').value = String(version);
    root.dataset.version = String(version);
    root.dataset.canSave = String(canSave);
    ready = true;
  }

  async function reload() {
    if (disposed || busy()) return;
    confirmation.hidden = true;
    const before = phase;
    const active = root.ownerDocument.activeElement;
    const focusAfter = active === retryButton ? inputs.displayName : [reloadButton,get('discard-and-reload')].includes(active) ? reloadButton : null;
    const preserveInitialDraft = !ready && dirty();
    const initialVersion = version;
    pending?.abort();pending = new AbortController();const ticket = ++sequence;
    renderState('loading','Loading settings…');
    try {
      const payload = await load({signal:pending.signal});
      if (disposed || ticket !== sequence) return;
      checkedPayload(payload);
      if (preserveInitialDraft && payload.version !== initialVersion) {
        ready = true;canSave = payload.canSave;blocked = 'conflict';forceDirty = true;
        renderState('conflict','Settings changed while you were editing. Reload the current settings before saving.');
        return;
      }
      applyPayload(payload,{preserveDraft:preserveInitialDraft});
      blocked = null;
      showErrors({});
      renderState(canSave ? 'ready' : 'read-only',canSave ? 'Settings loaded.' : 'You do not have permission to change these settings.');
      if (focusAfter && !focusAfter.disabled) focusAfter.focus();
    } catch (error) {
      if (disposed || ticket !== sequence) return;
      renderState(ready ? before : 'load-error',ready ? 'Could not reload settings. Your current values are unchanged. Try again.' : 'Could not load settings. Try again.');
    }
  }

  async function submit(event) {
    event.preventDefault();
    if (disposed || busy() || !ready || !canSave || blocked) return;
    const validated = validateSettings(read());
    showErrors(validated.errors,true);
    if (Object.keys(validated.errors).length) {
      renderState('validation','Check the highlighted fields. Your changes have not been saved.');
      return;
    }
    pending?.abort();pending = new AbortController();const ticket = ++sequence;
    renderState('saving','Saving settings…');
    try {
      const payload = await save(copy(validated.values),{expectedVersion:version,signal:pending.signal});
      if (disposed || ticket !== sequence) return;
      applyPayload(payload);blocked = null;
      showErrors({});renderState('saved','Settings saved.');
    } catch (error) {
      if (disposed || ticket !== sequence) return;
      forceDirty = true;
      if (!error || typeof error !== 'object') error = {};
      if (error.status === 422) {
        showErrors(error.errors || {},true);
        if (!Object.keys(errors).length) showErrors({form:'Check the submitted settings.'},true);
        renderState('validation','Check the highlighted fields. Your changes have not been saved.');
      } else if (error.status === 403) {
        canSave = false;root.dataset.canSave = 'false';
        renderState('read-only','You do not have permission to change these settings. Your edits are still shown.');
        get('permission-note').tabIndex = -1;get('permission-note').focus();
      } else if (error.status === 409) {
        blocked = 'conflict';
        renderState('conflict','These settings changed on the service. Your edits are still shown. Reload the current settings before saving.');
      } else if (error.certainty === 'not-applied') {
        renderState('save-error','Could not save settings. Your edits are still here. Try saving again.');
      } else {
        blocked = 'unknown';
        renderState('save-unknown','Could not confirm whether your save completed. Your edits are still shown. Reload to reconcile before saving again.');
      }
    }
  }

  on(form,'submit',submit);
  on(form,'input',() => {
    if (disposed || busy()) return;
    if (Object.keys(errors).length) showErrors(validateSettings(read()).errors);
    if (!blocked && phase !== 'editing') renderState('editing','Unsaved changes.');
  });
  on(summary,'click',event => {
    const link = event.target.closest('a[href^="#"]');
    if (link) {event.preventDefault();get(link.hash.slice(1))?.focus();}
  });
  on(reloadButton,'click',() => {
    if (disposed || busy()) return;
    if (dirty()) {confirmation.hidden = false;get('discard-and-reload').focus();}
    else void reload();
  });
  on(get('discard-and-reload'),'click',() => void reload());
  on(get('keep-editing'),'click',() => {confirmation.hidden = true;reloadButton.focus();});
  on(retryButton,'click',() => void reload());

  if (root.dataset.kind === 'ready') void reload();
  else renderState(root.dataset.kind,status.textContent);
  return {hasUnsavedChanges:dirty,isPending:busy,destroy(){if (disposed) return;disposed = true;sequence++;pending?.abort();for (const cleanup of cleanups) cleanup();}};
}
