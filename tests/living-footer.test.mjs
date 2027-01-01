import test from 'node:test';
import assert from 'node:assert/strict';
import {localClock,solarElevation,skyPhase,coverPoint,birdPose,BIRD_COUNT,FLOCK_PERIOD} from '../public/living-footer.js';

test('world clocks use explicit zones and US daylight saving, not the viewer time zone',()=>{
  const winter=new Date('2027-01-01T09:00:00Z'),summer=new Date('2027-07-01T09:00:00Z');
  assert.deepEqual(localClock(winter,'America/Los_Angeles'),{time:'01:00',day:'Fri'});
  assert.equal(localClock(winter,'Asia/Tashkent').time,'14:00');
  assert.equal(localClock(summer,'America/Los_Angeles').time,'02:00');
  assert.equal(localClock(summer,'Asia/Tashkent').time,'14:00');
  const boundary=new Date('2027-01-01T03:00:00Z');
  assert.deepEqual(localClock(boundary,'America/Los_Angeles'),{time:'19:00',day:'Thu'});
  assert.deepEqual(localClock(boundary,'Asia/Tashkent'),{time:'08:00',day:'Fri'});
});
test('solar light follows San Francisco, including season and twilight',()=>{
  assert.equal(skyPhase(new Date('2027-01-01T10:00:00Z')),'night');
  assert.equal(skyPhase(new Date('2027-01-01T20:00:00Z')),'day');
  assert.equal(skyPhase(new Date('2027-01-01T15:10:00Z')),'twilight');
  assert.equal(skyPhase(new Date('2027-07-01T14:00:00Z')),'day');
  assert.ok(solarElevation(new Date('2027-07-01T19:00:00Z'))>65);
  assert.ok(solarElevation(new Date('2027-01-01T20:00:00Z'))<35);
});
test('all seven birds continuously take off, fly, land and rest',()=>{
  for(let i=0;i<BIRD_COUNT;i++){
    const offset=i*.19;
    assert.equal(birdPose(offset+8,i).airborne,true);
    assert.equal(birdPose(offset+23,i).airborne,false);
    for(const t of [0,4.5,13,18,28]){
      const a=birdPose(offset+t-.001,i),b=birdPose(offset+t+.001,i);
      assert.ok(Math.hypot(a.x-b.x,a.y-b.y)<.002,'discontinuity at stage '+t);
    }
    for(let t=0;t<FLOCK_PERIOD;t+=.05){
      const p=birdPose(t,i);
      assert.ok(p.x>=.40&&p.x<=.79&&p.y>=.05&&p.y<=.56,'invalid bird pose');
    }
  }
});
test('cover crop keeps every bird within the 320px and larger compositions',()=>{
  for(const w of [320,390,768,1440]){
    const mobile=w<=760,h=w/(mobile?1.7:3);
    for(let i=0;i<BIRD_COUNT;i++)for(let t=0;t<FLOCK_PERIOD;t+=.2){
      const p=birdPose(t,i),q=coverPoint(p.x,p.y,w,h,mobile?.54:.5);
      assert.ok(q.x>0&&q.x<w&&q.y>0&&q.y<h,w+'-px bird was clipped');
    }
  }
});
