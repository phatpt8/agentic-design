import {mountSettingsForm} from '../../src/patterns/settings-form/controller.js';

const root = document.querySelector('#settings-app');
const query = new URLSearchParams({profile:root.dataset.profile,workspace:root.dataset.workspace,scenario:root.dataset.scenario});
const endpoint = `/api/settings?${query}`;

async function request(options) {
  const response = await fetch(endpoint,{...options,headers:{'Content-Type':'application/json'},cache:'no-store'});
  let payload;
  try {payload = await response.json();} catch {throw new Error('The service response could not be read.');}
  if (!response.ok) {
    const error = new Error(typeof payload.message === 'string' ? payload.message : 'Settings request failed.');
    Object.assign(error,{status:response.status,code:payload.error,errors:payload.errors,certainty:payload.certainty});
    throw error;
  }
  if (payload.context?.profile !== root.dataset.profile || payload.context?.workspace !== root.dataset.workspace) {
    throw new Error('The response belongs to a different settings context.');
  }
  return payload;
}

function connect() {
  return mountSettingsForm(root,{
    load:({signal}) => request({signal}),
    save:(settings,{expectedVersion,signal}) => request({method:'PUT',body:JSON.stringify({settings,expectedVersion}),signal}),
  });
}
let controller = connect();
let navigationConfirmed = false;
const exampleForm = root.querySelector('#example-controls');
const confirmation = root.querySelector('#context-confirmation');
exampleForm.addEventListener('submit',event => {
  if (controller.isPending()) {
    event.preventDefault();
    root.querySelector('#feedback').textContent = 'Wait for the current operation to finish before changing examples.';
  } else if (!navigationConfirmed && controller.hasUnsavedChanges()) {
    event.preventDefault();confirmation.hidden = false;root.querySelector('#discard-and-open').focus();
  }
});
root.querySelector('#discard-and-open').addEventListener('click',() => {
  if (!controller.isPending()) {navigationConfirmed = true;exampleForm.requestSubmit();}
});
root.querySelector('#keep-current-example').addEventListener('click',() => {
  confirmation.hidden = true;root.querySelector('#open-example').focus();
});
window.addEventListener('pagehide',() => controller.destroy());
window.addEventListener('pageshow',event => {if (event.persisted) {navigationConfirmed = false;confirmation.hidden = true;controller = connect();}});
