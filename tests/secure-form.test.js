import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createServer, request} from 'node:http';
import {createSecureFormHandler} from '../examples/secure-form/server.js';
import {assertValidHtml} from './html-validation.js';

async function usingServer(run) {
  const server=createServer(createSecureFormHandler());
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  try {await run(`http://127.0.0.1:${server.address().port}/secure-form`);}
  finally {await new Promise((resolve,reject)=>server.close(error=>error ? reject(error) : resolve()));}
}
async function openForm(url) {
  const response=await fetch(url);
  const html=await response.text();
  const token=html.match(/name="csrf" value="([A-Za-z0-9_-]+)"/)?.[1];
  const cookie=response.headers.get('set-cookie');
  assert.equal(response.status,200);assert.ok(token);assert.match(cookie,/HttpOnly; SameSite=Strict/);
  return {token,cookie:cookie.split(';')[0],response};
}
function post(url,cookie,data,extra={}) {
  return fetch(url,{method:'POST',redirect:'manual',headers:{cookie,'content-type':'application/x-www-form-urlencoded',...extra},body:data instanceof URLSearchParams ? data.toString() : data});
}

test('secure form validates on the server, escapes errors, and rotates its token after success',async()=>usingServer(async url=>{
  const {token,cookie,response}=await openForm(url);
  assert.equal(response.headers.get('cache-control'),'no-store');
  assert.match(response.headers.get('content-security-policy'),/form-action 'self'/);
  const invalid=await post(url,cookie,new URLSearchParams({csrf:token,name:'<'.repeat(81)}));
  assert.equal(invalid.status,422);
  const html=await invalid.text();
  assert.match(html,/Your form was not submitted/);assert.match(html,/aria-invalid="true"/);
  await assertValidHtml(html,'secure-form-error.html');
  assert.match(html,/&lt;&lt;/);assert.doesNotMatch(html,/<{2}/);
  const valid=await post(url,cookie,new URLSearchParams({csrf:token,name:'Alex'}));
  assert.equal(valid.status,303);assert.equal(valid.headers.get('location'),'/secure-form/success');
  const replay=await post(url,cookie,new URLSearchParams({csrf:token,name:'Alex'}));
  assert.equal(replay.status,403);
}));

test('secure form rejects missing, mismatched and cross-session tokens and unsafe request shapes',async()=>usingServer(async url=>{
  const a=await openForm(url),b=await openForm(url);
  for(const body of [new URLSearchParams({name:'Alex'}),new URLSearchParams({csrf:b.token,name:'Alex'}),new URLSearchParams([['csrf',a.token],['csrf',a.token],['name','Alex']]),new URLSearchParams({csrf:a.token,name:'Alex',extra:'x'})]) {
    assert.equal((await post(url,a.cookie,body)).status,403);
  }
  assert.equal((await post(url,'',new URLSearchParams({csrf:a.token,name:'Alex'}))).status,403);
  assert.equal((await post(url,a.cookie,new URLSearchParams({csrf:a.token,name:'Alex'}),{origin:'https://example.invalid'})).status,403);
  assert.equal((await post(url,a.cookie,new URLSearchParams({csrf:a.token,name:'Alex'}),{origin:'null'})).status,403);
  assert.equal((await post(url,`${a.cookie}; ${a.cookie}`,new URLSearchParams({csrf:a.token,name:'Alex'}))).status,403);
  assert.equal((await post(url,a.cookie,'name=Alex',{'content-type':'text/plain'})).status,415);
  assert.equal((await post(url,a.cookie,new URLSearchParams({csrf:a.token,name:'Alex\n'}))).status,422);
  assert.equal((await post(url,a.cookie,new URLSearchParams({csrf:a.token,name:' '.repeat(81)+'Alex'}))).status,422);
  const badHost=await new Promise((resolve,reject)=>{const req=request(url,{headers:{host:'example.invalid'}},res=>{res.resume();resolve(res.statusCode);});req.on('error',reject);req.end();});
  assert.equal(badHost,400);
  assert.equal((await post(url,a.cookie,'x'.repeat(8193))).status,413);
  const streamed=await new Promise((resolve,reject)=>{const req=request(url,{method:'POST',headers:{cookie:a.cookie,'content-type':'application/x-www-form-urlencoded'}},res=>{res.resume();resolve(res.statusCode);});req.on('error',reject);req.write('x'.repeat(5000));req.end('x'.repeat(4000));});
  assert.equal(streamed,413);
  assert.equal((await fetch(url,{method:'PUT'})).status,405);
}));
