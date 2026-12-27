/* ------------------------------------------------------------------
   SOUND. Plays the recordings listed in sounds-data.js.
   MIX sets how loud each one is, how much its pitch may vary, and the
   shortest gap in milliseconds before it can play again.
   ------------------------------------------------------------------ */
const Sound=(()=>{
'use strict';
const DATA=window.SOUND_DATA||{};
/* name: [volume, pitch variation, gap] */
const MIX={rain:[.10,0,0],thunder:[.30,.10,900],swing:[.20,.12,90],hit:[.16,.18,55],die:[.18,.18,95],hurt:[.55,.06,260],bell:[.15,.02,2400],zap:[.20,.12,160],salt:[.13,.15,90],
 throw:[.16,.15,120],glass:[.24,.12,160],crows:[.24,.08,900],step:[.11,.10,150],soul:[.16,0,75],soup:[.90,.06,100],magnet:[.40,0,200],flare:[.60,.05,200],urn:[.32,.12,80],chest:[.45,.03,0],level:[.36,.02,0],
 bark:[.34,.10,2600],taxi:[.60,.03,0],four:[.62,.03,0],gandan:[.55,.02,0],
 block:[.50,.10,90],parry:[.62,.05,90],
 yard:[.17,.02,3800],cab:[.11,.10,4500],smog:[.10,.10,400],drop:[.13,.14,220],sheet:[.09,.16,260],lash:[.20,.12,90],bones:[.34,.12,90],pop:[.20,.10,300],burst:[.28,.12,140],laser:[.11,.08,200],ting:[.20,.10,110],yelp:[.40,.06,260],
 click:[.55,.08,40],hover:[.20,.04,45],bats:[.40,.12,600],groan:[.52,.07,600],hound:[.70,.03,0],widow:[.72,.03,0],count:[.72,.03,0],boss:[.75,.05,0],over:[.70,0,0],dawn:[.62,0,0],
 open:[.44,.04,0],page:[.75,.08,60],shut:[.28,.04,0],coins:[.65,.04,400],chop:[.20,.12,1100],moo:[.42,.10,3500],vest:[.45,.06,200],tag:[.40,.03,200],
 cpu:[.80,.04,0],cool:[.60,.04,0],psu:[.50,.04,0],paste:[.55,.06,0],tower:[.34,.04,0],ssd:[.60,.04,0],wifi:[.34,.02,0],ram:[.75,.04,0],macro:[.6,.04,0],pass:[.5,.04,0],screen:[.5,.04,0],charm:[.35,.04,0],fibre:[.5,.04,0],hub:[.34,.02,0],snap:[.60,.03,0],meter:[.66,.02,0],out:[.60,.02,0],lit:[.40,.03,0],conductor:[.62,.03,0],kbin:[.40,.12,120],ktyre:[.24,.14,120],kice:[.26,.12,120],type:[.50,.05,0],glare:[.55,.04,0],punch:[.26,.14,50],smash:[.42,.10,60],tramo:[.42,.03,0],trams:[.42,.03,0]};      // the parts: named like their entries in RIG
const SAME={cab:'taxi',smog:'salt',drop:'glass',sheet:'page',macro:'cpu',pass:'coins',screen:'cool',charm:'gandan',fibre:'ssd',hub:'wifi',snap:'groan',meter:'taxi',out:'shut',lit:'cool',conductor:'groan',kbin:'metal',ktyre:'salt',kice:'chop',glare:'flare'};      // quieter uses of a recording that is already here
/* The speaker of a phone plays almost nothing below 400 Hz. There these get their middle lifted, by so many dB, so that you still hear them;
   with earphones on a phone they are only a little crisper. A snowball is nothing but a thud, so on a phone a step in the snow lands with it. */
const LIFT={block:18,over:12,chop:12,laser:12,urn:10,flare:8},WITH={salt:['step',.15]};
const small=()=>matchMedia('(hover: none) and (pointer: coarse)').matches;
const TURN={bell:0};                            // these play their clips one after another, so the car alarm never sounds the same twice in a row
const VOL=2.8;                                  // everything together
let ac=null,out=null,muted=false,street=null,fx=null,rainGain=null,rainLevel=.8;const buf={},last={};let voices=0;
/* Money: each note picked up soon after the last one plays a step higher, up two octaves and back down again. */
const loud={street:1,fx:1,song:1};               // the sliders, 0 to 1
const LADDER=[0,2,4,7,9,12,14,16,19,21,24,21,19,16,14,12,9,7,4,2],SOON=700;let rung=0;
const bytes=u=>{const b=atob(u),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a.buffer};
function wake(){
 if(!ac){try{ac=new(window.AudioContext||window.webkitAudioContext)()}catch{return}
  out=ac.createDynamicsCompressor();out.threshold.value=-16;out.ratio.value=5;const g=ac.createGain();g.gain.value=muted?0:VOL;const lim=ac.createDynamicsCompressor();lim.threshold.value=-5;lim.knee.value=2;lim.ratio.value=20;lim.attack.value=.001;lim.release.value=.12;const trim=ac.createGain();trim.gain.value=.86;street=ac.createGain();fx=ac.createGain();street.gain.value=loud.street**2;fx.gain.value=loud.fx**2;street.connect(out);fx.connect(out);out.connect(g).connect(lim).connect(trim).connect(ac.destination);out.master=g;air=ac.createGain();air.gain.value=0;air.connect(lim);
  for(const k in DATA)DATA[k].forEach((d,i)=>ac.decodeAudioData(bytes(d)).then(b=>{(buf[k]=buf[k]||[])[i]=b;if(k==='rain'&&i===0)loopRain()}).catch(e=>console.warn('sound',k,i,e.message)));
 }
 if(ac.state==='suspended')ac.resume().catch(()=>{});
 if(want&&!tune)sing();
}
function loopRain(){const s=ac.createBufferSource();s.buffer=buf.rain[0];s.loop=true;rainGain=ac.createGain();rainGain.gain.value=0;s.connect(rainGain).connect(street);s.start()}
function rain(v){rainLevel=v;if(rainGain)rainGain.gain.setTargetAtTime(v*MIX.rain[0]*(tune&&tune.on?DUCK:1),ac.currentTime,.5)}
/* The menu songs take turns. songs-data.js is big, so it is loaded only when the menu first plays; the street is quieter meanwhile. */
const SONGS=[['snow',3],['ice',.65]],DUCK=.45;     // the first one was recorded much quieter than the second
let air=null,want=false,tune=null,turn=0,asked=false,hush=0;
function songs(v){want=v;sing()}
function sing(){
 if(!ac)return;const on=want&&!muted&&!document.hidden&&loud.song>0;
 air.gain.setTargetAtTime(on?loud.song**2:0,ac.currentTime,on?.5:.22);clearTimeout(hush);
 if(on){if(!tune)next()}else if(tune)hush=setTimeout(()=>{const t=tune;tune=null;turn++;if(t&&t.s)t.s.stop()},1200);
}
function next(){
 if(!window.SONG_DATA){if(asked)return;asked=true;const s=document.createElement('script');s.src='js/songs-data.js';s.onload=()=>sing();s.onerror=()=>{asked=false};document.head.append(s);return}
 const[k,lv]=SONGS[turn%SONGS.length],me=tune={};
 ac.decodeAudioData(bytes(window.SONG_DATA[k])).then(b=>{if(tune!==me)return;const s=me.s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;g.gain.value=lv;s.connect(g).connect(air);me.on=k;
  s.onended=()=>{if(tune===me){tune=null;turn++;sing()}};s.start(ac.currentTime+.4)}).catch(e=>{console.warn('song',k,e.message);tune=null;want=false});
}
document.addEventListener('visibilitychange',sing);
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
const level=(k,v)=>{loud[k]=v;if(k==='song'){sing();return}const n=k==='fx'?fx:street;if(n)n.gain.setTargetAtTime(v*v,ac.currentTime,.03)};
const mute=v=>{muted=v;sing();if(out)out.master.gain.setTargetAtTime(v?0:VOL,ac.currentTime,.05)};
return{wake,play,rain,mute,level,songs,MIX,buf,get song(){return tune&&tune.on||''}};
})();
