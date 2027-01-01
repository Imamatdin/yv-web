/* Original orthographic globe: geographical positions and great-circle path.
 * Deterministic ink-dot rendering; finite, user-triggered motion only.
 * All coordinates are in degrees and label order refers to the endpoint, not a literal route.
 */
(() => {
 const canvas=document.querySelector('.route-canvas'), trace=document.querySelector('.trace-route'), fallback=document.querySelector('.route-fallback');
 if(!canvas||!trace||!fallback) return;
 const ctx=canvas.getContext('2d'); if(!ctx) return;
 const TAU=Math.PI*2, rad=Math.PI/180;
 const unit=(lat,lon)=>[Math.cos(lat*rad)*Math.cos(lon*rad),Math.cos(lat*rad)*Math.sin(lon*rad),Math.sin(lat*rad)];
 const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
 const norm=a=>{const l=Math.hypot(...a);return a.map(v=>v/l)};
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const sf=unit(37.7749,-122.4194),tash=unit(41.2995,69.2401);
 const front=norm(sf.map((x,i)=>x+tash[i]));
 const right=norm(tash.map((x,i)=>x-sf[i])); const up=norm(cross(front,right));
 const theta=Math.acos(Math.max(-1,Math.min(1,dot(sf,tash))));
 function point(t){const a=Math.sin((1-t)*theta)/Math.sin(theta),b=Math.sin(t*theta)/Math.sin(theta);return sf.map((v,i)=>a*v+b*tash[i])}
 let W=1200,H=620,dpr=1,request=0,progress=1,background=null;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const geometry=()=>({radius:Math.min(W*.44,H*.43),cx:W*.5,cy:H*.51});
 function projection(radius,cx,cy){return v=>[cx+dot(v,right)*radius,cy-dot(v,up)*radius,dot(v,front)]}
 function renderBackground(){
  background=document.createElement('canvas');background.width=canvas.width;background.height=canvas.height;
  const ctx=background.getContext('2d');if(!ctx){background=null;return}
  ctx.setTransform(dpr,0,0,dpr,0,0);
  const {radius,cx,cy}=geometry(),project=projection(radius,cx,cy);
  // Dense halftone disc. Dots follow a geodetic lattice; no external map data.
  for(let lat=-86;lat<=86;lat+=2.2){
   const step=2.5/Math.max(.16,Math.cos(lat*rad));
   for(let lon=-180;lon<180;lon+=step){
    const [x,y,z]=project(unit(lat,lon));if(z<=0)continue;
    const light=Math.max(.10,.25+.56*z+.30*(x-cx)/radius+.27*(y-cy)/radius);
    ctx.fillStyle='rgba(44,66,52,'+(0.20+light*.60).toFixed(3)+')';
    ctx.beginPath();ctx.arc(x,y,Math.max(.42,radius*.0042*(.45+light*.65)),0,TAU);ctx.fill();
   }
  }
  // A small number of fine cartographic parallels and meridians.
  ctx.lineWidth=.75;ctx.strokeStyle='rgba(52,76,63,.25)';
  function line(coords){let active=false;ctx.beginPath();for(const v of coords){const [x,y,z]=project(v);if(z<0){active=false;continue}if(active)ctx.lineTo(x,y);else{ctx.moveTo(x,y);active=true}}ctx.stroke()}
  for(let lat=-60;lat<=60;lat+=30)line(Array.from({length:181},(_,i)=>unit(lat,-180+i*2)));
  for(let lon=-180;lon<180;lon+=30)line(Array.from({length:91},(_,i)=>unit(-90+i*2,lon)));
  ctx.strokeStyle='rgba(41,60,47,.28)';ctx.beginPath();ctx.arc(cx,cy,radius,0,TAU);ctx.stroke();
 }
 function render(part=1){
  progress=part;ctx.clearRect(0,0,W,H);
  if(background)ctx.drawImage(background,0,0,W,H);
  const {radius,cx,cy}=geometry(),project=projection(radius,cx,cy);
  // Route raised into space: a copper path arch, with an unobtrusive fixed baseline.
  const pathPoint=t=>{const [x,y]=project(point(t));return [x,y-Math.sin(Math.PI*t)*radius*.33]};
  function path(end,color,width){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.beginPath();for(let i=0;i<=120;i++){const t=i/120*end,[x,y]=pathPoint(t);if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y)}ctx.stroke()}
  path(1,'rgba(166,62,33,.15)',2);
  path(part,'#a63e21',Math.max(2,radius*.011));
  for(const v of [sf,tash]){const [x,y]=project(v);ctx.fillStyle='#f7f4ed';ctx.beginPath();ctx.arc(x,y,6,0,TAU);ctx.fill();ctx.strokeStyle='#a63e21';ctx.lineWidth=2;ctx.stroke();ctx.fillStyle='#a63e21';ctx.beginPath();ctx.arc(x,y,2.5,0,TAU);ctx.fill()}
  if(part<1){const [x,y]=pathPoint(part);ctx.fillStyle='#a63e21';ctx.beginPath();ctx.arc(x,y,4,0,TAU);ctx.fill()}
 }
 function resize(){const b=canvas.getBoundingClientRect();W=Math.max(1,b.width);H=Math.max(1,b.height);dpr=Math.min(2,window.devicePixelRatio||1);canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);renderBackground();render(progress)}
 canvas.hidden=false;fallback.hidden=true;trace.hidden=false;resize();
 if(typeof ResizeObserver==='function')new ResizeObserver(resize).observe(canvas);else addEventListener('resize',resize);
 trace.addEventListener('click',()=>{
  cancelAnimationFrame(request);if(reduced.matches){render(1);return}
  const start=performance.now();
  const step=now=>{const t=Math.min(1,(now-start)/1750);render(1-Math.pow(1-t,2.3));if(t<1)request=requestAnimationFrame(step)};
  render(0);request=requestAnimationFrame(step);
 });
 reduced.addEventListener?.('change',()=>{if(reduced.matches){cancelAnimationFrame(request);render(1)}});
})();
