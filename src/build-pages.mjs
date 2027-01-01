/** Build a review copy for a GitHub Pages project site, mounted at /yv-web/. */
import {execFileSync} from 'node:child_process';
import {readdirSync,readFileSync,writeFileSync,existsSync,statSync} from 'node:fs';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';

const base=process.env.YOSHLAR_PAGES_BASE || '/yv-web';
assert.match(base,/^\/[A-Za-z0-9_-]+$/,'Pages base must be one path segment with a leading slash');
execFileSync(process.execPath,['src/build.mjs'],{stdio:'inherit'});
const dist=resolve('dist');
const walk=dir=>readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(join(dir,e.name)):[join(dir,e.name)]);
for(const file of walk(dist).filter(f=>f.endsWith('.html'))){
  let html=readFileSync(file,'utf8');
  html=html.replace(/\b(href|src|srcset)="\/(?!\/)/g,(_m,attr)=>attr+'="'+base+'/')
    .replace(/"src":"\/(?!\/)/g,'"src":"'+base+'/');
  if(!html.includes('name="robots"'))html=html.replace('<head>','<head><meta name="robots" content="noindex,nofollow">');
  writeFileSync(file,html);
}
const cssPaths=walk(dist).filter(f=>/\.css$/.test(f));
for(const cssPath of cssPaths)writeFileSync(cssPath,readFileSync(cssPath,'utf8').replaceAll("url('/assets/","url('"+base+"/assets/"));
writeFileSync(join(dist,'.nojekyll'),'');
// Validate generated links, anchor destinations, gallery data, and font URLs.
function target(url){
  assert.ok(url.startsWith(base+'/'), 'Unprefixed URL: '+url);
  const [path,hash]=url.slice(base.length).split('#');
  let file=join(dist,path);
  if(existsSync(file)&&statSync(file).isDirectory())file=join(file,'index.html');
  assert.ok(existsSync(file), 'Missing: '+url);
  if(hash)assert.ok(readFileSync(file,'utf8').includes('id="'+hash+'"'), 'Missing anchor: '+url);
}
const files=walk(dist).filter(f=>f.endsWith('.html'));
assert.equal(files.length,18);
for(const file of files){
 const html=readFileSync(file,'utf8');
 assert.ok(html.includes('content="noindex,nofollow"'));
 for(const [,url] of html.matchAll(/\b(?:href|src|srcset)="([^"]+)"/g))if(url.startsWith('/'))target(url);else if(url.startsWith('#'))assert.ok(html.includes('id="'+url.slice(1)+'"'),'Missing local anchor: '+url);
 for(const [,url] of html.matchAll(/"src":"([^"]+)"/g))if(url.startsWith('/'))target(url);
}
for(const cssPath of cssPaths)for(const [,url] of readFileSync(cssPath,'utf8').matchAll(/url\('([^']+)'\)/g))if(url.startsWith('/'))target(url);
console.log('Checked all 18 static Pages routes, links, gallery and font URLs at '+base+'/');
