import {test} from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {attachHoloCard,tiltAt,clamp,finishes,frames} from '../dist/index.js';
function setup(reduced=false){
 const dom=new JSDOM('<div id="card" style="color: red">hello</div>',{pretendToBeVisual:true});
 const w=dom.window,e=w.document.getElementById('card');
 const mq=new w.EventTarget();mq.matches=reduced;w.matchMedia=()=>mq;
 let seq=0;const jobs=new Map();w.requestAnimationFrame=fn=>{jobs.set(++seq,fn);return seq;};w.cancelAnimationFrame=id=>jobs.delete(id);
 e.getBoundingClientRect=()=>({left:0,top:0,width:200,height:300});
 function move(x=200,y=0,type='mouse'){const ev=new w.Event('pointermove');Object.assign(ev,{clientX:x,clientY:y,pointerType:type});e.dispatchEvent(ev);}
 function flush(){let now=0;for(let n=0;jobs.size&&n<2000;n++){now+=16.667;const batch=[...jobs.values()];jobs.clear();batch.forEach(fn=>fn(now));}assert.equal(jobs.size,0);}
 return {w,e,mq,jobs,move,flush,close:()=>w.close()};
}
test('center has no tilt',()=>assert.deepEqual(tiltAt(50,100,100,200),{rx:0,ry:0,x:50,y:50}));
test('top right reaches limits',()=>assert.deepEqual(tiltAt(100,0,100,200),{rx:14,ry:14,x:100,y:0}));
test('outside input clamps to boundaries',()=>assert.deepEqual(tiltAt(-500,900,100,200),{rx:-14,ry:-14,x:0,y:100}));
test('zero dimensions are centered',()=>assert.deepEqual(tiltAt(30,50,0,0),{rx:0,ry:0,x:50,y:50}));
test('tilt is bounded at thirty',()=>assert.equal(tiltAt(100,0,100,100,100).rx,30));
test('invalid numerical options use defaults',()=>assert.equal(tiltAt(100,0,100,100,NaN).rx,14));
test('clamp respects both ends',()=>{assert.equal(clamp(-2,0,1),0);assert.equal(clamp(3,0,1),1);});
test('five finishes and three frames are supported',()=>{assert.equal(finishes.length,5);assert.equal(frames.length,3);});
for(const finish of finishes)test(`finish: ${finish}`,()=>{const f=setup();const c=attachHoloCard(f.e,{finish});assert.equal(f.e.dataset.holoFinish,finish);c.destroy();f.close();});
test('invalid preset rejected without DOM mutation',()=>{const f=setup();assert.throws(()=>attachHoloCard(f.e,{finish:'neon'}),TypeError);assert.equal(f.e.className,'');f.close();});
test('invalid frame rejected',()=>{const f=setup();assert.throws(()=>attachHoloCard(f.e,{frame:'wrong'}),TypeError);f.close();});
test('pointer damping converges and RAF stops when idle',()=>{const f=setup();const c=attachHoloCard(f.e);f.move();assert.equal(f.e.style.getPropertyValue('--holo-rx'),'0.000deg');f.flush();assert.equal(f.e.style.getPropertyValue('--holo-rx'),'14.000deg');c.destroy();f.close();});
test('leave returns card to rest',()=>{const f=setup();const c=attachHoloCard(f.e);f.move();f.flush();f.e.dispatchEvent(new f.w.Event('pointerleave'));f.flush();assert.equal(f.e.style.getPropertyValue('--holo-rx'),'0.000deg');c.destroy();f.close();});
test('touch pointer works without permission and resets on release',()=>{const f=setup();const c=attachHoloCard(f.e);f.move(0,0,'touch');f.flush();assert.equal(f.e.style.getPropertyValue('--holo-ry'),'-14.000deg');const ev=new f.w.Event('pointerup');Object.assign(ev,{pointerType:'touch'});f.e.dispatchEvent(ev);f.flush();assert.equal(f.e.style.getPropertyValue('--holo-active'),'0.000');c.destroy();f.close();});
test('reduced motion prevents animation',()=>{const f=setup(true);const c=attachHoloCard(f.e);f.move();assert.equal(f.jobs.size,0);c.destroy();f.close();});
test('live reduced motion change cancels pending frame',()=>{const f=setup();const c=attachHoloCard(f.e);f.move();f.mq.matches=true;f.mq.dispatchEvent(new f.w.Event('change'));assert.equal(f.jobs.size,0);assert.equal(f.e.style.getPropertyValue('--holo-rx'),'0.000deg');c.destroy();f.close();});
test('disabled prevents animation',()=>{const f=setup();const c=attachHoloCard(f.e,{disabled:true});f.move();assert.equal(f.jobs.size,0);c.destroy();f.close();});
test('destroy restores styles, attrs, existing class and removes listeners',()=>{const f=setup();f.e.className='custom holo-card';f.e.dataset.holoFinish='original';f.e.style.setProperty('--holo-x','30%','important');const before=f.e.getAttribute('style');const c=attachHoloCard(f.e);f.move();c.destroy();c.destroy();assert.equal(f.jobs.size,0);assert.equal(f.e.getAttribute('style'),before);assert.equal(f.e.dataset.holoFinish,'original');assert.equal(f.e.className,'custom holo-card');f.move();f.mq.dispatchEvent(new f.w.Event('change'));assert.equal(f.jobs.size,0);f.close();});
test('remount cleans the previous controller',()=>{const f=setup();const a=attachHoloCard(f.e);const b=attachHoloCard(f.e,{finish:'gold-foil'});a.destroy();assert.equal(f.e.dataset.holoFinish,'gold-foil');b.destroy();assert.equal(f.e.className,'');f.close();});
test('gloss and damping bounded',()=>{const f=setup();const c=attachHoloCard(f.e,{gloss:20,damping:20});assert.equal(f.e.style.getPropertyValue('--holo-gloss'),'1');f.move();f.flush();c.destroy();f.close();});

test('pop layer defaults to 32px and can be a late-added child',()=>{const f=setup();const c=attachHoloCard(f.e);const img=f.w.document.createElement('img');img.dataset.holoPop='';f.e.append(img);assert.equal(f.e.dataset.holoPopOut,'true');assert.equal(f.e.style.getPropertyValue('--holo-pop-depth'),'32px');assert.ok(f.e.querySelector('[data-holo-pop]'));c.destroy();assert.equal(img.hasAttribute('data-holo-pop'),true);f.close();});
test('pop depth clamps to physical 26–36px range',()=>{const f=setup();let c=attachHoloCard(f.e,{popDepth:200});assert.equal(f.e.style.getPropertyValue('--holo-pop-depth'),'36px');c.destroy();c=attachHoloCard(f.e,{popDepth:-9});assert.equal(f.e.style.getPropertyValue('--holo-pop-depth'),'26px');c.destroy();f.close();});
test('invalid depth uses safe default',()=>{const f=setup();const c=attachHoloCard(f.e,{popDepth:NaN});assert.equal(f.e.style.getPropertyValue('--holo-pop-depth'),'32px');c.destroy();f.close();});
test('popOut false flattens only subject depth',()=>{const f=setup();const c=attachHoloCard(f.e,{popOut:false});assert.equal(f.e.dataset.holoPopOut,'false');assert.equal(f.e.style.getPropertyValue('--holo-pop-depth'),'0px');f.move();f.flush();assert.equal(f.e.style.getPropertyValue('--holo-ry'),'14.000deg');c.destroy();f.close();});
test('pop shadow follows tilt and returns at rest',()=>{const f=setup();const c=attachHoloCard(f.e);f.move();f.flush();assert.equal(f.e.style.getPropertyValue('--holo-shadow-x'),'-7.000px');assert.equal(f.e.style.getPropertyValue('--holo-shadow-y'),'17.600px');f.e.dispatchEvent(new f.w.Event('pointerleave'));f.flush();assert.equal(f.e.style.getPropertyValue('--holo-shadow-x'),'0.000px');assert.equal(f.e.style.getPropertyValue('--holo-shadow-y'),'12.000px');c.destroy();f.close();});
test('destroy restores previous pop data, depth and shadow priorities',()=>{const f=setup();f.e.dataset.holoPopOut='custom';f.e.style.setProperty('--holo-pop-depth','42px','important');f.e.style.setProperty('--holo-shadow-x','7px');const before=f.e.getAttribute('style');const c=attachHoloCard(f.e,{popOut:false});f.move();c.destroy();assert.equal(f.e.getAttribute('style'),before);assert.equal(f.e.dataset.holoPopOut,'custom');f.close();});
test('reduced motion change neutralizes dynamic pop shadows',()=>{const f=setup();const c=attachHoloCard(f.e);f.move();f.flush();f.mq.matches=true;f.mq.dispatchEvent(new f.w.Event('change'));assert.equal(f.e.style.getPropertyValue('--holo-shadow-x'),'0.000px');assert.equal(f.jobs.size,0);c.destroy();f.close();});
