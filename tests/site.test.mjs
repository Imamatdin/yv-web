import test,{before} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync,existsSync,statSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {execFileSync} from 'node:child_process';
const dist=resolve('dist'), read=path=>readFileSync(join(dist,path),'utf8');
const profiles=JSON.parse(readFileSync('src/founders.json','utf8'));
const slug=p=>p.name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const htmlFiles=dir=>readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?htmlFiles(join(dir,e.name)):e.name.endsWith('.html')?[join(dir,e.name)]:[]);
before(()=>{execFileSync(process.execPath,['src/build.mjs']);});
test('all expected pages and exact founder routes are generated',()=>{
  assert.equal(htmlFiles(dist).length,18);
  assert.equal(new Set(profiles.map(slug)).size,profiles.length);
  for(const p of profiles)assert.ok(existsSync(join(dist,'founders',slug(p),'index.html')));
});
test('every internal href and src points to a generated file or valid page anchor',()=>{
  for(const file of htmlFiles(dist)){
    const html=readFileSync(file,'utf8');
    for(const [,value] of html.matchAll(/\b(?:href|src|srcset)="([^"]+)"/g)){
      if(!value.startsWith('/'))continue;
      const [path,hash]=value.split('#');
      let target=join(dist,path);
      if(existsSync(target)&&statSync(target).isDirectory())target=join(target,'index.html');
      assert.ok(existsSync(target),file+' references missing '+value);
      if(hash)assert.match(readFileSync(target,'utf8'),new RegExp('id="'+hash+'"'));
    }
  }
});
test('all published founder rows and profile pages have correct content without JavaScript',()=>{
  const directory=read('founders/index.html');
  assert.equal((directory.match(/class="founder-row"/g)||[]).length,11);
  for(const p of profiles){
    assert.ok(directory.includes('href="/founders/'+slug(p)+'/'));
    assert.ok(read('founders/'+slug(p)+'/index.html').includes('<h1>'+p.name+'</h1>'));
  }
});
test('gallery data contains 19 existing image files and meaningful captions',()=>{
  const data=JSON.parse(read('index.html').match(/id="gallery-data">([^<]+)<\/script>/)[1]);
  assert.equal(data.length,19);
  assert.equal(new Set(data.map(p=>p.src)).size,19);
  for(const photo of data){assert.ok(existsSync(join(dist,photo.src)));assert.ok(photo.caption.length>10);}
});
test('application page routes users to official application and does not collect data',()=>{
  const html=read('apply/index.html');
  assert.ok(html.includes('https://sf.yoshlarventures.uz/apply'));
  assert.ok(!html.includes('<form'));
  assert.ok(!html.includes('type="submit"'));
});
test('single top-level page heading and accessible navigation in each HTML page',()=>{
  for(const file of htmlFiles(dist)){
    const html=readFileSync(file,'utf8');
    assert.equal((html.match(/<h1(?:\s|>)/g)||[]).length,1,file);
    assert.ok(html.includes('id="main"'),file);
    assert.ok(html.includes('aria-label="Main navigation"'),file);
  }
});

test('card-free editorial layouts retain the geographic atlas, panorama and companion details',()=>{
  const home=read('index.html');
  assert.match(home,/class="route-atlas"/);
  assert.match(home,/src="\/assets\/route-relief\.webp"/);
  assert.match(home,/srcset="\/assets\/route-portrait\.webp"/);
  assert.match(home,/11,100 km/);
  assert.match(home,/From Uzbekistan\.<\/span><em>To Silicon Valley\./);
  assert.match(home,/class="route-city route-tashkent"[^>]*>Tashkent/);
  assert.match(home,/class="route-city route-sf"[^>]*>San Francisco/);
  assert.doesNotMatch(home,/route-canvas|Trace the connection|route-fallback/);
  assert.match(home,/class="hero-photo"/);
  assert.match(home,/class="featured-register editorial-spread"/);
  for(const file of htmlFiles(dist)){
    const html=readFileSync(file,'utf8');
    assert.ok(!/class="[^"]*\b(?:founder-card|gallery-card|bento|feature-card)\b/.test(html),file);
    assert.match(html,/src="\/assets\/sf-vista.webp"/);
    assert.match(html,/data-zone="America\/Los_Angeles"/);
    assert.match(html,/data-zone="Asia\/Tashkent"/);
    assert.match(html,/class="vista-flock"/);
    assert.match(html,/class="footer-action greeting"/);
    assert.match(html,/class="footer-action motion-toggle"/);
    assert.match(html,/src="\/living-footer-[0-9a-f]{12}\.js"/);
    assert.match(html,/class="companion pet-clawd"/);
    assert.match(html,/src="\/assets\/clawd-still\.png"/);
    assert.match(html,/class="companion pet-codex"/);
    assert.match(html,/https:\/\/persistent\.oaistatic\.com\/codex\/pets\/v1\/codex-spritesheet-v4\.webp/);
    assert.equal((html.match(/class="pet-fallback"/g)||[]).length,2);
    assert.equal((html.match(/referrerpolicy="no-referrer"/g)||[]).length,2);
    assert.doesNotMatch(html,/pet-bird|pet-robot/);
  }
  assert.doesNotMatch(home,/src="\/scene-/);
  assert.match(home,/src="\/app-[0-9a-f]{12}\.js"/);
  assert.match(home,/href="\/styles-[0-9a-f]{12}\.css"/);
  assert.ok(existsSync(join(dist,'assets/sf-vista.webp')));
});

test('founder stories are evidence-linked, preserve all profile routes, and do not fabricate quotations',()=>{
  const home=read('index.html');
  const stories=JSON.parse(readFileSync('src/stories.json','utf8'));
  assert.equal(Object.keys(stories).length,4);
  assert.equal((home.match(/class="founder-story"/g)||[]).length,2);
  for(const [id,story] of Object.entries(stories)){
    const profile=profiles.find(p=>p.image===id);
    assert.ok(profile);assert.equal(story.source,profile.website);
    const html=read('founders/'+slug(profile)+'/index.html');
    assert.ok(html.includes(story.headline));
    assert.ok(html.includes('class="story-source"'));
    assert.ok(html.includes('href="'+story.source+'"'));
    assert.doesNotMatch(html,/<blockquote/);
  }
});

test('explicit mobile and desktop previews share the canonical content but select different art direction',()=>{
  const auto=read('index.html'), mobile=read('mobile/index.html'), desktop=read('desktop/index.html');
  assert.match(auto,/data-layout="auto"/);
  assert.match(auto,/href="\/mobile-[0-9a-f]{12}\.css" media="\(max-width:760px\)"/);
  assert.match(mobile,/data-layout="mobile"/);
  assert.match(mobile,/href="\/mobile-[0-9a-f]{12}\.css" media="all"/);
  assert.match(mobile,/media="all" srcset="\/assets\/g05.webp"/);
  assert.match(mobile,/media="all" srcset="\/assets\/route-portrait.webp"/);
  assert.match(mobile,/A home for<\/span><em>Uzbek founders\./);
  assert.match(mobile,/href="#office"/);
  assert.match(mobile,/href="#gallery"/);
  assert.match(desktop,/data-layout="desktop"/);
  assert.doesNotMatch(desktop,/href="\/mobile-[0-9a-f]{12}\.css"|srcset="/);
  assert.match(desktop,/src="\/assets\/g14.webp"/);
  assert.match(desktop,/src="\/assets\/route-relief.webp"/);
  for(const html of [mobile,desktop])assert.match(html,/name="robots" content="noindex,nofollow"/);
  for(const html of [auto,mobile,desktop]){
    const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(x=>x[1]);
    assert.equal(new Set(ids).size,ids.length);
    assert.match(html,/href="\/apply\/"/);
  }
});

test('each edition preserves all six footer destinations and the phone nav belongs to the panorama',()=>{
  const desktopCSS=readFileSync('public/styles.css','utf8'),mobileCSS=readFileSync('public/mobile.css','utf8');
  assert.match(desktopCSS,/\.footer-navigation--mobile\{display:none\}/);
  assert.match(mobileCSS,/\.footer-navigation--desktop\{display:none\}/);
  assert.match(mobileCSS,/\.footer-navigation--mobile\{display:grid;grid-template-columns:.*?1fr.*?1fr.*?1\.55fr/);
  assert.match(mobileCSS,/\.footer-navigation--mobile a\{[^}]*min-height:44px/);
  for(const file of htmlFiles(dist)){
    const html=readFileSync(file,'utf8');
    const footer=html.match(/<footer class="footer">(.+?)<\/footer>/)?.[1];
    assert.ok(footer,file+' missing footer');
    const desktop=footer.match(/<nav class="footer-navigation footer-navigation--desktop" aria-label="Footer navigation">(.+?)<\/nav>/)?.[1];
    const mobile=footer.match(/<div class="footer-landscape"><nav class="shell footer-navigation footer-navigation--mobile" aria-label="Footer navigation">(.+?)<\/nav><figure class="footer-vista"/)?.[1];
    assert.ok(desktop&&mobile,file+' missing footer navigation editions');
    const urls=nav=>[...nav.matchAll(/<a href="([^"]+)"/g)].map(x=>x[1]);
    assert.equal(urls(desktop).length,6);
    assert.deepEqual(urls(mobile),urls(desktop));
    for(const label of ['The office','Founders','Life in SF','LinkedIn','Yoshlar Ventures'])for(const nav of [desktop,mobile])assert.ok(nav.includes('>'+label),file+' missing '+label);
    assert.match(desktop,/>Join the waitlist/);
    assert.match(mobile,/aria-label="Join the waitlist">Waitlist/);
    assert.match(mobile,/href="(?:\/#office|#office)"/);
    assert.match(mobile,/href="\/founders\/"/);
    assert.match(mobile,/href="(?:\/#gallery|#gallery)"/);
    assert.match(mobile,/href="\/apply\/"/);
    assert.doesNotMatch(footer,/footer-views|Homepage layout|href="\/mobile\/"[^>]*>Mobile|href="\/desktop\/"[^>]*>Desktop/);
  }
});
