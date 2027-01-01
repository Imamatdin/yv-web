import {createServer} from 'node:http';
import {createReadStream} from 'node:fs';
import {stat} from 'node:fs/promises';
import {resolve,sep,extname} from 'node:path';
import {fileURLToPath} from 'node:url';

const defaultRoot=fileURLToPath(new URL('../dist/',import.meta.url));
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.webp':'image/webp','.png':'image/png','.ttf':'font/ttf','.txt':'text/plain; charset=utf-8','.json':'application/json; charset=utf-8'};
const baseHeaders={'X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin','X-Frame-Options':'DENY','Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' https://claude.ai/images/clawd/core/Clawd-Still.png https://persistent.oaistatic.com/codex/pets/v1/codex-spritesheet-v4.webp; font-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'none'"};

export function createStaticServer({dist=defaultRoot,allowIndex=process.env.ALLOW_INDEX==='true'}={}){
  const root=resolve(dist);
  return createServer(async(req,res)=>{
    const headers={...baseHeaders,...(!allowIndex?{'X-Robots-Tag':'noindex, nofollow'}:{})};
    const end=(status,body='')=>{res.writeHead(status,{...headers,'Content-Type':'text/plain; charset=utf-8'});res.end(req.method==='HEAD'?undefined:body)};
    if(!['GET','HEAD'].includes(req.method)){res.setHeader('Allow','GET, HEAD');return end(405,'Method not allowed');}
    let url,pathname;
    try{url=new URL(req.url,'http://localhost');pathname=decodeURIComponent(url.pathname)}catch{return end(400,'Bad request')}
    if(pathname==='/healthz')return end(200,'ok');
    if(pathname.includes('\0')||pathname.includes('\\'))return end(400,'Bad request');
    let target=resolve(root,'.'+pathname);
    if(target!==root&&!target.startsWith(root+sep))return end(403,'Forbidden');
    let status=200,info;
    try{
      info=await stat(target);
      if(info.isDirectory()){
        if(!url.pathname.endsWith('/')){res.writeHead(308,{...headers,Location:url.pathname+'/'+url.search});return res.end();}
        target=resolve(target,'index.html');info=await stat(target);
      }
      if(!info.isFile())throw new Error('Not a file');
    }catch{
      status=404;target=resolve(root,'404.html');
      try{info=await stat(target);}catch{return end(404,'Not found');}
    }
    res.writeHead(status,{...headers,'Content-Type':mime[extname(target)]||'application/octet-stream','Content-Length':info.size,'Cache-Control':target.includes(sep+'assets'+sep)?'public, max-age=86400':'no-cache'});
    if(req.method==='HEAD')return res.end();
    const stream=createReadStream(target);
    stream.on('error',()=>res.destroy());stream.pipe(res);
  });
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const port=Number(process.env.PORT||3000);
  if(!Number.isInteger(port)||port<1||port>65535)throw new Error('Invalid PORT');
  const server=createStaticServer();
  server.listen(port,'0.0.0.0',()=>console.log('Yoshlar Ventures SF listening on port '+port));
  for(const signal of ['SIGTERM','SIGINT'])process.on(signal,()=>server.close(()=>process.exit(0)));
}
