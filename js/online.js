/* ------------------------------------------------------------------
   THE SHARED LEADERBOARD AND THE REVIEWS. Off while these two are
   empty: every browser then keeps only its own list, and reviews wait
   in it. To switch them on, make a free Supabase project and paste its address and its
   publishable key here. publish.md says how, step by step.
   The publishable key is meant to be public. Never put the secret key here.
   ------------------------------------------------------------------ */
const ONLINE={url:'https://nrdzpynsczxwzncayuva.supabase.co',key:'sb_publishable_udtc8gIyErHr-Kw0VEIzmA_J91dhXjP'};
/* Where "Buy us a khuushuur" leads: a payment link where people choose the amount, from Wire (https://pay.wire.mn/link/...), PayLink or
   anybody else. While it is empty, the game does not ask. Only the link: a key that starts with sk_ is secret, and everybody can read this file. */
const DONATE='https://pay.wire.mn/link/plink_pn65hj4zft62k4od5dgiaewcia';
/* true: whoever pays gets a crown for 24 hours. That needs the helper on Supabase (supabase/functions/khuushuur, publish.md says how), because only
   it may ask Wire whether somebody has paid. While this is false, the button simply opens the link above. */
const CROWN=true;

const Online=(()=>{
'use strict';
const ask=(q,o={})=>fetch(ONLINE.url.trim().replace(/\/+$/,'')+'/rest/v1/'+q,{...o,headers:{apikey:ONLINE.key.trim(),'Content-Type':'application/json',...o.headers},signal:AbortSignal.timeout(8000)}).then(r=>{if(!r.ok)throw Object.assign(Error('online '+r.status),{status:r.status});return r});
const num=v=>Math.max(0,Number(v)||0);
/* the helper: makes a payment page, and says whether it was paid. The secret key of Wire stays with it */
const shop=(q,o={})=>fetch(ONLINE.url.trim().replace(/\/+$/,'')+'/functions/v1/khuushuur'+q,{...o,cache:'no-store',signal:AbortSignal.timeout(15000)}).then(r=>{if(!r.ok)throw Error('helper '+r.status);return r.json()});
return{
 get on(){return!!(ONLINE.url&&ONLINE.key)},
 pay:n=>shop('',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({amount:n})}).then(r=>{if(!/^pi_\w+$/.test(r.id)||!/^https:\/\/pay\.wire\.mn\/c\/\w+$/.test(r.url))throw Error('helper answer');return r}),
 paid:id=>shop('?id='+encodeURIComponent(id)),
 /* a crown somebody was given by hand: the table crowns on Supabase, publish.md says how. The answer is when it was given, or nothing */
 gift:n=>shop('?name='+encodeURIComponent(n)),
 /* e: a finished walk, or a review if it has stars */
 send:e=>ask(e.stars?'reviews':'scores',{method:'POST',headers:{Prefer:'return=minimal'},body:JSON.stringify(e.stars?{name:e.n||null,stars:e.stars,comment:e.text,lang:e.lang}:{name:e.n,score:Math.round(e.s),km:e.k,home:!!e.w,eve:!!e.e,two:!!e.d})}),
 crash:e=>ask('crashes',{method:'POST',keepalive:true,headers:{Prefer:'return=minimal'},body:JSON.stringify(e)}),
 /* the best walk of everybody, best first; with since, only of the walks after that moment. Anything that does not look like a score is left out */
 top:since=>ask('scores?select=name,score,km,home,eve,two'+(since?'&created_at=gte.'+encodeURIComponent(since):'')+'&order=score.desc&limit=300').then(r=>r.json()).then(l=>{const seen=new Set();return(Array.isArray(l)?l:[]).filter(e=>e&&/^[\p{Lu}0-9]{3}$/u.test(e.name)&&!seen.has(e.name)&&seen.add(e.name)).map(e=>({n:e.name,s:num(e.score),k:num(e.km),w:e.home?1:0,e:e.eve?1:0,d:e.two?1:0}))}),
}})();

/* ------------------------------------------------------------------
   WHEN SOMETHING BREAKS, the game tells you: what the browser said,
   the place in the code, the stage, the level and the weapons. No names,
   no initials, and addresses are cut down to the file. Every fault goes
   once per browser and version, five at most each time the game is open.
   What cannot be sent waits. Only the game on the internet does this,
   not a copy you open on your own computer.
   ------------------------------------------------------------------ */
const Crash=(()=>{
'use strict';
const OURS=/\b(?:load|app|sw|game|render|models|sound|sounds-data|songs-data|logo|ending|share|online|words|landmarks|street|ubmap)\.js\b/,MOST=5;
const keep=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem('walk-'+k));localStorage.setItem('walk-'+k,JSON.stringify(v))}catch{return null}};
const tidy=s=>String(s||'').replace(/(?:https?|file|blob):[^\s)]*?([\w-]+\.(?:js|html))(?:\?[^\s:)]*)?(?=[:)\s]|$)/g,'$1').replace(/(?:https?|file|blob|data):[^\s)]+/g,'').replace(/[A-Za-z]:[\\/]\S+/g,'');
/* the database takes no invisible characters and no half of an emoji: with one of them in it the whole report would be refused */
const safe=(s,n)=>s.replace(/[\0-\x08\x0b-\x1f\x7f]/g,'').slice(0,n).replace(/[\ud800-\udbff](?![\udc00-\udfff])|(^|[^\ud800-\udbff])[\udc00-\udfff]/g,'$1');
const NO=[400,409,413,422],bare=x=>({what:('(short) '+x.what).replace(/[^ -~]+/g,' ').slice(0,300),spot:String(x.spot).replace(/[^ -~]+/g,' ').slice(0,600),version:x.version});
/* the game has no version number: the moment these files went online does it */
const version=()=>{const d=new Date(document.lastModified);return isNaN(d)?'':d.toISOString().slice(0,16).replace('T',' ')};
let sent=0,busy=false;
const me={anywhere:false,where:()=>({}),
 report(e,at=''){
  try{
   if(!Online.on||!(me.anywhere||location.protocol==='https:')||sent>=MOST)return;
   let spot=(tidy(e&&e.stack).split('\n').filter(l=>OURS.test(l)).slice(0,5).map(l=>l.trim()).join(' < ')||tidy(at));spot=safe(spot,600);if(!OURS.test(spot))return;      // somebody else's fault: an extension, or the browser
   const what=safe(tidy(e&&e.message||e).trim(),300)||'?',v=version(),k=what+' @ '+spot.split(' < ')[0],told=keep('told'),old=told&&told.v===v&&Array.isArray(told.k)?told.k:[];if(old.includes(k))return;
   sent++;keep('told',{v,k:[...old,k].slice(-40)});let where={};try{where=me.where()}catch{}
   keep('broken',[...(keep('broken')||[]),{what,spot,version:v,...where}].slice(-MOST));me.post();
  }catch{}},
 async post(){
  if(busy||!Online.on||!(me.anywhere||location.protocol==='https:'))return;busy=true;
  try{for(;;){const l=keep('broken')||[];if(!l.length)break;
   try{await Online.crash(l[0])}catch(e){if(!NO.includes(e.status))break;try{await Online.crash(bare(l[0]))}catch(e){if(!NO.includes(e.status))break}}      // refused: once more in plain letters. If they do not want that either, the rest do not wait for it
   keep('broken',(keep('broken')||[]).slice(1))}}finally{busy=false}}};
addEventListener('error',e=>{if(e.message)me.report(e.error||e.message,e.filename+':'+e.lineno+':'+e.colno)});
addEventListener('unhandledrejection',e=>{if(e.reason&&e.reason.stack)me.report(e.reason)});
return me})();

/* ------------------------------------------------------------------
   A NEWER GAME. The page knows when its files went online, and asks the
   server now and then whether that is still so. get() fetches every file
   again before the page reloads, or the browser would mix old and new ones.
   ------------------------------------------------------------------ */
const Fresh=(()=>{
'use strict';
const EVERY=3e5;let at=-1e9,found=0,mine=Date.parse(document.lastModified);
const tried=v=>{try{if(v)sessionStorage.setItem('walk-fresh',v);return+sessionStorage.getItem('walk-fresh')||0}catch{return 0}};
return{
 get out(){return found>0},
 async look(){
  if(!/^http/.test(location.protocol)||performance.now()-at<EVERY)return found>0;at=performance.now();
  try{const r=await fetch(location.pathname,{method:'HEAD',cache:'no-store',signal:AbortSignal.timeout(8000)}),t=r.ok?Date.parse(r.headers.get('last-modified')):NaN;if(t-mine>6e4&&t!==tried())found=t}catch{}
  return found>0},
 async get(){tried(found);const all=[location.pathname,...[...document.scripts].map(s=>s.src).filter(s=>s.startsWith(location.origin))];await Promise.race([Promise.allSettled(all.map(u=>fetch(u,{cache:'reload'}).then(r=>r.arrayBuffer()))),new Promise(r=>setTimeout(r,2e4))]);location.reload()},
}})();
