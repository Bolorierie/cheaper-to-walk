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
 yard:[.17,.02,3800],lash:[.30,.12,90],bones:[.34,.10,60],pop:[.24,.10,120],burst:[.30,.12,90],laser:[.16,.08,200],ting:[.20,.10,110],yelp:[.40,.06,260],
 click:[.55,.08,40],bats:[.40,.12,600],groan:[.52,.07,600],hound:[.70,.03,0],widow:[.72,.03,0],count:[.72,.03,0],boss:[.75,.05,0],over:[.70,0,0],dawn:[.62,0,0]};
const TURN={bell:0};                            // these play their clips one after another, so the car alarm never sounds the same twice in a row
const VOL=2.8;                                  // everything together
let ac=null,out=null,muted=false,street=null,fx=null,rainGain=null,rainLevel=.8;const buf={},last={};let voices=0;
/* Money: each note picked up soon after the last one plays a step higher, up two octaves and back down again. */
const loud={street:1,fx:1};                      // the two sliders, 0 to 1
const LADDER=[0,2,4,7,9,12,14,16,19,21,24,21,19,16,14,12,9,7,4,2],SOON=700;let rung=0;
const bytes=u=>{const b=atob(u),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a.buffer};
function wake(){
 if(!ac){try{ac=new(window.AudioContext||window.webkitAudioContext)()}catch{return}
  out=ac.createDynamicsCompressor();out.threshold.value=-16;out.ratio.value=5;const g=ac.createGain();g.gain.value=muted?0:VOL;const lim=ac.createDynamicsCompressor();lim.threshold.value=-5;lim.knee.value=2;lim.ratio.value=20;lim.attack.value=.001;lim.release.value=.12;const trim=ac.createGain();trim.gain.value=.86;street=ac.createGain();fx=ac.createGain();street.gain.value=loud.street**2;fx.gain.value=loud.fx**2;street.connect(out);fx.connect(out);out.connect(g).connect(lim).connect(trim).connect(ac.destination);out.master=g;
  for(const k in DATA)DATA[k].forEach((d,i)=>ac.decodeAudioData(bytes(d)).then(b=>{(buf[k]=buf[k]||[])[i]=b;if(k==='rain'&&i===0)loopRain()}).catch(e=>console.warn('sound',k,i,e.message)));
 }
 if(ac.state==='suspended')ac.resume().catch(()=>{});
}
function loopRain(){const s=ac.createBufferSource();s.buffer=buf.rain[0];s.loop=true;rainGain=ac.createGain();rainGain.gain.value=0;s.connect(rainGain).connect(street);s.start()}
function rain(v){rainLevel=v;if(rainGain)rainGain.gain.setTargetAtTime(v*MIX.rain[0],ac.currentTime,.5)}
/* side: -1 left to 1 right */
function play(k,side=0){
 const m=MIX[k],b=(buf[k]||[]).filter(Boolean);if(!ac||muted||!m||!b.length||ac.state!=='running'||voices>28)return;
 const n=performance.now(),since=n-(last[k]||-1e9);if(since<m[2])return;last[k]=n;
 let rate=1+(Math.random()*2-1)*m[1];if(k==='soul'){rung=since<SOON?(rung+1)%LADDER.length:0;rate=2**(LADDER[rung]/12)}
 const s=ac.createBufferSource(),g=ac.createGain(),p=ac.createStereoPanner();s.buffer=b[k in TURN?TURN[k]++%b.length:Math.floor(Math.random()*b.length)];s.playbackRate.value=rate;
 g.gain.value=m[0]*(.85+Math.random()*.3);p.pan.value=Math.max(-.8,Math.min(.8,side*.8));s.connect(g).connect(p).connect(fx);voices++;s.onended=()=>voices--;s.start();
}
/* k: street or fx, v: 0 to 1 */
const level=(k,v)=>{loud[k]=v;const n=k==='fx'?fx:street;if(n)n.gain.setTargetAtTime(v*v,ac.currentTime,.03)};
const mute=v=>{muted=v;if(out)out.master.gain.setTargetAtTime(v?0:VOL,ac.currentTime,.05)};
return{wake,play,rain,mute,level,MIX,buf};
})();
