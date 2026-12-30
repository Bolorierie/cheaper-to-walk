/* ------------------------------------------------------------------
   SOUND. Plays the recordings listed in sounds-data.js.
   MIX sets how loud each one is, how much its pitch may vary, and the
   shortest gap in milliseconds before it can play again.
   ------------------------------------------------------------------ */
const Sound=(()=>{
'use strict';
let DATA=window.SOUND_DATA||{};
/* name: [volume, pitch variation, gap] */
const MIX={rain:[.10,0,0],thunder:[.30,.10,900],swing:[.20,.12,90],hit:[.16,.18,55],die:[.18,.18,95],hurt:[.55,.06,260],bell:[.15,.02,2400],zap:[.20,.12,160],salt:[.13,.15,90],
 throw:[.16,.15,120],glass:[.24,.12,160],crows:[.24,.08,900],step:[.11,.10,150],soul:[.16,0,75],soup:[.90,.06,100],magnet:[.40,0,200],flare:[.60,.05,200],urn:[.32,.12,80],chest:[.45,.03,0],level:[.36,.02,0],
 bark:[.34,.10,2600],taxi:[.60,.03,0],four:[.62,.03,0],gandan:[.55,.02,0],
 block:[.50,.10,90],parry:[.62,.05,90],
 yard:[.17,.02,3800],cab:[.11,.10,4500],smog:[.10,.10,400],drop:[.13,.14,220],sheet:[.09,.16,260],lash:[.20,.12,90],bones:[.34,.12,90],pop:[.20,.10,300],burst:[.28,.12,140],laser:[.11,.08,200],ting:[.20,.10,110],yelp:[.40,.06,260],
 click:[.55,.08,40],hover:[.20,.04,45],bats:[.40,.12,600],groan:[.52,.07,600],hound:[.70,.03,0],widow:[.72,.03,0],count:[.72,.03,0],boss:[.75,.05,0],over:[.70,0,0],dawn:[.62,0,0],
 open:[.44,.04,0],page:[.75,.08,60],shut:[.28,.04,0],coins:[.65,.04,400],chop:[.20,.12,1100],moo:[.42,.10,3500],vest:[.45,.06,200],tag:[.40,.03,200],
 cpu:[.80,.04,0],cool:[.60,.04,0],psu:[.50,.04,0],paste:[.55,.06,0],tower:[.34,.04,0],ssd:[.60,.04,0],wifi:[.34,.02,0],ram:[.75,.04,0],macro:[.6,.04,0],pass:[.5,.04,0],screen:[.5,.04,0],charm:[.35,.04,0],fibre:[.5,.04,0],hub:[.34,.02,0],snap:[.60,.03,0],singer:[.62,.03,0],meter:[.66,.02,0],out:[.60,.02,0],lit:[.40,.03,0],conductor:[.62,.03,0],kbin:[.40,.12,120],klid:[.42,.10,120],ktyre:[.24,.14,120],kice:[.26,.12,120],type:[.50,.05,0],glare:[.55,.04,0],punch:[.26,.14,50],smash:[.42,.10,60],tramo:[.42,.03,0],trams:[.42,.03,0],beep:[.30,0,40],boom:[.80,.04,200]};      // the parts: named like their entries in RIG
const SAME={cab:'taxi',smog:'salt',drop:'glass',sheet:'page',macro:'cpu',pass:'coins',screen:'cool',charm:'gandan',fibre:'ssd',hub:'wifi',snap:'groan',meter:'taxi',out:'shut',lit:'cool',conductor:'groan',singer:'groan',kbin:'metal',klid:'metal',ktyre:'salt',kice:'chop',glare:'flare',boom:'boss'};      // quieter uses of a recording that is already here
/* The speaker of a phone plays almost nothing below 400 Hz. There these get their middle lifted, by so many dB, so that you still hear them;
   with earphones on a phone they are only a little crisper. A snowball is nothing but a thud, so on a phone a step in the snow lands with it. */
const LIFT={block:18,over:12,chop:12,laser:12,urn:10,flare:8},WITH={salt:['step',.15]};
const small=()=>matchMedia('(hover: none) and (pointer: coarse)').matches;
const TURN={bell:0};                            // these play their clips one after another, so the car alarm never sounds the same twice in a row
const VOL=2.8;                                  // everything together
let ac=null,out=null,muted=false,street=null,fx=null,rainGain=null,rainLevel=.8;const buf={},last={};let voices=0;
/* Money: each note picked up soon after the last one plays a step higher, up two octaves and back down again. */
const loud={street:1,fx:1,song:1,walk:1};               // the sliders, 0 to 1
const LADDER=[0,2,4,7,9,12,14,16,19,21,24,21,19,16,14,12,9,7,4,2],SOON=700;let rung=0;
const bytes=u=>{const b=atob(u),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a.buffer};
function wake(){
 if(!ac){try{ac=new(window.AudioContext||window.webkitAudioContext)()}catch{return}
  out=ac.createDynamicsCompressor();out.threshold.value=-16;out.ratio.value=5;const g=ac.createGain();g.gain.value=muted?0:VOL;const lim=ac.createDynamicsCompressor();lim.threshold.value=-5;lim.knee.value=2;lim.ratio.value=20;lim.attack.value=.001;lim.release.value=.12;const trim=ac.createGain();trim.gain.value=.86;street=ac.createGain();fx=ac.createGain();street.gain.value=loud.street**2;fx.gain.value=loud.fx**2;street.connect(out);fx.connect(out);out.connect(g).connect(lim).connect(trim).connect(ac.destination);out.master=g;air=ac.createGain();air.gain.value=0;air.connect(lim);air.lim=lim;
  fill();
 }
 if(ac.state!=='running')ac.resume().catch(()=>{});
 if(want&&!tune)sing();
}
function fill(){for(const k in DATA)DATA[k].forEach((d,i)=>ac.decodeAudioData(bytes(d)).then(b=>{(buf[k]=buf[k]||[])[i]=b;if(k==='rain'&&i===0)loopRain()}).catch(e=>console.warn('sound',k,i,e.message)));}
/* the recordings, when they arrive after this file (js/load.js) */
const data=d=>{DATA=d;if(ac)fill()};
function loopRain(){const s=ac.createBufferSource();s.buffer=buf.rain[0];s.loop=true;rainGain=ac.createGain();rainGain.gain.value=0;s.connect(rainGain).connect(street);s.start()}
function rain(v){rainLevel=v;if(rainGain)rainGain.gain.setTargetAtTime(v*MIX.rain[0]*(tune&&tune.on||disc.on?DUCK:band.on&&band.heat?.6:1),ac.currentTime,.5)}
/* The menu songs take turns. songs-data.js is big, so it is loaded only when the menu first plays; the street is quieter meanwhile. */
const SONGS=[['snow',3],['ice',.65]],DUCK=.45;     // the first one was recorded much quieter than the second
let air=null,want=false,tune=null,turn=0,asked=false,hush=0;
function songs(v){want=v;sing()}
function sing(){
 if(!ac)return;const on=want&&!muted&&!document.hidden&&loud.song>0;
 air.gain.setTargetAtTime(on&&!trying()?loud.song**2:0,ac.currentTime,on&&!trying()?.5:.22);clearTimeout(hush);
 if(on){if(!tune)next()}else if(tune)hush=setTimeout(()=>{const t=tune;tune=null;turn++;if(t&&t.s)t.s.stop()},1200);
}
const after=[];                                   // who is waiting for the songs
function next(){
 if(!window.SONG_DATA){next.load(sing);return}
 const[k,lv]=SONGS[turn%SONGS.length],me=tune={};
 ac.decodeAudioData(bytes(window.SONG_DATA[k])).then(b=>{if(tune!==me)return;const s=me.s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;g.gain.value=lv;s.connect(g).connect(air);me.on=k;
  s.onended=()=>{if(tune===me){tune=null;turn++;sing()}};s.start(ac.currentTime+.4)}).catch(e=>{console.warn('song',k,e.message);tune=null;want=false});
}
/* The karaoke plays the second menu song, a little faster, and asks here where in the beat it is. first: where its first beat falls, from: the beat
   it starts at, over and to: the bars it goes round in, lv: how loud. The clock is that of the sound card, less what the speakers are behind. On
   every beat a thud goes under it and between two of them a step in the snow, both recordings that are already here. */
const STAGE={k:'ice',bpm:85,rate:1.12,first:.03,from:16,over:32,to:64,lv:.95},SPB=60/STAGE.bpm;
const disc={b:null,s:null,g:null,at:0,on:0,due:0,busy:0};
function ready(){if(!ac||disc.b||disc.busy)return;if(!window.SONG_DATA){next.load(()=>{disc.busy=0;ready()},()=>{disc.busy=0});disc.busy=1;return}
 disc.busy=1;ac.decodeAudioData(bytes(window.SONG_DATA[STAGE.k])).then(b=>{
  /* the end of the round runs into what comes before its beginning, so that you do not hear where it goes back */
  const N=Math.round(b.sampleRate*.06),a=Math.round((STAGE.first+STAGE.over*SPB)*b.sampleRate),e=Math.round((STAGE.first+STAGE.to*SPB)*b.sampleRate);
  for(let c=0;c<b.numberOfChannels;c++){const x=b.getChannelData(c),was=x.slice(a-N,a);for(let i=0;i<N;i++){const w=i/N;x[e-N+i]=x[e-N+i]*(1-w)+was[i]*w}}
  disc.b=b;disc.busy=0}).catch(()=>{})}
const beats=t=>((t-disc.at)*STAGE.rate)/SPB+STAGE.from;
function stage(v,low){
 if(!ac)return;if(!v){if(disc.on){disc.on=0;const s=disc.s;disc.g.gain.setTargetAtTime(0,ac.currentTime,.18);disc.s=null;setTimeout(()=>{try{s.stop()}catch{}},900)}return}
 if(!disc.b){ready();return}
 if(!disc.on){const s=disc.s=ac.createBufferSource(),g=disc.g=ac.createGain();s.buffer=disc.b;s.playbackRate.value=STAGE.rate;s.loop=true;s.loopStart=STAGE.first+STAGE.over*SPB;s.loopEnd=STAGE.first+STAGE.to*SPB;g.gain.value=0;s.connect(g).connect(air.lim);disc.at=ac.currentTime+.06;s.start(disc.at,STAGE.first+STAGE.from*SPB);disc.on=1;disc.due=STAGE.from}
 disc.g.gain.setTargetAtTime(muted||document.hidden?0:loud.walk**2*STAGE.lv*(low?.3:1),ac.currentTime,.15);
 const now=beats(ac.currentTime);if(disc.due<now-.5)disc.due=Math.ceil(now*2)/2;
 while(disc.due<now+.4){const half=disc.due%1,t=disc.at+(disc.due-STAGE.from)*SPB/STAGE.rate;if(!muted&&!low)under(half?'step':'block',half?.10:disc.due%4?.34:.5,half?2400:170,half?'highpass':'lowpass',t);disc.due+=.5}
}
function under(k,v,f,type,t){const b=(buf[k]||[]).filter(Boolean)[0];if(!b)return;const s=ac.createBufferSource(),g=ac.createGain(),q=ac.createBiquadFilter();s.buffer=b;q.type=type;q.frequency.value=f;g.gain.value=v;s.connect(q).connect(g).connect(fx);s.start(Math.max(t,ac.currentTime))}
/* which beat you hear right now, or null */
const beat=()=>disc.on&&ac.state==='running'?beats(ac.currentTime-Math.min(.25,ac.outputLatency||ac.baseLatency||0)):null;
next.load=(f,no)=>{after.push([f,no]);if(asked)return;asked=true;const s=document.createElement('script'),done=i=>{for(const a of after.splice(0))if(a[i])a[i]()};s.src='js/songs-data.js';s.onload=()=>done(0);s.onerror=()=>{asked=false;done(1)};document.head.append(s)};
document.addEventListener('visibilitychange',()=>{sing();if(document.hidden&&disc.on)disc.g.gain.setTargetAtTime(0,ac.currentTime,.05);if(document.hidden)hushCalm(.05);if(document.hidden&&band.on){band.said='';band.g.gain.cancelScheduledValues(ac.currentTime);band.g.gain.setTargetAtTime(0,ac.currentTime,.05)}});
/* ------------------------------------------------------------------
   THE MUSIC OF THE WALK. Four songs to choose from, each in a file of its own (song-warm.js and so on) that is loaded when it is first needed.
   A song comes in parts. Every part is a loop of whole bars and they all start together, so they never drift apart: what changes is only which
   of them you hear. heat is how hot the fight is: 0 you are walking, 1 to 3 a combo that grows, 4 a boss, and then everything plays. A part has
   at: the heat it joins at, last: the last one it is heard at, db: how loud it is on average, soft: it swells instead of starting on the beat,
   bars: how long it is, from: the second its first bar begins at, len and pad: how long the recording is and what a decoder drops in front, hz: the
   rate it is opened at to save room, one: left and right are the same.
   Every time it starts, it starts somewhere else (from), on the first beat of eight bars.
   At heat 0 none of it plays (and at the moment never, see BEAT). Then you hear the CALM piece that belongs to the song, two to six minutes of real music (calm-warm.js and so on). It
   gives way to the beat, waits, and goes on from where it was: it does not begin again because of a combo, nor because of a new walk.
   ------------------------------------------------------------------ */
/* BEAT false: the loops stay silent, also with a combo and a boss. The calm piece plays all the way, and nothing of song-*.js is fetched. true: they are back */
const BEAT=false;
const HEAT=[0,.66,.8,.92,1],COOL=2.2,SPAN=8;      // HEAT: how loud all of it is, COOL: seconds until it goes down one step, SPAN: bars
const TUNES=['warm','bounce','drive','hard'],SHOW=BEAT?[0,8,10.6,13.2,15.8,18.4]:[0,3,6,9,12,15];      // SHOW: the second every heat begins at when you try a song out, and the end
const band={want:'warm',k:'',no:0,song:null,parts:[],on:false,busy:false,heat:0,cool:0,g:null,f:null,at:0,from:0,said:'',show:-1};      // want: the one you chose, k: the one that is loaded, no: when it could not be loaded, show: seconds you have been trying it out, or -1, from: the eight bars it started at
function use(song,k){hushBand(.1);for(const p of song.parts)p.v=10**((p.db-mean(p))/20);band.song=song;band.k=k;band.said=''}
/* how loud a part is by itself, so that a quiet recording and a loud one can be asked for the same */
function mean(p){const x=p.b.getChannelData(0);let s=0,n=0;for(let i=0;i<x.length;i+=5){s+=x[i]*x[i];n++}return 10*Math.log10(s/n+1e-7)}
/* from second a, so many seconds, as a loop: its end runs into what comes before its beginning, so that you do not hear where it goes back */
function loopOf(b,a,secs,one){
 const r=b.sampleRate,A=Math.round(a*r),L=Math.round(secs*r),N=Math.min(A,Math.round(r*.06)),C=one?1:b.numberOfChannels,o=ac.createBuffer(C,L,r);
 for(let c=0;c<C;c++){const x=b.getChannelData(c),y=o.getChannelData(c);y.set(x.subarray(A,A+L));for(let i=0;i<N;i++){const w=i/N,k=L-N+i;y[k]=y[k]*(1-w)+x[A-N+i]*w}}
 return o}
const opener=hz=>{try{return hz?new OfflineAudioContext(1,1,hz):ac}catch{return ac}};
const unpack=d=>Promise.all(d.parts.map(p=>opener(p.hz).decodeAudioData(bytes(p.d)).then(b=>({b:loopOf(b,p.from+(b.duration>p.len+.02?p.pad:0),p.bars*240/d.bpm,p.one),at:p.at,last:p.last,db:p.db,soft:p.soft})))).then(parts=>({bpm:d.bpm,parts}));
const fetchTune=(k,what='song')=>new Promise((ok,no)=>{if(window[what==='song'?'TUNES':'CALM']?.[k]){ok();return}const e=document.createElement('script');e.src='js/'+what+'-'+k+'.js';e.onload=ok;e.onerror=()=>no(Error('no '+e.src));document.head.append(e);e.addEventListener('load',()=>e.remove());e.addEventListener('error',()=>e.remove())});
function readyBand(){
 const k=band.want;if(!ac||band.k===k||band.busy||performance.now()-band.no<15e3&&band.no)return;band.busy=true;
 fetchTune(k).then(()=>unpack(window.TUNES[k])).then(s=>{delete window.TUNES[k];band.no=0;if(k===band.want){use(s,k);sing()}}).catch(e=>{band.no=performance.now();console.warn('music',e&&e.message)}).finally(()=>{band.busy=false})}
/* k: the song you chose. hear: play it to me, from walking to a boss */
function pick(k,hear){if(!TUNES.includes(k))k=TUNES[0];if(band.want!==k){band.want=k;band.no=calm.no=0;hushCalm(.1);calm.k='';calm.d=calm.was=null;calm.open.clear()}if(hear){band.show=0;band.heat=0;hushBand(.1);hushCalm(.1);if(calm.was!=null){calm.pos=calm.was;calm.was=null}wake();sing()}}
const trying=()=>band.show>=0&&(BEAT?band.k===band.want&&(calm.k===band.want||!!calm.no):calm.k===band.want);
function shush(){if(band.show<0)return;band.show=-1;if(calm.was!=null){hushCalm(.2);calm.pos=calm.was;calm.was=null}sing()}
function playBand(){
 const t=ac.currentTime+.04,span=SPAN*240/band.song.bpm,from=band.from=trying()?0:Math.floor(Math.random()*8);band.at=t;band.g=ac.createGain();band.g.gain.value=0;band.f=ac.createBiquadFilter();band.f.type='lowpass';band.f.frequency.value=2e4;band.f.Q.value=.4;band.g.connect(band.f).connect(air.lim);
 band.parts=band.song.parts.map(p=>{const s=ac.createBufferSource(),g=ac.createGain();s.buffer=p.b;s.loop=true;g.gain.value=0;s.connect(g).connect(band.g);s.start(t,from*span%p.b.duration);return{p,s,g}});
 band.on=true;band.fresh=true;band.said=''}
function hushBand(slow=.5){
 if(!band.on)return;band.on=false;const l=band.parts,f=band.f;band.parts=[];band.g.gain.cancelScheduledValues(ac.currentTime);band.g.gain.setTargetAtTime(0,ac.currentTime,slow);setTimeout(()=>{for(const o of l)try{o.s.stop()}catch{}try{f.disconnect()}catch{}},slow*6000)}
/* The calm piece comes in parts of half a minute, so that a phone never has all of it open. Each runs into the next for CUT seconds.
   k: the one that is loaded, d: its parts, open: those that can be played, pos: where in it you are, in seconds, at: when it began, next: the part
   that comes next, was: where you were before you tried a song out */
const PAD=2112/44100,CUT=.06,LULL=12,SOFT=-37.5;      // LULL: seconds of street before it begins again, SOFT: how loud it is, dB
const calm={k:'',no:0,busy:false,d:null,open:new Map(),pos:0,on:false,at:0,next:0,g:null,f:null,l:[],said:'',was:null};
function readyCalm(){
 const k=band.want;if(!ac||calm.k===k||calm.busy||performance.now()-calm.no<15e3&&calm.no)return;calm.busy=true;
 fetchTune(k,'calm').then(()=>{const d=window.CALM[k];delete window.CALM[k];calm.no=0;if(k!==band.want)return;hushCalm(.1);calm.open.clear();calm.d=d;calm.k=k;calm.was=null;
  /* it begins at one of its parts, but not near the end */calm.pos=Math.floor(Math.random()*Math.max(1,d.parts.length*.75))*d.step;sing()}).catch(e=>{calm.no=performance.now();console.warn('calm',e&&e.message)}).finally(()=>{calm.busy=false})}
/* the part i, when it is open. Only the one that plays and the one after it are kept */
function partOf(i){
 const d=calm.d,o=calm.open,b=o.get(i);if(b!==undefined)return b;for(const k of o.keys())if(k!==i&&k!==i-1)o.delete(k);
 o.set(i,null);opener(32e3).decodeAudioData(bytes(d.parts[i].d)).then(b=>{if(calm.d===d&&o.has(i))o.set(i,b)}).catch(e=>{if(calm.d===d)o.set(i,false);console.warn('calm part',i,e&&e.message)});return null}
function playCalm(low){
 const d=calm.d;if(!d)return;const now=ac.currentTime;
 if(!calm.on){
  if(calm.pos>=d.secs)calm.pos=0;const i=Math.min(d.parts.length-1,Math.floor(calm.pos/d.step)),b=partOf(i);if(b===null)return;
  calm.on=true;calm.at=now+.03-calm.pos;calm.next=i;calm.said='';calm.l=[];calm.g=ac.createGain();calm.g.gain.value=0;calm.f=ac.createBiquadFilter();calm.f.type='lowpass';calm.f.frequency.value=low?480:2e4;calm.f.Q.value=.4;calm.g.connect(calm.f).connect(air.lim)}
 if(now-calm.at>d.secs+LULL){hushCalm(.1);calm.pos=0;return}
 const i=calm.next,t=calm.at+i*d.step;
 if(i<d.parts.length&&t<now+12){const b=partOf(i);if(b!==null){calm.next++;if(b){
  const p=d.parts[i],a=Math.max(t,now+.01),off=a-t,left=Math.min(d.step+CUT,d.secs-i*d.step)-off;
  if(left>.1){const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;s.connect(g).connect(calm.g);if(i&&!off){g.gain.setValueAtTime(0,a);g.gain.linearRampToValueAtTime(1,a+CUT)}
   const out=i<d.parts.length-1?CUT:Math.min(2,left/2);g.gain.setValueAtTime(1,a+left-out);g.gain.linearRampToValueAtTime(0,a+left);s.start(a,p.from+(b.duration>p.len+.02?PAD:0)+off,left);calm.l=[...calm.l.slice(-1),s]}}}}
 const v=muted||document.hidden?0:loud.walk**2*10**((SOFT-d.db)/20)*(low?.4:1),say=v.toFixed(5)+low;if(say===calm.said)return;const was=calm.said;calm.said=say;
 calm.g.gain.cancelScheduledValues(now);calm.g.gain.setTargetAtTime(v,now,was?.12:.7);calm.f.frequency.cancelScheduledValues(now);calm.f.frequency.setTargetAtTime(low?480:2e4,now,low?.06:.12)}
function hushCalm(slow=.18){
 if(!calm.on)return;const now=ac.currentTime,l=calm.l,f=calm.f;calm.on=false;calm.l=[];calm.pos=Math.max(0,now-calm.at);calm.g.gain.cancelScheduledValues(now);calm.g.gain.setTargetAtTime(0,now,slow);
 setTimeout(()=>{for(const s of l)try{s.stop()}catch{}try{f.disconnect()}catch{}},slow*7000)}
/* called with every picture. h: the heat, or null when nobody is walking. low: the walk is waiting, so it is heard through a wall */
function fight(h,low,dt){
 if(!ac||ac.state!=='running')return;low=!!low;if((h!==null||band.show>=0)&&loud.walk>0&&!muted){readyCalm();if(BEAT)readyBand()}
 if(trying()){if(!band.show&&calm.d&&calm.was==null){calm.was=calm.on?ac.currentTime-calm.at:calm.pos;hushCalm(.1);calm.pos=calm.d.hear}
  if(band.show||calm.on||!calm.d||calm.no)band.show+=dt;if(band.show<SHOW[5]){h=SHOW.filter(s=>band.show>=s).length-1;band.heat=h;low=false}else{shush();band.heat=h||0;band.said=''}}
 if(h===null){band.heat=0;hushBand();hushCalm(.25);return}
 if(h>band.heat){band.heat=h;band.cool=0}else if(h<band.heat){if((band.cool+=dt)>COOL){band.cool=0;band.heat--}}else band.cool=0;
 const n=band.heat;if(!BEAT||!n||!band.song){hushBand(.45);playCalm(low);return}
 hushCalm();if(!band.on)playBand();
 const v=muted||document.hidden?0:loud.walk**2*HEAT[n]*(low?.4:1),say=n+' '+low+' '+v.toFixed(4);
 if(say===band.said)return;band.said=say;
 const now=ac.currentTime,beat=60/band.song.bpm,next=Math.max(now,band.at+Math.max(0,Math.ceil((now+.02-band.at)/beat))*beat);
 band.g.gain.cancelScheduledValues(now);if(band.fresh)band.g.gain.setValueAtTime(v,now);else band.g.gain.setTargetAtTime(v,now,v?.18:.08);band.f.frequency.cancelScheduledValues(now);band.f.frequency.setTargetAtTime(low?480:2e4,now,low?.06:.12);
 for(const{p,g}of band.parts){const on=n>=p.at&&n<=(p.last??9);g.gain.cancelScheduledValues(now);if(band.fresh)g.gain.setValueAtTime(on?p.v:0,now);else g.gain.setTargetAtTime(on?p.v:0,on&&!p.soft?next:now,on?p.soft?.4:.02:.3)}
 band.fresh=false}
/* it is knocked out of you together with the combo */
function drop(to=0){if(!band.on||band.heat<=to)return;band.heat=to;band.cool=0;if(!to){hushBand(.05);return}band.said='';const t=ac.currentTime;for(const{p,g}of band.parts)if(p.at>to){g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(0,t,.05)}}
/* side: -1 left to 1 right */
function play(k,side=0){
 const m=MIX[k],b=(buf[SAME[k]||k]||[]).filter(Boolean);if(!ac||muted||!m||!b.length||ac.state!=='running'||voices>28)return;
 const n=performance.now(),since=n-(last[k]||-1e9);if(since<m[2])return;last[k]=n;
 let rate=1+(Math.random()*2-1)*m[1];if(k==='soul'){rung=since<SOON?(rung+1)%LADDER.length:0;rate=2**(LADDER[rung]/12)}
 const tiny=small(),also=tiny&&WITH[k],c=also&&(buf[also[0]]||[]).filter(Boolean);
 one(b[k in TURN?TURN[k]++%b.length:Math.floor(Math.random()*b.length)],m[0],rate,side,tiny&&LIFT[k]);if(c&&c.length)one(c[Math.floor(Math.random()*c.length)],also[1],rate,side);
}
function one(b,v,rate,side,lift){
 const s=ac.createBufferSource(),g=ac.createGain(),p=ac.createStereoPanner();s.buffer=b;s.playbackRate.value=rate;let from=s;
 if(lift){from=ac.createBiquadFilter();from.type='highshelf';from.frequency.value=500;from.gain.value=lift;s.connect(from)}
 g.gain.value=v*(.85+Math.random()*.3);p.pan.value=Math.max(-.8,Math.min(.8,side*.8));from.connect(g).connect(p).connect(fx);voices++;s.onended=()=>voices--;s.start();
}
/* k: street, fx or song, v: 0 to 1 */
const level=(k,v)=>{loud[k]=v;if(k==='song'){sing();return}if(k==='walk')return;const n=k==='fx'?fx:street;if(n)n.gain.setTargetAtTime(v*v,ac.currentTime,.03)};
const mute=v=>{muted=v;sing();if(out)out.master.gain.setTargetAtTime(v?0:VOL,ac.currentTime,.05)};
return{data,wake,play,rain,mute,level,songs,MIX,buf,STAGE,stage,ready,beat,fight,drop,pick,shush,TUNES,BEAT,band,calm,get trying(){return trying()},get disc(){return disc},get song(){return tune&&tune.on||''}};
})();
