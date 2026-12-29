/* ------------------------------------------------------------------
   THE SHARE PICTURE. One upright picture of the walk you just finished:
   where it ended, who got you, your score, and where to play. game.js
   says what happened; this file only draws it. The same characters as
   in the game, but large enough to read on a phone.
   ------------------------------------------------------------------ */
const SITE='https://bolorierie.github.io/cheaper-to-walk/';      // written on the picture and sent along with it
const Share=(()=>{
'use strict';
const MONO='"JetBrains Mono",Consolas,Menlo,monospace',BIG='Handjet,"JetBrains Mono",monospace';
const C={night:'#080b16',bone:'#e8ebf5',dim:'#a3adc6',line:'#43507a',gold:'#ffcf5a',good:'#79f0dc',blood:'#f0505c',lamp:'#ffd79a'};
const page=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
/* a figure made of X by Y characters, h pixels tall, standing on y. x: its middle. flip: looks the other way. k: how bright */
function stand(g,name,x,y,h,X,Y,{yaw=0,flip=0,k=1,crown=0}={}){
 if(!Models.sheet[name])return 0;const list=Ascii.cells(name,X,Y,{yaw,foot:1,crown}),c=page(1,1),w=h*X*5/(Y*8);Ascii.paint(c,flip?list.map(o=>({...o,i:X-1-o.i})):list,X,Y);
 g.save();g.filter=k<1?`brightness(${k})`:'none';g.drawImage(c,x-w/2,y-h,w,h);g.restore();return w}
/* text that shrinks until it fits. Returns how wide it became */
function write(g,s,x,y,size,color,{font=MONO,weight=700,align='center',max=1e9}={}){
 g.font=`${weight} ${size}px ${font}`;const w=g.measureText(s).width;if(w>max){size*=max/w;g.font=`${weight} ${size}px ${font}`}
 g.textAlign=align;g.textBaseline='alphabetic';g.fillStyle=color;g.fillText(s,x,y);return Math.min(w,max)}
/* the same place the walk ended, filling the whole picture, a little out of focus. soft: how much */
function backdrop(g,W,H,view,top,low,soft=5){
 g.fillStyle=C.night;g.fillRect(0,0,W,H);const k=Math.max(W/view.width,H/view.height),w=W/k,h=H/k,s0=page(Math.ceil(W/soft),Math.ceil(H/soft)),q=s0.getContext('2d');q.imageSmoothingQuality=g.imageSmoothingQuality='high';
 q.drawImage(view,(view.width-w)/2,(view.height-h)/2,w,h,0,0,s0.width,s0.height);g.drawImage(s0,0,0,W,H);
 const s=g.createLinearGradient(0,0,0,H);for(const[a,o]of[[0,top],[.24,top-.02],[.36,.5],[.54,.42],[.68,low],[1,.97]])s.addColorStop(a,`rgba(5,7,15,${o})`);g.fillStyle=s;g.fillRect(0,0,W,H)}
/* o: {lang,T,won,name,score,num,top,km,all,kills,armName,tags,quip}, for a walk that ended in the snow also
   {view: the picture of the game, who, free: without the box, by, foe, out:[Monitor, Keyboard] left behind}, for one that ended at home {home: what Ending.play got} */
function card(o){
 const W=1080,H=1350,c=page(W,H),g=c.getContext('2d'),T=o.T,mid=W/2;
 if(o.won&&o.home){g.fillStyle='#070a14';g.fillRect(0,0,W,H);g.drawImage(Ending.still(o.home,W,520,13),0,316)}else backdrop(g,W,H,o.view,.88,.88);
 const l=Logo.poster(o.lang,760);g.drawImage(l,mid-l.width/2,o.won&&o.home?28:40);
 /* who is in the picture */
 const y=800,me=(o.free?'manfree':'man')+(o.who==='hood'?'':'_'+o.who),glow=(x,w,color)=>{const r=g.createRadialGradient(x,y-10,0,x,y-10,w);r.addColorStop(0,color);r.addColorStop(1,'rgba(0,0,0,0)');g.save();g.translate(0,(y-10)*.72);g.scale(1,.28);g.fillStyle=r;g.fillRect(x-w,y-10-w,w*2,w*2);g.restore()};
 if(o.won&&!o.home){glow(mid,540,'rgba(255,207,90,.42)');o.out.forEach((down,i)=>{const n='pal'+(i+1);stand(g,down?n+'down':n,mid+[-330,330][i],y-4,down?120:250,down?30:24,down?12:26,{k:.9})});stand(g,'man'+(o.who==='hood'?'':'_'+o.who),mid,y+10,390,30,34,{crown:o.crown})}
 if(!o.won){
  const foe=o.by&&Models.sheet[o.by]?o.by:null,wide=foe==='hound'||foe==='knight'||foe==='meter'||foe==='ride';
  glow(mid,540,'rgba(240,80,92,.42)');
  if(foe)stand(g,foe,mid+(wide?200:250),y+6,wide?330:430,wide?62:44,wide?28:44,{flip:!wide});
  o.out.forEach((down,i)=>{const n='pal'+(i+1);stand(g,down?n+'down':n,foe?mid-[420,275][i]:mid+[-330,330][i],y-4,down?120:250,down?30:24,down?12:26,{k:.8})});
  stand(g,me,mid-(foe?85:0),y+10,foe?330:390,30,34,{crown:o.crown});
 }
 /* what happened */
 write(g,T(o.won?o.title||'You got it home':'You put the box down')+(o.place?'. '+o.place:''),mid,866,46,C.bone,{max:960});write(g,o.quip,mid,912,27,C.dim,{weight:500,max:1000});
 /* the score, with your initials */
 const n=o.num(o.score),big=`600 176px ${BIG}`,ini=`600 104px ${BIG}`;g.font=big;const a=g.measureText(n).width;g.font=ini;const b=o.name?g.measureText(o.name).width+34:0,x0=mid-(a+b)/2;
 if(o.name)write(g,o.name,x0,1060,104,C.good,{font:BIG,weight:600,align:'left'});write(g,n,x0+b,1064,176,C.gold,{font:BIG,weight:600,align:'left'});
 write(g,[T('points'),...(o.top?[T('New high score!')]:[]),...o.tags].join('  *  '),mid,1107,25,o.top?C.good:C.dim,{max:960});
 /* how far: one character for every hundred metres */
 const N=Math.round(o.all*10),k=Math.min(N,Math.max(o.won?N:0,Math.round(o.km*10))),bar=['[','='.repeat(Math.max(0,k-(o.won?0:1)))+(o.won?'':k?'>':''),'-'.repeat(N-k),']'],tail=' '+T('{} km',o.km.toFixed(1)+' / '+o.all.toFixed(1));
 g.font=`700 31px ${MONO}`;let x=mid-g.measureText(bar.join('')+tail).width/2;[[bar[0],C.dim],[bar[1],C.good],[bar[2],C.line],[bar[3],C.dim],[tail,C.bone]].forEach(([s,q])=>{x+=write(g,s,x,1159,31,q,{align:'left'})});
 write(g,[T('{} left behind',o.num(o.kills)),o.armName,...(o.foe&&!o.won?[T('Caught by: {}',o.foe)]:[])].join('  *  '),mid,1204,26,C.bone,{max:980});
 /* where to play */
 g.fillStyle=C.blood;g.fillRect(0,H-112,W,112);write(g,T('Can you get it home?'),mid,H-65,36,'#170605',{max:1000});write(g,SITE.replace(/^https:\/\/|\/$/g,''),mid,H-25,29,'#170605',{max:1000});
 return c}
const file=(c,type,q)=>new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(Error('no picture')),type,q));
return{card,file,backdrop,stand,write,page,C,MONO,BIG}})();
