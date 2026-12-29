/* ------------------------------------------------------------------
   THE GAME WITHOUT INTERNET. The browser runs this file beside the
   page (js/app.js starts it). With internet nothing changes: every file
   still comes from the server, so an update reaches everybody as before.
   Only when the server does not answer does the copy step in that
   js/app.js has put away. Scores and reviews never pass through here.
   ------------------------------------------------------------------ */
'use strict';
const HOME=new URL('./',self.location).href,GAME='walk-game-',FONTS='walk-fonts',WAIT=6000;      // WAIT: ms until a page that does not come is taken from the copy
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
/* the newest copy that is complete: the page itself is always put away last */
async function saved(what){
 for(const k of(await caches.keys()).filter(k=>k.startsWith(GAME)).sort().reverse()){const c=await caches.open(k);if(await c.match(HOME,{ignoreVary:true}))return c.match(what,{ignoreSearch:true,ignoreVary:true})}}
const copied=new Set();                           // pages that were started from the copy: they get the rest of it too, never half old and half new
async function page(e){
 const old=await saved(HOME).catch(()=>{});if(!old)return fetch(e.request);
 let t;try{const r=await Promise.race([fetch(e.request),new Promise((ok,no)=>{t=setTimeout(no,WAIT)})]);if(r.ok||r.type==='opaqueredirect')return r}catch{}finally{clearTimeout(t)}
 if(e.resultingClientId)copied.add(e.resultingClientId);return old}
async function file(e){
 const r=e.request;if(copied.has(e.clientId)&&r.cache!=='reload'){const c=await saved(r.url).catch(()=>{});if(c)return c}
 /* the recordings are asked for anew every time. They are the same in every version, so they do not wait for a server that is asleep */
 const late=r.cache==='no-cache'?new Promise((ok,no)=>setTimeout(no,WAIT,Error('late'))):0;
 let n,x;try{const f=fetch(r);if(late)f.catch(()=>{});n=await(late&&await saved(r.url).catch(()=>{})?Promise.race([f,late]):f);if(n.ok)return n}catch(f){x=f}
 const c=await saved(r.url).catch(()=>{});if(c||n)return c||n;throw x}
/* the letters never change, so they are fetched once */
async function font(r){
 const c=await caches.open(FONTS),had=await c.match(r.url,{ignoreVary:true});if(had)return had;
 const n=await fetch(r.url,{mode:'cors',credentials:'omit'});if(n.ok)await c.put(r.url,n.clone()).catch(()=>{});return n}
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);if(r.method!=='GET')return;
 if(u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com'){e.respondWith(font(r).catch(()=>fetch(r)));return}
 if(!u.href.startsWith(HOME))return;
 if(r.mode==='navigate'){const p=u.origin+u.pathname;if(p===HOME||p===HOME+'index.html')e.respondWith(page(e));return}
 e.respondWith(file(e))});
