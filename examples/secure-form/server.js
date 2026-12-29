import {createServer} from 'node:http';
import {randomBytes, timingSafeEqual} from 'node:crypto';
import {pathToFileURL} from 'node:url';

// A local, anonymous demonstration. This is not an authentication/session library.
const PATH='/secure-form';
const MAX_BODY=8192, MAX_SESSIONS=256, SESSION_MS=15*60*1000;
const TOKEN=/^[A-Za-z0-9_-]{43}$/;
const escapeHtml=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const newToken=()=>randomBytes(32).toString('base64url');

function respond(res,status,body,extra={}) {
  res.writeHead(status,{
    'Content-Type':'text/html; charset=utf-8', 'Cache-Control':'no-store',
    'Content-Security-Policy':"default-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
    'Referrer-Policy':'same-origin', 'X-Content-Type-Options':'nosniff', 'X-Frame-Options':'DENY',
    ...extra,
  });
  res.end(body);
}
function page(title,content) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escapeHtml(title)}</title></head><body><main>${content}</main></body></html>`;
}
function formPage(token,name='',error='') {
  const summary=error ? `<section aria-labelledby="errors-title"><h2 id="errors-title">Your form was not submitted</h2><ul><li><a href="#name">${escapeHtml(error)}</a></li></ul></section>` : '';
  const fieldError=error ? `<p id="name-error">${escapeHtml(error)}</p>` : '';
  return page(error ? 'Check your details' : 'Contact example', `<h1>Contact example</h1><p>This local demonstration does not save or send your name.</p>${summary}<form action="${PATH}" method="post"><input type="hidden" name="csrf" value="${escapeHtml(token)}"><label for="name">Name (required)</label><p id="name-hint">Enter 2 to 80 characters.</p><input id="name" name="name" type="text" autocomplete="name" minlength="2" maxlength="80" required value="${escapeHtml(name)}" aria-describedby="name-hint${error ? ' name-error' : ''}"${error ? ' aria-invalid="true"' : ''}>${fieldError}<p><button type="submit">Send</button></p></form>`);
}
function cookieId(req) {
  const matches=(req.headers.cookie || '').split(';').map(part=>part.trim()).filter(part=>part.startsWith('demo_session='));
  if(matches.length!==1) return null;
  const id=matches[0].slice('demo_session='.length);
  return TOKEN.test(id) ? id : null;
}
function readBody(req) {
  return new Promise((resolve,reject)=>{
    const chunks=[];let size=0,tooLarge=false;
    req.on('data',chunk=>{size+=chunk.length;if(size>MAX_BODY) tooLarge=true;else chunks.push(chunk);});
    req.on('end',()=>tooLarge ? reject(new Error('too-large')) : resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error',reject);req.on('aborted',()=>reject(new Error('aborted')));
  });
}
function safeEqual(a,b) {
  if(typeof a!=='string' || !TOKEN.test(a)) return false;
  return timingSafeEqual(Buffer.from(a),Buffer.from(b));
}

/** Separate handler per server keeps the anonymous demo session store isolated. */
export function createSecureFormHandler() {
  const sessions=new Map();
  return async function secureForm(req,res) {
    try {
      const port=req.socket.localPort;
      if(![`127.0.0.1:${port}`,`localhost:${port}`].includes(req.headers.host)) return respond(res,400,page('Bad request','<h1>Bad request</h1>'));
      if(req.headers.origin && req.headers.origin!==`http://${req.headers.host}`) return respond(res,403,page('Request rejected','<h1>Request rejected</h1><p>Open the form again and try once more.</p>'));
      const url=new URL(req.url,'http://127.0.0.1');
      const now=Date.now();
      for(const [id,session] of sessions) if(session.expires<=now) sessions.delete(id);
      if(req.method==='GET' && url.pathname===`${PATH}/success`) return respond(res,200,page('Form complete','<h1>Form complete</h1><p>This demonstration does not save submitted data.</p><p><a href="/secure-form">Return to the form</a></p>'));
      if(url.pathname!==PATH) return respond(res,404,page('Not found','<h1>Not found</h1>'));
      if(req.method==='GET') {
        let id=cookieId(req),session=id && sessions.get(id);
        if(!session) {
          if(sessions.size>=MAX_SESSIONS) return respond(res,503,page('Try again later','<h1>Try again later</h1>'));
          id=newToken();session={csrf:newToken(),expires:now+SESSION_MS};sessions.set(id,session);
        }
        return respond(res,200,formPage(session.csrf),{'Set-Cookie':`demo_session=${id}; HttpOnly; SameSite=Strict; Path=${PATH}; Max-Age=900`});
      }
      if(req.method!=='POST') return respond(res,405,page('Method not allowed','<h1>Method not allowed</h1>'),{'Allow':'GET, POST'});
      const session=sessions.get(cookieId(req));
      if(!session) return respond(res,403,page('Request rejected','<h1>Request rejected</h1><p>Open the form again and try once more.</p>'));
      if(!/^application\/x-www-form-urlencoded(?:\s*;\s*charset\s*=\s*utf-8)?\s*$/i.test(req.headers['content-type'] || '')) return respond(res,415,page('Unsupported content','<h1>Unsupported content</h1>'));
      if(Number(req.headers['content-length'])>MAX_BODY) {req.resume();return respond(res,413,page('Request too large','<h1>Request too large</h1>'));}
      let body;
      try {body=await readBody(req);} catch(error) {if(error.message==='too-large') return respond(res,413,page('Request too large','<h1>Request too large</h1>'));throw error;}
      const fields=new URLSearchParams(body);
      if([...fields.keys()].some(key=>key!=='name' && key!=='csrf') || fields.getAll('csrf').length!==1 || fields.getAll('name').length!==1 || !safeEqual(fields.get('csrf'),session.csrf)) return respond(res,403,page('Request rejected','<h1>Request rejected</h1><p>Open the form again and try once more.</p>'));
      const rawName=fields.get('name');
      const name=rawName.trim();
      if(name.length<2 || rawName.length>80 || /[\u0000-\u001f\u007f]/.test(rawName)) return respond(res,422,formPage(session.csrf,rawName,'Enter a name between 2 and 80 characters without control characters.'));
      session.csrf=newToken();
      return respond(res,303,'',{'Location':`${PATH}/success`});
    } catch { if(!res.headersSent) respond(res,500,page('Unable to complete request','<h1>Unable to complete request</h1><p>Please try again.</p>'));else res.end(); }
  };
}

if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  const port=Number(process.env.SECURE_FORM_PORT || 4174);
  if(!Number.isInteger(port) || port<1 || port>65535) throw new RangeError('SECURE_FORM_PORT must be a valid port');
  const server=createServer(createSecureFormHandler());
  server.requestTimeout=15000;server.headersTimeout=10000;
  server.listen(port,'127.0.0.1',()=>console.log(`Local form example: http://127.0.0.1:${port}${PATH}`));
}
