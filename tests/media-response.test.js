import {test} from 'node:test';
import assert from 'node:assert/strict';
import {sendMedia} from '../scripts/media-response.js';

function response(range) {
  const result={headers:{},status:200,body:null,setHeader(name,value){this.headers[name]=value;},writeHead(status,headers){this.status=status;Object.assign(this.headers,headers);},end(data){this.body=data;}};
  sendMedia({headers:range ? {range} : {}},result,Buffer.from('0123456789'));
  return result;
}
test('demo media serves complete and single byte ranges for browser seeking',()=>{
  const full=response();assert.equal(full.status,200);assert.equal(full.body.toString(),'0123456789');
  const partial=response('bytes=2-5');assert.equal(partial.status,206);assert.equal(partial.headers['Content-Range'],'bytes 2-5/10');assert.equal(partial.body.toString(),'2345');
  assert.equal(response('bytes=-3').body.toString(),'789');
  assert.equal(response('bytes=8-').body.toString(),'89');
  for(const range of ['bytes=10-','bytes=2-1','bytes=-0','bytes=1-2,4-5','invalid']) {const invalid=response(range);assert.equal(invalid.status,416);assert.equal(invalid.headers['Content-Range'],'bytes */10');}
});
