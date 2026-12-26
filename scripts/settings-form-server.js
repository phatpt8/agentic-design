import http from 'node:http';
import {randomUUID} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import {validateSettings} from '../src/patterns/settings-form/model.js';
import {renderSettingsPage} from '../src/patterns/settings-form/render.js';

const profiles = new Set(['startup', 'enterprise']);
const workspaces = new Set(['alpha', 'beta']);
const scenarios = new Set(['success', 'load-error', 'save-error', 'conflict', 'forbidden']);
const maxBodyBytes = 8192;
const publicCodes = {validation: 'validation_failed', 'load-error': 'load_failed', 'save-error': 'save_failed', conflict: 'version_conflict', forbidden: 'permission_denied'};
const cookieName = 'ad_settings_demo';
const root = new URL('../', import.meta.url);
const staticFiles = new Map([
  ['/examples/settings-form/app.js', ['examples/settings-form/app.js', 'text/javascript; charset=utf-8']],
  ['/examples/settings-form/styles.css', ['examples/settings-form/styles.css', 'text/css; charset=utf-8']],
  ['/src/patterns/settings-form/controller.js', ['src/patterns/settings-form/controller.js', 'text/javascript; charset=utf-8']],
  ['/src/patterns/settings-form/model.js', ['src/patterns/settings-form/model.js', 'text/javascript; charset=utf-8']],
]);

class RequestError extends Error {
  constructor(status, code, message, errors = {}) {
    super(message);
    this.status = status;
    this.code = code;
    this.errors = errors;
  }
}

function contextFrom(params) {
  const allowed = new Set(['profile', 'workspace', 'scenario']);
  for (const key of params.keys()) {
    if (!allowed.has(key) || params.getAll(key).length !== 1) {
      throw new RequestError(400, 'invalid-context', 'Choose one supported demo profile, workspace, and scenario.');
    }
  }
  const context = {
    profile: params.get('profile') || 'startup',
    workspace: params.get('workspace') || 'alpha',
    scenario: params.get('scenario') || 'success',
  };
  if (!profiles.has(context.profile) || !workspaces.has(context.workspace) || !scenarios.has(context.scenario)) {
    throw new RequestError(400, 'invalid-context', 'Choose a supported demo profile, workspace, and scenario.');
  }
  return context;
}

function json(res, status, value) {
  res.writeHead(status, {'Content-Type': 'application/json; charset=utf-8'});
  res.end(JSON.stringify(value));
}

async function body(req, type) {
  if ((req.headers['content-type'] || '').split(';', 1)[0].trim().toLowerCase() !== type) {
    throw new RequestError(415, 'unsupported-media-type', `Use ${type} for this request.`);
  }
  const chunks = [];
  let length = 0;
  for await (const chunk of req) {
    length += chunk.length;
    if (length <= maxBodyBytes) chunks.push(chunk);
  }
  if (length > maxBodyBytes) throw new RequestError(413, 'request-too-large', 'The submitted settings are too large.');
  return Buffer.concat(chunks).toString('utf8');
}

function expectedVersion(value) {
  if (!Number.isSafeInteger(value) || value < 1) {
    throw new RequestError(400, 'invalid-version', 'Load the current settings before saving.');
  }
  return value;
}

function initialSettings(workspace) {
  return workspace === 'beta'
    ? {displayName: 'Taylor Chen', email: 'taylor@example.com', notifications: false}
    : {displayName: 'Alex Morgan', email: 'alex@example.com', notifications: true};
}

/** A loopback-only deterministic demo, not an authentication or persistence service. */
export function createSettingsServer({latency = 160} = {}) {
  const sessions = new Map();
  const sessionLifetime = 60 * 60 * 1000;
  const pause = () => new Promise(resolvePause => setTimeout(resolvePause, latency));

  function sessionFor(req, res) {
    const cookie = (req.headers.cookie || '').split(';').map(part => part.trim()).find(part => part.startsWith(`${cookieName}=`));
    const id = cookie?.slice(cookieName.length + 1);
    let session = id && sessions.get(id);
    if (session && session.expires > Date.now()) {
      session.expires = Date.now() + sessionLifetime;
      return session;
    }
    if (id) sessions.delete(id);
    // Bound this disposable demo's memory without reusing a caller-supplied ID.
    for (const [key, value] of sessions) if (value.expires <= Date.now()) sessions.delete(key);
    while (sessions.size >= 256) sessions.delete(sessions.keys().next().value);
    const nextId = randomUUID();
    session = {expires: Date.now() + sessionLifetime, records: new Map(), flash: new Map()};
    sessions.set(nextId, session);
    res.setHeader('Set-Cookie', `${cookieName}=${nextId}; HttpOnly; SameSite=Lax; Path=/`);
    return session;
  }

  function recordFor(session, context) {
    const key = `${context.profile}:${context.workspace}`;
    if (!session.records.has(key)) {
      session.records.set(key, {settings: initialSettings(context.workspace), version: 1, faults: new Set()});
    }
    return session.records.get(key);
  }

  function snapshot(record, context) {
    return {
      settings: {...record.settings},
      version: record.version,
      canSave: context.scenario !== 'forbidden',
      context: {profile: context.profile, workspace: context.workspace},
    };
  }

  function save(record, context, settings, version) {
    if (context.scenario === 'forbidden') {
      throw new RequestError(403, 'forbidden', 'You do not have permission to save settings in this demo context.');
    }
    const checkedVersion = expectedVersion(version);
    const {values, errors} = validateSettings(settings);
    if (Object.keys(errors).length) throw new RequestError(422, 'validation', 'Check the highlighted settings.', errors);
    if (checkedVersion !== record.version) {
      throw new RequestError(409, 'conflict', 'These settings changed on the server. Review the current settings before saving again.');
    }
    if (context.scenario === 'conflict' && !record.faults.has('conflict')) {
      record.faults.add('conflict');
      record.settings = {...record.settings, displayName: 'Updated by another editor'};
      record.version += 1;
      throw new RequestError(409, 'conflict', 'These settings changed on the server. Review the current settings before saving again.');
    }
    if (context.scenario === 'save-error' && !record.faults.has('save-error')) {
      record.faults.add('save-error');
      throw new RequestError(503, 'save-error', 'Settings could not be saved. Your edits are retained; try again.');
    }
    record.settings = {...values};
    record.version += 1;
    return snapshot(record, context);
  }

  function checkOrigin(req) {
    if (!req.headers.origin) return; // Local non-browser clients remain usable.
    const port = String(server.address().port);
    if (req.headers.origin !== `http://127.0.0.1:${port}` && req.headers.origin !== `http://localhost:${port}`) {
      throw new RequestError(403, 'invalid-origin', 'This demo accepts writes only from its own origin.');
    }
  }

  function html(res, status, context, record, extras = {}) {
    const output = renderSettingsPage({...context, ...snapshot(record, context), ...extras});
    res.writeHead(status, {'Content-Type': 'text/html; charset=utf-8'});
    res.end(output);
  }

  const server = http.createServer(async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'same-origin');
    let path;
    try {
      const url = new URL(req.url, 'http://127.0.0.1');
      path = url.pathname;
      if (staticFiles.has(path)) {
        if (req.method !== 'GET') throw new RequestError(405, 'method-not-allowed', 'Use GET for this resource.');
        const [file, type] = staticFiles.get(path);
        const contents = await readFile(new URL(file, root));
        res.writeHead(200, {'Content-Type': type});
        res.end(contents);
        return;
      }
      if (path === '/' && req.method === 'GET') {
        const context = contextFrom(url.searchParams);
        const session = sessionFor(req, res);
        const record = recordFor(session, context);
        const key = `${context.profile}:${context.workspace}`;
        const message = session.flash.get(key) || '';
        session.flash.delete(key);
        html(res, 200, context, record, {message, kind: message ? 'success' : 'ready'});
        return;
      }
      if (path === '/api/settings') {
        const context = contextFrom(url.searchParams);
        const session = sessionFor(req, res);
        const record = recordFor(session, context);
        if (req.method === 'GET') {
          await pause();
          if (context.scenario === 'load-error' && !record.faults.has('load-error')) {
            record.faults.add('load-error');
            throw new RequestError(503, 'load-error', 'Settings could not be loaded. Try loading them again.');
          }
          json(res, 200, snapshot(record, context));
          return;
        }
        if (req.method === 'PUT') {
          checkOrigin(req);
          let input;
          try { input = JSON.parse(await body(req, 'application/json')); }
          catch (error) {
            if (error instanceof RequestError) throw error;
            throw new RequestError(400, 'invalid-json', 'Submit a valid settings document.');
          }
          if (!input || typeof input !== 'object' || Array.isArray(input) ||
            Object.keys(input).some(key => !['settings', 'expectedVersion'].includes(key))) {
            throw new RequestError(400, 'invalid-payload', 'Submit settings and their expected version only.');
          }
          await pause();
          json(res, 200, save(record, context, input.settings, input.expectedVersion));
          return;
        }
        res.setHeader('Allow', 'GET, PUT');
        throw new RequestError(405, 'method-not-allowed', 'Use GET or PUT for settings.');
      }
      if (path === '/settings' && req.method === 'POST') {
        checkOrigin(req);
        const params = new URLSearchParams(await body(req, 'application/x-www-form-urlencoded'));
        const allowed = new Set(['profile', 'workspace', 'scenario', 'expectedVersion', 'displayName', 'email', 'notifications']);
        for (const key of params.keys()) {
          if (!allowed.has(key) || params.getAll(key).length !== 1) {
            throw new RequestError(400, 'invalid-payload', 'Submit each supported settings field once.');
          }
        }
        const contextParams = new URLSearchParams();
        for (const key of ['profile', 'workspace', 'scenario']) if (params.has(key)) contextParams.set(key, params.get(key));
        const context = contextFrom(contextParams);
        const session = sessionFor(req, res);
        const record = recordFor(session, context);
        const settings = {displayName: params.get('displayName') ?? '', email: params.get('email') ?? '', notifications: params.has('notifications')};
        try {
          if (params.has('notifications') && params.get('notifications') !== 'on') {
            throw new RequestError(422, 'validation', 'Check the notification setting.', {notifications: 'Choose a valid notification preference.'});
          }
          const rawVersion = params.get('expectedVersion') || '';
          const version = /^[1-9]\d*$/.test(rawVersion) ? Number(rawVersion) : NaN;
          await pause();
          save(record, context, settings, version);
          session.flash.set(`${context.profile}:${context.workspace}`, 'Settings saved.');
          const destination = new URLSearchParams(context);
          res.writeHead(303, {Location: `/?${destination}`});
          res.end();
        } catch (error) {
          if (!(error instanceof RequestError)) throw error;
          // Keep the stale submitted revision on failures; a retry must not bypass conflicts.
          const submittedVersion = Number(params.get('expectedVersion'));
          html(res, error.status, context, record, {
            settings,
            version: Number.isSafeInteger(submittedVersion) && submittedVersion > 0 ? submittedVersion : record.version,
            errors: error.errors,
            message: error.message,
            kind: error.code,
          });
        }
        return;
      }
      throw new RequestError(404, 'not-found', 'This demo resource was not found.');
    } catch (error) {
      if (res.headersSent) { res.end(); return; }
      const known = error instanceof RequestError;
      const status = known ? error.status : 500;
      const message = known ? error.message : 'The settings demo could not complete this request.';
      if (path === '/api/settings') json(res, status, {error: known ? (publicCodes[error.code] || error.code) : 'server-error', message, ...(known && req.method === 'PUT' ? {certainty: 'not-applied'} : {}), ...(Object.keys(error.errors || {}).length ? {errors: error.errors} : {})});
      else { res.writeHead(status, {'Content-Type': 'text/plain; charset=utf-8'}); res.end(message); }
    }
  });
  server.requestTimeout = 15000;
  server.headersTimeout = 10000;
  return server;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const server = createSettingsServer();
  server.listen(Number(process.env.SETTINGS_PORT ?? 4175), '127.0.0.1', () => {
    console.log(`Settings form: http://127.0.0.1:${server.address().port}`);
  });
}
