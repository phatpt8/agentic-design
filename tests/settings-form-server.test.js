import assert from 'node:assert/strict';
import {before, after, test} from 'node:test';
import {once} from 'node:events';
import {createSettingsServer} from '../scripts/settings-form-server.js';
import {assertValidHtml} from './html-validation.js';

let server;
let base;
before(async () => {
  server = createSettingsServer({latency: 0});
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  base = `http://127.0.0.1:${server.address().port}`;
});
after(async () => {
  server.closeIdleConnections();
  await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
});

function client() {
  let cookie = '';
  return async (path, options = {}) => {
    const response = await fetch(`${base}${path}`, {...options, headers: {...(cookie ? {Cookie: cookie} : {}), ...options.headers}, redirect: options.redirect || 'manual'});
    if (response.headers.get('set-cookie')) cookie = response.headers.get('set-cookie').split(';', 1)[0];
    assert.equal(response.headers.get('cache-control'), 'no-store');
    return response;
  };
}
const route = (query = '') => `/api/settings${query ? `?${query}` : ''}`;
const put = (call, settings, expectedVersion, query = '') => call(route(query), {
  method: 'PUT', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({settings, expectedVersion}),
});
async function snapshot(call, query = '') {
  const response = await call(route(query));
  assert.equal(response.status, 200);
  return response.json();
}
async function html(response) {
  const output = await response.text();
  await assertValidHtml(output, 'settings-response.html');
  return output;
}
function form(settings, options = {}) {
  const data = new URLSearchParams({profile: 'startup', workspace: 'alpha', scenario: 'success', expectedVersion: '1', displayName: settings.displayName, email: settings.email, ...options});
  if (settings.notifications) data.set('notifications', 'on');
  return data;
}
const post = (call, data) => call('/settings', {method: 'POST', headers: {'Content-Type': 'application/x-www-form-urlencoded'}, body: data});

test('settings demo renders valid native forms and saves canonical settings with versioned reload', async () => {
  const call = client();
  const page = await call('/');
  assert.equal(page.status, 200);
  const output = await html(page);
  assert.match(output, /name="displayName"/);
  assert.match(output, /name="email"/);
  assert.match(output, /name="expectedVersion"/);
  const first = await snapshot(call);
  assert.equal(first.version, 1);
  assert.deepEqual(first.context, {profile: 'startup', workspace: 'alpha'});
  const saved = await put(call, {...first.settings, displayName: '  Morgan Example  ', notifications: false}, first.version);
  assert.equal(saved.status, 200);
  const result = await saved.json();
  assert.equal(result.settings.displayName, 'Morgan Example');
  assert.equal(result.settings.notifications, false);
  assert.equal(result.version, 2);
  assert.deepEqual(await snapshot(call), result);
});

test('server validates fields, unsupported settings, and payloads before mutation', async () => {
  const call = client();
  const first = await snapshot(call);
  const invalid = await put(call, {displayName: '', email: 'not-an-email', notifications: 'yes'}, first.version);
  assert.equal(invalid.status, 422);
  const details = await invalid.json();
  assert.equal(details.error, 'validation_failed');
  assert.equal(details.certainty, 'not-applied');
  assert.ok(details.errors.displayName);
  assert.ok(details.errors.email);
  assert.ok(details.errors.notifications);
  const extra = await put(call, {...first.settings, tenant: 'beta'}, first.version);
  assert.equal(extra.status, 422);
  assert.equal((await snapshot(call)).version, first.version);
  const malformed = await call(route(), {method: 'PUT', headers: {'Content-Type': 'application/json'}, body: '{'});
  assert.equal(malformed.status, 400);
  const envelope = await call(route(), {method: 'PUT', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({settings: first.settings, expectedVersion: 1, workspace: 'beta'})});
  assert.equal(envelope.status, 400);
  const noVersion = await put(call, first.settings, undefined);
  assert.equal(noVersion.status, 400);
});

test('load and save failures are deterministic, do not erase data, and permit explicit retry', async () => {
  const call = client();
  const initialLoad = await call(route('scenario=load-error'));
  assert.equal(initialLoad.status, 503);
  assert.equal((await initialLoad.json()).error, 'load_failed');
  const first = await snapshot(call, 'scenario=load-error');
  const draft = {...first.settings, displayName: 'Retained draft'};
  const failed = await put(call, draft, first.version, 'scenario=save-error');
  assert.equal(failed.status, 503);
  assert.deepEqual(await failed.json(), {error: 'save_failed', message: 'Settings could not be saved. Your edits are retained; try again.', certainty: 'not-applied'});
  assert.deepEqual((await snapshot(call)).settings, first.settings);
  const retry = await put(call, draft, first.version, 'scenario=save-error');
  assert.equal(retry.status, 200);
  assert.equal((await retry.json()).settings.displayName, draft.displayName);
});

test('enterprise conflict never overwrites newer data, including repeated stale saves', async () => {
  const call = client();
  const query = 'profile=enterprise&workspace=alpha&scenario=conflict';
  const first = await snapshot(call, query);
  const attempted = {...first.settings, displayName: 'My unsaved draft'};
  const conflict = await put(call, attempted, first.version, query);
  assert.equal(conflict.status, 409);
  assert.equal((await conflict.json()).error, 'version_conflict');
  const staleRetry = await put(call, attempted, first.version, query);
  assert.equal(staleRetry.status, 409);
  const current = await snapshot(call, query);
  assert.equal(current.version, first.version + 1);
  assert.equal(current.settings.displayName, 'Updated by another editor');
  const reviewedSave = await put(call, {...current.settings, displayName: 'Reviewed change'}, current.version, query);
  assert.equal(reviewedSave.status, 200);
});

test('workspace and browser-session data are isolated; denied writes are enforced server-side', async () => {
  const call = client();
  const alphaQuery = 'profile=enterprise&workspace=alpha';
  const betaQuery = 'profile=enterprise&workspace=beta';
  const alpha = await snapshot(call, alphaQuery);
  const beta = await snapshot(call, betaQuery);
  const saved = await put(call, {...alpha.settings, displayName: 'Alpha only'}, alpha.version, alphaQuery);
  assert.equal(saved.status, 200);
  assert.deepEqual(await snapshot(call, betaQuery), beta);
  const otherClient = client();
  assert.deepEqual((await snapshot(otherClient, alphaQuery)).settings, alpha.settings);
  const forbiddenQuery = 'profile=enterprise&workspace=alpha&scenario=forbidden';
  const readonly = await snapshot(call, forbiddenQuery);
  assert.equal(readonly.canSave, false);
  const denied = await put(call, {...readonly.settings, displayName: 'Unauthorized'}, readonly.version, forbiddenQuery);
  assert.equal(denied.status, 403);
  assert.equal((await denied.json()).error, 'permission_denied');
  assert.equal((await snapshot(call, alphaQuery)).settings.displayName, 'Alpha only');
});

test('native POST validates and escapes submitted data; success uses POST/redirect/GET', async () => {
  const call = client();
  const first = await snapshot(call);
  const hostile = '<img src=x onerror=alert(1)>';
  const invalid = await post(call, form({...first.settings, displayName: hostile, email: 'invalid'}));
  assert.equal(invalid.status, 422);
  const output = await html(invalid);
  assert.ok(output.includes('&lt;img'));
  assert.ok(!output.includes('<img src=x'));
  assert.match(output, /value="invalid"/);
  const success = await post(call, form({...first.settings, displayName: 'Native saved', notifications: false}));
  assert.equal(success.status, 303);
  assert.match(success.headers.get('location'), /^\/\?/);
  const page = await call(success.headers.get('location'));
  const savedHtml = await html(page);
  assert.match(savedHtml, /Settings saved\./);
  assert.match(savedHtml, /Native saved/);
  assert.equal((await snapshot(call)).settings.notifications, false);
});

test('native failures preserve drafts and stale revisions; forbidden POST cannot mutate', async () => {
  const call = client();
  const query = 'profile=enterprise&workspace=alpha&scenario=conflict';
  const first = await snapshot(call, query);
  const draft = {...first.settings, displayName: 'My native draft'};
  const data = form(draft, {profile: 'enterprise', scenario: 'conflict'});
  const failure = await post(call, data);
  assert.equal(failure.status, 409);
  const output = await html(failure);
  assert.match(output, /My native draft/);
  assert.match(output, /name="expectedVersion"[^>]*value="1"/);
  const second = await post(call, data);
  assert.equal(second.status, 409);
  const forbidden = await post(call, form(draft, {profile: 'enterprise', scenario: 'forbidden'}));
  assert.equal(forbidden.status, 403);
  await html(forbidden);
  assert.equal((await snapshot(call, query)).settings.displayName, 'Updated by another editor');
});

test('protocol boundaries reject foreign origins, oversized requests, invalid contexts, and unsupported media', async () => {
  const call = client();
  const first = await snapshot(call);
  const foreign = await call(route(), {method: 'PUT', headers: {'Content-Type': 'application/json', Origin: 'https://example.net'}, body: JSON.stringify({settings: first.settings, expectedVersion: 1})});
  assert.equal(foreign.status, 403);
  const foreignPost = await call('/settings', {method: 'POST', headers: {'Content-Type': 'application/x-www-form-urlencoded', Origin: 'null'}, body: form(first.settings)});
  assert.equal(foreignPost.status, 403);
  const large = await call(route(), {method: 'PUT', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({settings: {...first.settings, displayName: 'x'.repeat(9000)}, expectedVersion: 1})});
  assert.equal(large.status, 413);
  const media = await call(route(), {method: 'PUT', headers: {'Content-Type': 'text/plain'}, body: '{}'});
  assert.equal(media.status, 415);
  assert.equal((await call(route('workspace=unknown'))).status, 400);
  assert.equal((await call(route('profile=enterprise&profile=startup'))).status, 400);
  assert.equal((await call('/../../package.json')).status, 404);
  assert.equal((await snapshot(call)).version, 1);
});
