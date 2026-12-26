/* ------------------------------------------------------------------
   THE SHARED LEADERBOARD AND THE REVIEWS. Off while these two are
   empty: every browser then keeps only its own list, and reviews wait
   in it. To switch them on, make a free Supabase project and paste its address and its
   publishable key here. publish.md says how, step by step.
   The publishable key is meant to be public. Never put the secret key here.
   ------------------------------------------------------------------ */
const ONLINE={url:'https://nrdzpynsczxwzncayuva.supabase.co',key:'sb_publishable_udtc8gIyErHr-Kw0VEIzmA_J91dhXjP'};

const Online=(()=>{
'use strict';
const ask=(q,o={})=>fetch(ONLINE.url.trim().replace(/\/+$/,'')+'/rest/v1/'+q,{...o,headers:{apikey:ONLINE.key.trim(),'Content-Type':'application/json',...o.headers},signal:AbortSignal.timeout(8000)}).then(r=>{if(!r.ok)throw Object.assign(Error('online '+r.status),{status:r.status});return r});
const num=v=>Math.max(0,Number(v)||0);
return{
 get on(){return!!(ONLINE.url&&ONLINE.key)},
 /* e: a finished walk, or a review if it has stars */
 send:e=>ask(e.stars?'reviews':'scores',{method:'POST',headers:{Prefer:'return=minimal'},body:JSON.stringify(e.stars?{name:e.n||null,stars:e.stars,comment:e.text,lang:e.lang}:{name:e.n,score:Math.round(e.s),km:e.k,home:!!e.w,eve:!!e.e,two:!!e.d})}),
 /* the best walk of everybody, best first. Anything that does not look like a score is left out */
 top:()=>ask('scores?select=name,score,km,home,eve,two&order=score.desc&limit=300').then(r=>r.json()).then(l=>{const seen=new Set();return(Array.isArray(l)?l:[]).filter(e=>e&&/^\p{Lu}{3}$/u.test(e.name)&&!seen.has(e.name)&&seen.add(e.name)).map(e=>({n:e.name,s:num(e.score),k:num(e.km),w:e.home?1:0,e:e.eve?1:0,d:e.two?1:0}))}),
}})();
