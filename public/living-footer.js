/* Quiet, locally computed editorial details. The clocks, light and flock do
 * not send location data or call external services. Artwork uses its original
 * coordinate space; cover-crop projection keeps the birds on the scene. */
const R=Math.PI/180, DAY=86400000;
const SF={lat:37.7749,lon:-122.4194}, WIDTH=2172, HEIGHT=724;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const mod=(v,m)=>((v%m)+m)%m;
const smooth=v=>{v=clamp(v,0,1);return v*v*(3-2*v)};
const mix=(a,b,t)=>a+(b-a)*t;
const clockFormats=new Map();
export function localClock(date,zone){
  if(!clockFormats.has(zone))clockFormats.set(zone,new Intl.DateTimeFormat('en-GB',{timeZone:zone,weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}));
  const parts=Object.fromEntries(clockFormats.get(zone).formatToParts(date).map(p=>[p.type,p.value]));
  return {time:parts.hour+':'+parts.minute,day:parts.weekday};
}
// Low-precision solar ephemeris (not weather or a navigation tool). Longitude
// is positive east, UTC epoch handles daylight saving independently of the clock.
export function solarElevation(date,lat=SF.lat,lon=SF.lon){
  const d=date.getTime()/DAY+2440587.5-2451545;
  const L=mod(280.46+.9856474*d,360)*R, g=mod(357.528+.9856003*d,360)*R;
  const lambda=L+(1.915*Math.sin(g)+.020*Math.sin(2*g))*R;
  const eps=(23.439-.0000004*d)*R;
  const ra=Math.atan2(Math.cos(eps)*Math.sin(lambda),Math.cos(lambda));
  const dec=Math.asin(Math.sin(eps)*Math.sin(lambda));
  const h=mod(280.46061837+360.98564736629*d+lon-ra/R,360)*R;
  return Math.asin(clamp(Math.sin(lat*R)*Math.sin(dec)+Math.cos(lat*R)*Math.cos(dec)*Math.cos(h),-1,1))/R;
}
export function skyPhase(date){
  const e=solarElevation(date);
  return e>5?'day':e>-6?'twilight':'night';
}
export function coverPoint(x,y,width,height,position=.5){
  const scale=Math.max(width/WIDTH,height/HEIGHT),w=WIDTH*scale,h=HEIGHT*scale;
  return {x:x*w+(width-w)*position,y:y*h+(height-h)};
}
const PERCHES=[[.456,.368],[.465,.373],[.473,.372],[.480,.365],[.719,.506],[.725,.513],[.730,.508]];
export const BIRD_COUNT=PERCHES.length;
export const FLOCK_PERIOD=28;
export function birdPose(seconds,i){
  const t=mod(seconds-i*.19,FLOCK_PERIOD);
  const [px,py]=PERCHES[i];
  const offX=Math.sin(i*2.39996)*(.013+.004*i),offY=Math.cos(i*2.39996)*(.015+.004*i);
  const startX=.604+offX,startY=.174+offY;
  let x=px,y=py,airborne=true;
  if(t<4.5){
    const q=smooth(t/4.5);
    x=mix(px,startX,q);y=mix(py,startY,q)-.055*Math.sin(Math.PI*q);
  }else if(t<13){
    const a=(t-4.5)/8.5*2*Math.PI;
    x=.604+.12*Math.sin(a)+offX*Math.cos(a*.5);y=.174+.065*(1-Math.cos(a))+offY;
    // The offset remains coherent at the loop join.
    x+=offX*(1-Math.cos(a*.5))*smooth((t-11.8)/1.2);
  }else if(t<18){
    const q=smooth((t-13)/5);
    x=mix(startX,px,q);y=mix(startY,py,q)-.045*Math.sin(Math.PI*q);
  }else airborne=false;
  return {x,y,airborne,wing:Math.sin(t*7.1+i*1.6),size:2.1+(i%3)*.45};
}
function mountFooter(footer){
  const vista=footer.querySelector('.footer-vista'), canvas=vista?.querySelector('.vista-flock');
  const motion=footer.querySelector('.motion-toggle'),corner=footer.querySelector('.companion-corner');
  const pair=corner?.querySelector('.companions'),greeting=corner?.querySelector('.greeting');
  if(!vista||!canvas||!motion||!pair||!greeting)return;
  const ctx=canvas.getContext('2d');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let userPaused=false;
  try{userPaused=sessionStorage.getItem('yv-motion-paused')==='true'}catch{}
  let phase='day',visible=false,petsVisible=false,greeted=false,autoTimer=0,greetTimer=0,frame=0,elapsed=2.5,last=0;
  let width=0,height=0,dpr=1,position=.5;
  const paused=()=>userPaused||reduced.matches;
  const clocks=[...footer.querySelectorAll('time[data-zone]')];
  function updateClock(){
    const now=new Date();
    for(const el of clocks){
      const value=localClock(now,el.dataset.zone);
      el.textContent=value.day+' '+value.time;el.dateTime=now.toISOString();
      el.setAttribute('aria-label',value.day+' '+value.time+' local time');el.hidden=false;
    }
    phase=skyPhase(now);vista.dataset.sky=phase;
    if(ctx&&width)draw(paused()?23:elapsed);
  }
  updateClock();
  const scheduleClock=()=>{setTimeout(()=>{updateClock();scheduleClock()},60000-Date.now()%60000+50)};
  scheduleClock();
  function resize(){
    if(!ctx)return;
    const rect=vista.getBoundingClientRect();
    width=rect.width;height=rect.height;dpr=Math.min(2,window.devicePixelRatio||1);
    const layout=document.body.dataset.layout;
    const isMobile=layout==='mobile'||(layout!=='desktop'&&matchMedia('(max-width: 760px)').matches);
    position=isMobile?.54:.5;
    canvas.width=Math.max(1,Math.round(width*dpr));canvas.height=Math.max(1,Math.round(height*dpr));
    draw(paused()?23:elapsed);
  }
  function draw(seconds){
    if(!ctx||!width||!height)return;
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,width,height);
    ctx.fillStyle=phase==='night'?'#23353c':'#344940';
    ctx.globalAlpha=.83;
    const scale=clamp(width/1050,.78,1.2);
    for(let i=0;i<BIRD_COUNT;i++){
      const pose=birdPose(seconds,i),p=coverPoint(pose.x,pose.y,width,height,position);
      const s=pose.size*scale;
      if(p.x<0||p.x>width||p.y<0||p.y>height)continue;
      ctx.save();ctx.translate(p.x,p.y);
      if(pose.airborne){
        const wing=pose.wing*.45-.18;
        ctx.beginPath();
        ctx.moveTo(-s*1.5,wing*s);ctx.quadraticCurveTo(-s*.65,-s*.44,-s*.1,0);
        ctx.quadraticCurveTo(s*.65,-s*.45,s*1.5,wing*s);
        ctx.quadraticCurveTo(s*.6,s*.12,s*.16,s*.3);ctx.lineTo(0,s*.72);
        ctx.lineTo(-s*.18,s*.28);ctx.quadraticCurveTo(-s*.68,s*.12,-s*1.5,wing*s);ctx.fill();
      }else{
        ctx.beginPath();ctx.ellipse(0,-s*.37,s*.64,s*.34,-.28,0,2*Math.PI);ctx.fill();
        ctx.beginPath();ctx.arc(s*.36,-s*.74,s*.24,0,2*Math.PI);ctx.fill();
      }
      ctx.restore();
    }
    ctx.globalAlpha=1;
  }
  function tick(now){
    frame=0;
    if(paused()||!visible||document.hidden)return;
    if(!last)last=now;
    const delta=now-last;
    if(delta>=32){elapsed=(elapsed+Math.min(delta,100)/1000)%FLOCK_PERIOD;draw(elapsed);last=now}
    frame=requestAnimationFrame(tick);
  }
  function syncFlock(){
    if(frame)cancelAnimationFrame(frame);frame=0;last=0;
    if(ctx&&visible&&!document.hidden&&!paused())frame=requestAnimationFrame(tick);
    else if(ctx)draw(paused()?23:elapsed);
  }
  function stopGreeting(){
    clearTimeout(greetTimer);greetTimer=0;pair.classList.remove('is-greeting','is-huddled');
    greeting.textContent='Say hello';
  }
  const bothReady=()=>pair.querySelectorAll('.pet-loaded').length===2;
  function playGreeting(){
    if(!bothReady())return;
    greeted=true;
    if(paused()){
      clearTimeout(greetTimer);pair.classList.remove('is-greeting');
      const huddle=pair.classList.toggle('is-huddled');greeting.textContent=huddle?'Give them space':'Say hello';return;
    }
    stopGreeting();pair.classList.add('is-greeting');greeting.textContent='Say hello';
    greetTimer=setTimeout(stopGreeting,4000);
  }
  function syncPets(){
    greeting.hidden=!bothReady();
    clearTimeout(autoTimer);
    if(bothReady()&&petsVisible&&!greeted&&!paused()&&!document.hidden)autoTimer=setTimeout(playGreeting,1800);
  }
  for(const img of pair.querySelectorAll('.companion img')){
    const ready=()=>{if(img.naturalWidth>0&&img.naturalHeight>0){img.closest('.companion').classList.add('pet-loaded');syncPets()}};
    if(img.complete)ready();else img.addEventListener('load',ready,{once:true});
  }
  greeting.addEventListener('click',playGreeting);
  if(ctx){
    canvas.hidden=false;resize();motion.hidden=reduced.matches;
    if(typeof ResizeObserver==='function')new ResizeObserver(resize).observe(vista);
    else addEventListener('resize',resize,{passive:true});
  }
  function syncMotion(){
    motion.textContent=paused()?'Resume motion':'Pause motion';footer.dataset.motion=paused()?'paused':'running';
    motion.hidden=!ctx||reduced.matches;
    if(paused()){elapsed=23;stopGreeting()}
    syncFlock();syncPets();
  }
  motion.addEventListener('click',()=>{
    userPaused=!userPaused;
    try{sessionStorage.setItem('yv-motion-paused',String(userPaused))}catch{}
    syncMotion();
  });
  reduced.addEventListener?.('change',syncMotion);
  if(typeof IntersectionObserver==='function'){
    new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;syncFlock()},{threshold:.05}).observe(vista);
    new IntersectionObserver(entries=>{petsVisible=entries[0].isIntersecting;if(!petsVisible){stopGreeting()}syncPets()},{threshold:.5}).observe(corner);
  }else{
    // No observer: avoid continuous ambient motion; manual greeting still works.
    visible=false;
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stopGreeting();else updateClock();syncFlock();syncPets()});
  syncMotion();
}
if(typeof document!=='undefined')document.querySelectorAll('.footer').forEach(mountFooter);
