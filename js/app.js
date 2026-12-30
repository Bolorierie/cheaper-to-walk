/* ------------------------------------------------------------------
   THE GAME AS AN APP. It can sit on the home screen of a phone with its
   own icon, open without the bar of the browser and play without
   internet. manifest.webmanifest gives the name and the icon, sw.js
   answers when there is no internet, and this file does the rest. It
   only wakes up on the internet: a copy that you open by double-clicking
   works as it always did.
   ------------------------------------------------------------------ */
window.App=(()=>{
'use strict';
const local=/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname),web=location.protocol==='https:'||local&&/^http/.test(location.protocol);
const ua=navigator.userAgent,apple=/iPhone|iPad|iPod/.test(ua)||/Macintosh/.test(ua)&&navigator.maxTouchPoints>1,phone=()=>matchMedia('(hover: none) and (pointer: coarse)').matches;
const inside=/FBAN|FBAV|FB_IAB|Instagram|Messenger|Line\/|TikTok|musical_ly/.test(ua);      // the small browser inside another app: it cannot put anything on the home screen
const installed=()=>navigator.standalone===true||matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches&&phone();
let ask=null,lang=null;try{lang=JSON.parse(localStorage.getItem('walk-lang'))}catch{}
const mn=()=>(lang||(/^mn/i.test(navigator.language||'')?'mn':'en'))==='mn';
/* An iPhone gives the icon a storage of its own, so there everybody would start from nothing. While you are shown how to do it, the address
   carries what you have (not the walk you are on), and the icon remembers the address. It is read once, if there is nothing yet. */
const LEAVE=['walk-unsent','walk-broken','walk-told','walk-kept','walk-beat','walk-above'],LONG=2e4;
function pack(){const o={};try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith('walk-')&&!LEAVE.includes(k)&&localStorage.getItem(k).length<6000)o[k.slice(5)]=localStorage.getItem(k)}}catch{}const s=encodeURIComponent(JSON.stringify(o));return s.length<LONG?s:''}
function unpack(){
 const h=location.hash;if(!h.startsWith('#save='))return;
 try{if(navigator.standalone===true&&!Object.keys(localStorage).some(k=>k.startsWith('walk-'))){const o=JSON.parse(decodeURIComponent(h.slice(6)));for(const k in o)if(/^\w{1,20}$/.test(k)&&typeof o[k]==='string'){JSON.parse(o[k]);localStorage.setItem('walk-'+k,o[k])}}}catch{}
 try{history.replaceState(null,'',location.pathname+location.search)}catch{}}
const carry=on=>{if(apple)try{const s=on&&pack();history.replaceState(null,'',location.pathname+location.search+(s?'#save='+s:''))}catch{}};
/* A whole copy of this version, for when there is no internet. It is made while you are not walking, from files the browser has just loaded.
   Of the four long calm pieces only the one of your song goes in: they are the biggest files of all.
   The page goes in last: sw.js only uses a copy that has it. Files of two versions never mix: they all carry the moment they went online. */
async function keep(){
 const v=Date.parse(document.lastModified),name='walk-game-'+String(v).padStart(14,'0'),home=new URL('./',location.href).href,c=await caches.open(name);
 if(!await c.match(home)){
  try{
   const list=[...new Set([...[...document.scripts].map(s=>s.src).filter(s=>s.startsWith(home)),...['js/songs-data.js',...(Sound.BEAT?Sound.TUNES.map(k=>'js/song-'+k+'.js'):[]),'js/calm-'+Sound.band.want+'.js'].map(f=>home+f)])];
   const fits=r=>r.ok&&Math.abs(Date.parse(r.headers.get('last-modified'))-v)<6e4;
   for(const u of[...list,home]){let r=await fetch(u,{priority:'low'});if(r.status===404&&u!==home)continue;if(!fits(r))r=await fetch(u,{priority:'low',cache:'reload'});      // the browser may still have the one from before the update
    if(!fits(r))throw Error('not this version: '+u);await c.put(u,r)}
  }catch(e){await caches.delete(name);throw e}}
 for(const k of await caches.keys())if(k.startsWith('walk-game-')&&k!==name)await caches.delete(k);
 for(const u of new Set(performance.getEntriesByType('resource').map(e=>e.name).filter(u=>/^https:\/\/fonts\.(googleapis|gstatic)\.com\//.test(u))))await fetch(u,{credentials:'omit'}).then(r=>r.arrayBuffer()).catch(()=>{});
 me.kept=true}
const me={kept:false,installed,apple,inside,
 /* can this phone still add it? */
 get can(){return web&&phone()&&!installed()},
 /* 'ask': the browser asks by itself, 'inside': open it in a real browser first, 'apple' and 'menu': you do it by hand */
 get how(){return ask?'ask':inside?'inside':apple?'apple':'menu'},
 async add(){if(!ask)return false;const a=ask;ask=null;a.prompt();const c=await a.userChoice.catch(()=>null);return!!c&&c.outcome==='accepted'},
 carry,pack,changed:()=>{}};
if(!web)return me;
unpack();
addEventListener('beforeinstallprompt',e=>{if(!phone())return;e.preventDefault();ask=e;me.changed()});
addEventListener('appinstalled',()=>{ask=null;me.changed()});
/* its name, in your language. An iPhone reads it from the page instead */
if(apple){const m=document.querySelector('meta[name="apple-mobile-web-app-title"]');if(m&&mn())m.content='Алхсан нь хямд'}
else{const l=document.createElement('link');l.rel='manifest';l.href=mn()?'manifest-mn.webmanifest':'manifest.webmanifest';document.head.append(l)}
if('serviceWorker'in navigator&&'caches'in window)addEventListener('load',()=>{
 navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(()=>navigator.serviceWorker.ready).then(()=>{
  if(installed())navigator.storage?.persist?.().catch(()=>{});let tries=0;
  const t=setInterval(()=>{const m=window.walk?.mode;if(document.hidden||!navigator.onLine||!m||m==='play'||window.Load?.on)return;if(++tries>3){clearInterval(t);return}      // three times at most, then again the next time you open the game
   if(me.busy)return;me.busy=true;keep().then(()=>clearInterval(t)).catch(e=>console.info('no copy yet:',e&&e.message)).finally(()=>{me.busy=false})},4000)}).catch(()=>{})});
return me})();
