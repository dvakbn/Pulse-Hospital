const assert=require('node:assert/strict'),fs=require('node:fs');
const {JSDOM,VirtualConsole,ResourceLoader}=require(process.env.JSDOM_PATH || 'jsdom');
class LocalOnly extends ResourceLoader{
  fetch(url){const u=new URL(url);if(u.origin!=='https://pulse-test.invalid')throw new Error('Unexpected fetch origin '+u.origin);const path='.'+u.pathname;return Promise.resolve(fs.readFileSync(path));}
}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function open(path){
  const vc=new VirtualConsole(), errors=[];
  vc.on('jsdomError',e=>errors.push(e.message));
  const dom=new JSDOM(fs.readFileSync(path.split('?')[0],'utf8'),{url:'https://pulse-test.invalid/'+path,runScripts:'dangerously',resources:new LocalOnly,pretendToBeVisual:true,virtualConsole:vc,beforeParse(w){w.HTMLElement.prototype.scrollIntoView=()=>{};w.matchMedia=()=>({matches:true,addEventListener(){},removeEventListener(){}});w.IntersectionObserver=class{observe(){} unobserve(){} disconnect(){}};w.ResizeObserver=class{observe(){} unobserve(){} disconnect(){}}}});
  await new Promise(resolve=>dom.window.addEventListener('load',resolve,{once:true}));assert.deepEqual(errors,[],path);
  assert.ok(dom.window.document.querySelector('main h1, main h2'),path);
  assert.equal(dom.window.document.querySelectorAll('a[href*="wa.me"]').length,0,path);
  return dom;
}
(async()=>{
 let n=0;
 for(const p of fs.readdirSync('.').filter(p=>p.endsWith('.html'))){const d=await open(p);d.window.close();n++}
 console.log('PASS',n,'page scripts initialize; no runtime errors or direct WhatsApp links');
 const d=await open('appointment.html?doctor=vijay-raina'),w=d.window,g=id=>w.document.getElementById(id),evt=(el,t)=>el.dispatchEvent(new w.Event(t,{bubbles:true,cancelable:true})),set=(id,v,t='input')=>{g(id).value=v;evt(g(id),t)};
 try {
  const tomorrow=new Date(Date.now()+19800000+86400000).toISOString().slice(0,10);
  assert.equal(g('doctor').value,'vijay-raina');assert.equal(g('doctor').disabled,true);
  set('date',tomorrow,'change');const slots=[...g('time').options].filter(o=>o.value&&!o.disabled);
  assert.equal(slots.length,24);
  set('time',slots[0].value,'change');set('patient','Sample Patient');set('phone','9876543210');
  g('sendOtp').click();await wait(550);set('otp','123456');g('verifyOtp').click();await wait(550);
  assert.equal(g('reviewButton').disabled,false);
  g('booking').querySelector('input[type=checkbox]').checked=true;
  evt(g('booking'),'submit');await wait(550);
  assert.equal(g('review').hidden,false);assert.match(g('review').textContent,/No appointment has been made/);
  set('time',slots[1].value,'change');assert.equal(g('review').hidden,true);
  evt(g('booking'),'submit');set('patient','Another Sample');await wait(550);assert.equal(g('review').hidden,true);assert.equal(g('reviewButton').disabled,false);
  evt(g('booking'),'submit');await wait(550);assert.equal(g('review').hidden,false);
  console.log('PASS doctor preselection, original 24 slots, demo OTP, stale preview prevention and retry');
 }finally{d.window.close();}
 const wa=await open('whatsapp.html');
 try {const w=wa.window,g=id=>w.document.getElementById(id);
  assert.match(g('main').textContent,/Demo WhatsApp reference: \+91 95998 39737/);
  g('waDate').value=new Date(Date.now()+19800000+86400000).toISOString().slice(0,10);
  g('waPreview').dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));
  assert.equal(g('waResult').hidden,false);assert.match(g('waMessage').value,/Please confirm availability/);
  g('waDoctor').value='vijay-raina';g('waDoctor').dispatchEvent(new w.Event('input',{bubbles:true}));
  assert.equal(g('waResult').hidden,true);
  console.log('PASS WhatsApp message preview remains local and clears on edit');
 }finally{wa.window.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
