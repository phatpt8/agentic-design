const escape = value => String(value ?? '').replace(/[&<>"']/g, character => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]));
const labels = {displayName:'Display name',email:'Email address',notifications:'Email notifications'};
const ids = {displayName:'display-name',email:'email',notifications:'notifications'};
const options = (values, selected) => values.map(([value, label]) => `<option value="${escape(value)}"${value === selected ? ' selected' : ''}>${escape(label)}</option>`).join('');

/** Server-rendered native form: the same inputs also work without enhancement. */
export function renderSettingsPage({profile='startup',workspace='alpha',scenario='success',settings={displayName:'',email:'',notifications:false},version=1,canSave=true,errors={},message='',kind='ready'} = {}) {
  const hasErrors = Object.values(errors).some(Boolean);
  const describe = key => `${ids[key]}-hint${errors[key] ? ` ${ids[key]}-error` : ''}`;
  const fieldError = key => `<p class="field-error" id="${ids[key]}-error"${errors[key] ? '' : ' hidden'}>${escape(errors[key])}</p>`;
  const invalid = key => errors[key] ? ' aria-invalid="true"' : '';
  const feedback = message || (canSave ? 'Settings ready.' : 'You do not have permission to change these settings.');
  const workspaceName = workspace === 'beta' ? 'Beacon' : 'Atlas';
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light">
  <title>${hasErrors ? 'Check your settings' : 'Account settings'} · Agentic Design</title>
  <link rel="icon" href="data:,">
  <link rel="stylesheet" href="/examples/settings-form/styles.css">
</head>
<body>
  <header class="page-header"><a href="/">Agentic Design <span>Pattern reference</span></a><span class="demo-tag">Local demo · mock data</span></header>
  <main id="settings-app" data-profile="${escape(profile)}" data-workspace="${escape(workspace)}" data-scenario="${escape(scenario)}" data-version="${escape(version)}" data-can-save="${canSave ? 'true' : 'false'}" data-kind="${escape(kind)}">
    <div class="intro"><p class="eyebrow">Settings / Account</p><h1>Account settings</h1><p>Keep your profile and notification preferences up to date.</p></div>
    <div class="layout">
      <section class="settings-card" aria-labelledby="profile-title">
        <div class="card-heading"><div><p class="eyebrow">Your profile</p><h2 id="profile-title">Personal information</h2></div><span class="context-chip">${profile === 'enterprise' ? 'Enterprise' : 'Startup'}</span></div>
        <p id="context-summary">${profile === 'enterprise' ? `Workspace ${workspaceName} · explicit revision and permission checks` : 'Single-account settings · one feature owner'}</p>
        <p id="permission-note"${canSave ? ' hidden' : ''}>This account is read-only. The service also rejects attempts to save.</p>
        <section id="error-summary" class="error-summary" tabindex="-1" aria-labelledby="error-title"${hasErrors ? ' autofocus' : ' hidden'}>
          <h3 id="error-title">Check your settings</h3><p id="form-error">${escape(errors.form)}</p><ul>${Object.keys(labels).filter(key => errors[key]).map(key => `<li><a href="#${ids[key]}">${escape(errors[key])}</a></li>`).join('')}</ul>
        </section>
        <form id="settings-form" aria-label="Account settings" aria-busy="false" method="post" action="/settings" novalidate>
          <input type="hidden" name="profile" value="${escape(profile)}"><input type="hidden" name="workspace" value="${escape(workspace)}"><input type="hidden" name="scenario" value="${escape(scenario)}"><input type="hidden" name="expectedVersion" value="${escape(version)}">
          <fieldset id="settings-fields"${canSave ? '' : ' disabled'}><legend class="visually-hidden">Profile details</legend>
            <div class="field"><label for="display-name">Display name</label><p class="hint" id="display-name-hint">Required. Use 1–80 characters on one line.</p><input id="display-name" name="displayName" type="text" autocomplete="name" required value="${escape(settings.displayName)}" aria-describedby="${describe('displayName')}"${invalid('displayName')}>${fieldError('displayName')}</div>
            <div class="field"><label for="email">Email address</label><p class="hint" id="email-hint">Required. For example, alex@example.com.</p><input id="email" name="email" type="email" autocomplete="email" required value="${escape(settings.email)}" aria-describedby="${describe('email')}"${invalid('email')}>${fieldError('email')}</div>
            <div class="checkbox-field"><input id="notifications" name="notifications" type="checkbox" value="on"${settings.notifications ? ' checked' : ''} aria-describedby="${describe('notifications')}"${invalid('notifications')}><div><label for="notifications">Email notifications</label><p class="hint" id="notifications-hint">Receive updates about your account. This demo sends no email.</p>${fieldError('notifications')}</div></div>
          </fieldset>
          <div class="actions"><button class="primary" id="save-settings" type="submit"${canSave ? '' : ' disabled'}>Save changes</button><button id="reload-settings" type="button" hidden>Reload settings</button></div>
        </form>
        <div class="feedback-row"><p id="feedback" role="status">${escape(feedback)}</p><progress id="operation-progress" aria-label="Loading settings" hidden></progress></div>
        <button id="retry-load" type="button" hidden>Retry loading</button>
        <div id="reload-confirmation" class="confirmation" hidden><p>Reloading replaces your unsaved edits with the current saved settings.</p><button id="discard-and-reload" type="button">Discard edits and reload</button><button id="keep-editing" type="button">Keep editing</button></div>
        <p id="settings-version" class="revision">Revision ${escape(version)}</p>
        <noscript><p class="notice">JavaScript is off. Submit this native form to validate and save through the local server. Saving navigates to its response; reload the page to retrieve current values.</p></noscript>
      </section>
      <aside class="context-card" aria-labelledby="adaptation-title"><p class="eyebrow">One shared contract</p><h2 id="adaptation-title">${profile === 'enterprise' ? 'Enterprise adaptation' : 'Startup adaptation'}</h2><p>${profile === 'enterprise' ? 'The same form, with workspace-scoped demo data, permission denial, and stale-revision recovery. Production authentication and authorization remain service responsibilities.' : 'A small feature, native controls, and a single data adapter. Keep ownership simple without removing validation or recovery.'}</p><p>Values live only in this server’s memory, scoped to your demo browser session. Restarting it clears them. There is no real account, tenant authorization, or production backend.</p>
        <details><summary>Try another scenario</summary><form id="example-controls" method="get" action="/"><fieldset><legend>Example controls (mock data only)</legend><label for="example-profile">Example profile</label><select id="example-profile" name="profile">${options([['startup','Startup'],['enterprise','Enterprise']],profile)}</select><label for="example-workspace">Demo workspace</label><select id="example-workspace" name="workspace">${options([['alpha','Atlas'],['beta','Beacon']],workspace)}</select><label for="example-scenario">Simulation</label><select id="example-scenario" name="scenario">${options([['success','Successful save'],['load-error','First API load fails'],['save-error','First save fails'],['conflict','Another editor changes settings'],['forbidden','Read-only permission']],scenario)}</select><button id="open-example" type="submit">Open example</button><p class="hint">Opening another example replaces this page. Save or discard your edits first.</p></fieldset></form><div id="context-confirmation" class="confirmation" hidden><p>Your unsaved draft will be discarded. A save with an unknown outcome may already have completed.</p><button id="discard-and-open" type="button">Discard edits and open example</button><button id="keep-current-example" type="button">Keep current example</button></div></details>
      </aside>
    </div>
  </main>
  <footer>Technology-independent behavior · Native web reference</footer>
  <script type="module" src="/examples/settings-form/app.js"></script>
</body>
</html>`;
}
