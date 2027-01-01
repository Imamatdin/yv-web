import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,mkdirSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createStaticServer} from '../src/server.mjs';

test('static server serves routes, assets, redirects, 404, health, and rejects POST',async()=>{
 const root=mkdtempSync(join(tmpdir(),'yv-test-'));mkdirSync(join(root,'apply'));mkdirSync(join(root,'assets'));
 writeFileSync(join(root,'index.html'),'<h1>Home</h1>');writeFileSync(join(root,'apply','index.html'),'Apply');
 writeFileSync(join(root,'404.html'),'Not found');writeFileSync(join(root,'assets','logo.png'),Buffer.from([1,2,3]));
 const server=createStaticServer({dist:root});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+server.address().port;
 try {
  let r=await fetch(base);assert.equal(r.status,200);assert.equal(await r.text(),'<h1>Home</h1>');assert.equal(r.headers.get('x-robots-tag'),'noindex, nofollow');assert.match(r.headers.get('content-security-policy'),/img-src 'self' https:\/\/claude\.ai\/images\/clawd\/core\/Clawd-Still\.png https:\/\/persistent\.oaistatic\.com\/codex\/pets\/v1\/codex-spritesheet-v4\.webp;/);
  r=await fetch(base+'/apply?source=hero',{redirect:'manual'});assert.equal(r.status,308);assert.equal(r.headers.get('location'),'/apply/?source=hero');
  r=await fetch(base+'/apply/');assert.equal(r.status,200);assert.equal(await r.text(),'Apply');
  r=await fetch(base+'/assets/logo.png',{method:'HEAD'});assert.equal(r.status,200);assert.equal(r.headers.get('content-type'),'image/png');assert.equal(await r.text(),'');
  r=await fetch(base+'/healthz');assert.equal(r.status,200);assert.equal(await r.text(),'ok');
  r=await fetch(base+'/missing');assert.equal(r.status,404);assert.equal(await r.text(),'Not found');
  r=await fetch(base+'/apply/',{method:'POST'});assert.equal(r.status,405);
 } finally {await new Promise(r=>server.close(r));rmSync(root,{recursive:true,force:true});}
});
