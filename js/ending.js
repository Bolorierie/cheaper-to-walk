/* ------------------------------------------------------------------
   HOME. Two things that draw figures with real characters on a page:
   Ascii   turns a baked figure into characters, for the panels
   Ending  the last picture: the three of you put the computer together
           and it starts. What it shows depends on how the walk went.
   ------------------------------------------------------------------ */
const Ascii=(()=>{
'use strict';
const INK=' .:-=+*o#%@',box={};
/* the part of the picture a figure fills. all: big enough for every step it takes, so it does not jump about */
function bounds(name,yaw,all){
 const id=name+yaw+(all?'*':'');if(box[id])return box[id];const P=Models.TPU,set=Models.sheet[name].frames[yaw];let L=-1e9,R=-1e9,T=-1e9,B=-1e9;
 for(const f of all?set:[set[0]]){const w=Math.round(f.w*P),h=Math.round(f.h*P),X=Math.round(f.ax*P),Y=Math.round(f.ay*P);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(Models.A[((f.y+y)*Models.SIZE+f.x+x)*4+3]){L=Math.max(L,X-x);R=Math.max(R,x-X+1);T=Math.max(T,Y-y);B=Math.max(B,y-Y+1)}}
 return box[id]={L,T,w:L+R,h:T+B}}
/* X by Y characters: a list of {i, j, s, r, g, b}. asp: width of a character against its height. foot: stand on the bottom row. crown: with the crown on */
function cells(name,X,Y,{yaw=0,frame=0,all=0,asp=.62,foot=0,crown=0}={}){
 if(FLAT[name])return flat(name,X,Y);
 const m=Models.sheet[name],out=[];if(!m)return out;const set=m.frames[yaw],f=set[frame%set.length],P=Models.TPU,top=crown&&Models.brow(name,yaw,frame%set.length),hat=Models.sheet.crown.frames[0][0];let b=bounds(name,yaw,all);
 if(top){const T=Math.max(b.T,Math.ceil((top[1]+hat.ay*top[2])*P));b={...b,T,h:b.h+T-b.T}}
 const kw=Math.max(b.w/X,b.h/Y*asp),kh=kw/asp;
 /* one picture into the list: its foot dx to the right and dy above that of the first, big times as large */
 const lay=(f,dx,dy,big)=>{const fw=Math.round(f.w*P),fh=Math.round(f.h*P),ax=Math.round(f.ax*P),ay=Math.round(f.ay*P);for(let j=0;j<Y;j++)for(let i=0;i<X;i++){
  const x0=(i-X/2)*kw+b.w/2,y0=foot?b.h-(Y-j)*kh:(j-Y/2)*kh+b.h/2;let r=0,g=0,l=0,n=0,q=0;
  for(let y=Math.floor(y0);y<y0+kh;y++)for(let x=Math.floor(x0);x<x0+kw;x++){q++;const u=Math.floor(ax+(x-b.L-dx)/big),v=Math.floor(ay+(y-b.T+dy)/big);if(u<0||v<0||u>=fw||v>=fh)continue;const z=((f.y+v)*Models.SIZE+f.x+u)*4;if(!Models.A[z+3])continue;const k=.62+.38*(Models.N[z+1]/127-1);r+=Models.A[z]*k;g+=Models.A[z+1]*k;l+=Models.A[z+2]*k;n++}
  if(n<q*.3)continue;r/=n;g/=n;l/=n;const c={i,j,s:INK[Math.min(INK.length-1,2+Math.floor((r+g+l)/765*13))],r,g,b:l},old=f===hat?out.findIndex(o=>o.i===i&&o.j===j):-1;if(old<0)out.push(c);else out[old]=c}};
 lay(f,0,0,1);if(top)lay(hat,top[0]*P,top[1]*P,top[2]);
 return out}
/* flat pictures, for the four songs of the walk: a fire, a ball that bounces, a car at night, a bolt. Shapes lie on top of each other on a sheet of
   90 by 96: [colour, corners] or [colour, x, y, rx, ry]. Two colours: from the top to the bottom. No colour: it is cut away again */
const FLAT={
 n_warm:[['#7a4526',[[12,84],[20,76],[78,90],[74,96],[62,96]]],['#a5673a',[[78,84],[70,76],[12,90],[16,96],[28,96]]],[['#ff7a3c','#d63a2a'],[[47,2],[55,17],[67,30],[74,47],[72,64],[61,78],[45,82],[29,78],[18,65],[17,50],[24,35],[31,45],[37,33],[41,17]]],
  [['#ffc04a','#ff8a2e'],[[47,30],[54,42],[62,53],[62,66],[54,76],[45,79],[35,75],[28,65],[31,53],[38,57],[43,46]]],[['#fff6c8','#ffe07a'],[[46,50],[53,61],[53,70],[46,76],[38,71],[38,63]]]],
 n_bounce:[['#33406e',[[2,88],[88,88],[88,95],[2,95]]],['#79f0dc',5,42,4,4.4],['#79f0dc',11,58,4,4.4],['#c9fff4',17,76,4.4,4.8],['#79f0dc',24,60,4,4.4],['#79f0dc',31,46,4,4.4],['#141a34',58,84,20,3],[['#ff8abd','#e8408a'],59,32,25,24],['#ffe3ef',50,22,7.5,6.5],['#a52a63',[[35,34],[46,41],[59,43.5],[72,41],[83,34],[82,38],[72,45],[59,48],[46,45],[36,38]]]],
 n_drive:[['#ffe9a8',72,14,13,13.5],[0,66,10,11.5,12],['#8a7434',[[14,72],[32,72],[24,96],[0,96]]],['#8a7434',[[58,72],[76,72],[90,96],[66,96]]],[['#4d86f0','#2f5fd0'],[[28,28],[62,28],[72,50],[82,54],[84,76],[6,76],[8,54],[18,50]]],[['#bfe2ff','#7ab0f0'],[[32,33],[58,33],[65,49],[25,49]]],['#10162c',[[10,76],[24,76],[24,86],[10,86]]],['#10162c',[[66,76],[80,76],[80,86],[66,86]]],
  ['#fffbe0',20,61,9,6.5],['#fffbe0',70,61,9,6.5],['#e8edff',[[34,64],[56,64],[56,71],[34,71]]]],
 n_hard:[['#8c1626',[[60,0],[22,52],[41,52],[27,96],[78,38],[55,38],[74,0]]],[['#ffe25a','#ff4a3c'],[[59,3],[26,49],[46,49],[34,86],[72,41],[50,41],[69,3]]],['#ff9a4a',[[4,24],[17,31],[15,36],[2,30]]],['#ff9a4a',[[2,66],[15,60],[17,65],[4,72]]],['#ff9a4a',[[88,56],[76,60],[77,65],[89,62]]],['#ff9a4a',[[86,14],[78,20],[81,24],[89,19]]]]};
const flats={};
function flat(name,X,Y){
 const id=name+X+','+Y;if(flats[id])return flats[id];const rgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),out=[],inside=(P,x,y)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[a,b]=P[i],[u,v]=P[j];if((b>y)!==(v>y)&&x<(u-a)*(y-b)/(v-b)+a)c=!c}return c};
 const list=FLAT[name].map(([c,a,b,rx,ry])=>{const oval=typeof a==='number',t=oval?b-ry:Math.min(...a.map(p=>p[1])),e=oval?b+ry:Math.max(...a.map(p=>p[1]));return{c:c&&[].concat(c).map(rgb),t,e,in:oval?(x,y)=>((x-a)/rx)**2+((y-b)/ry)**2<1:(x,y)=>inside(a,x,y)}});
 for(let j=0;j<Y;j++)for(let i=0;i<X;i++){let r=0,g=0,b=0,n=0;
  for(let q=0;q<24;q++){const x=(i+(q%4+.5)/4)/X*90,y=(j+(Math.floor(q/4)+.5)/6)/Y*96;for(let k=list.length;k--;){const o=list[k];if(!o.in(x,y))continue;if(o.c){const[u,v=u]=o.c,f=(y-o.t)/(o.e-o.t);r+=u[0]+(v[0]-u[0])*f;g+=u[1]+(v[1]-u[1])*f;b+=u[2]+(v[2]-u[2])*f;n++}break}}
  if(n<8)continue;const k=(.45+.55*n/24)/n;r*=k;g*=k;b*=k;out.push({i,j,s:INK[Math.min(INK.length-1,3+Math.floor((r+g+b)/765*12))],r,g,b})}
 return flats[id]=out}
/* onto a canvas of its own. cw, ch: size of a character in pixels. off: only its outline, with question marks */
function paint(c,list,X,Y,cw=5,ch=8,off=0){
 const D=2,g=c.getContext('2d');if(c.width!==X*cw*D||c.height!==Y*ch*D){c.width=X*cw*D;c.height=Y*ch*D}if(!g||!g.fillText)return;
 g.setTransform(D,0,0,D,0,0);g.clearRect(0,0,X*cw,Y*ch);g.font=`700 ${ch*1.125}px ${Render.FONT}`;g.textAlign='center';g.textBaseline='middle';
 for(const{i,j,s,r,g:q,b}of list){const u=Math.min(3,240/Math.max(r,q,b,50));g.fillStyle=off?'#3a4363':`rgb(${r*.35|0},${q*.35|0},${b*.35|0})`;g.globalAlpha=off?.35:1;g.fillRect(i*cw,j*ch,cw,ch);g.globalAlpha=1;if(off&&(i+j)%2)continue;
  g.fillStyle=off?'#59627a':`rgb(${Math.min(255,r*u)|0},${Math.min(255,q*u)|0},${Math.min(255,b*u)|0})`;g.fillText(off?'?':s,i*cw+cw/2,j*ch+ch*.5625)}}
/* the arrow of the level-up page: an outline turned into letters, with a dark side to it and stripes that stay behind as it shoots up.
   A letter that is only half covered is half as strong, so its slopes stay smooth. 104 by 88 is the size of the outline */
const UP={X:26,Y:14,w:104,h:88,stops:[[0,[255,255,255]],[.4,[143,251,232]],[1,[63,214,189]]],side:[[.25,[28,122,112]],[.5,[28,122,112]],[.75,[28,122,112]],[.99,[20,82,79]]]};let up=null;
function arrow(){
 const box=(a,b)=>[[28,a],[68,a],[68,b],[28,b]],head=[[48,2],[92,43],[68,43],[68,62],[28,62],[28,43],[4,43]],fade=(x,y)=>{const f=Math.max(0,Math.min(1,(y-2)/60)),[a,b,c]=UP.stops,[p,q]=f<b[0]?[a,b]:[b,c];return mixed(p[1],q[1],(f-p[0])/(q[0]-p[0]))};
 const mixed=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),within=(P,x,y)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[a,b]=P[i],[u,v]=P[j];if((b>y)!==(v>y)&&x<(u-a)*(y-b)/(v-b)+a)c=!c}return c};
 const layers=[];for(const[P,deep,c]of[[box(79,82),5,()=>[31,131,117]],[box(68,73.5),6,()=>[37,160,141]],[head,7,fade]]){for(const[k,s]of[...UP.side].reverse())layers.push([P,deep*k,deep*.45*k,()=>s]);layers.push([P,0,0,c])}
 const out=[];for(let j=0;j<UP.Y;j++)for(let i=0;i<UP.X;i++){let c=[0,0,0],a=0;
  for(const[P,dx,dy,f]of layers){let n=0;for(let q=0;q<24;q++)if(within(P,(i+(q%4+.5)/4)/UP.X*UP.w-dx,(j+(Math.floor(q/4)+.5)/6)/UP.Y*UP.h-dy))n++;if(!n)continue;n/=24;c=mixed(c,f((i+.5)/UP.X*UP.w,(j+.5)/UP.Y*UP.h),n);a=1-(1-a)*(1-n)}
  if(a>.12)out.push({i,j,a,c,s:INK[Math.min(10,3+Math.floor((c[0]+c[1]+c[2])/765*8.5))]})}
 return out}
function rise(c){
 const g=c&&c.getContext&&c.getContext('2d'),D=2,cw=5,ch=8;if(!g||!g.fillText)return;c.width=UP.X*cw*D;c.height=UP.Y*ch*D;g.setTransform(D,0,0,D,0,0);g.font=`700 ${ch*1.125}px ${Render.FONT}`;g.textAlign='center';g.textBaseline='middle';
 for(const{i,j,a,c:k,s}of up||=arrow()){g.globalAlpha=a;g.fillStyle=`rgb(${k.map(v=>v*.42|0)})`;g.fillRect(i*cw,j*ch,cw,ch);g.fillStyle=`rgb(${k.map(v=>v|0)})`;g.fillText(s,i*cw+cw/2,j*ch+ch*.5625)}g.globalAlpha=1}
return{cells,paint,rise}})();

const Ending=(()=>{
'use strict';
const $=i=>document.getElementById(i),shots={};let cv=null,g=null,W=0,H=0,C=0,R=0,cw=0,ch=0,grid=[],o=null,t=0,due=0,todo=[],st=null;
const TONE={dim:'#59627a',text:'#cfe3ff',lamp:'#ffd79a',gold:'#ffcf5a',good:'#79f0dc',bad:'#ff6b75',frame:'#8b97ba',wood:'#8a5f3c'};
function fit(){const w=innerWidth,h=innerHeight,d=Math.min(2,devicePixelRatio||1);if(w===W&&h===H)return;W=w;H=h;ch=Math.max(9,Math.min(21,Math.min(h/46,w/50/.6)));cw=ch*.6;C=Math.floor(w/cw);R=Math.floor(h/ch);cv.width=Math.round(w*d);cv.height=Math.round(h*d);g.setTransform(d,0,0,d,(w-C*cw)/2*d,(h-R*ch)/2*d);g.font=`700 ${ch*.88}px ${Render.FONT}`;g.textAlign='center';g.textBaseline='middle'}
const put=(x,y,s,c,a=1,bg=null)=>{x=Math.round(x);y=Math.round(y);if(y<0||y>=R)return;for(let i=0;i<s.length;i++)if(x+i>=0&&x+i<C)grid[y*C+x+i]=[s[i],c,a,bg]};
const mid=(x,y,s,...a)=>put(x-s.length/2,y,s,...a);
/* k: how much light falls on it, b: how much of that is the blue of the screen */
function sprite(name,x,y,X,Y,frame,k,b=0,crown=0){const id=[name,frame,X,Y,crown].join(),list=shots[id]||(shots[id]=Ascii.cells(name,X,Y,{frame,asp:.6,foot:1,crown}));
 for(const c of list){const m=(v,q)=>Math.min(255,v*k*(1-b+b*q)*1.5+10)|0,r=m(c.r,.55),G=m(c.g,.85),l=m(c.b,1.35);put(x+c.i,y+c.j,c.s,`rgb(${r},${G},${l})`,1,`rgb(${r*.34|0},${G*.34|0},${l*.38|0})`)}}
/* big letters made of small ones */
const signs={};function banner(s,X,Y){const id=s+X+','+Y;if(signs[id])return signs[id];const c=document.createElement('canvas'),k=4;c.width=X*k;c.height=Math.round(Y*k/.6);const q=c.getContext('2d',{willReadFrequently:true});let z=c.height*1.15;do{z*=.95;q.font=`600 ${z}px Handjet,"JetBrains Mono",monospace`}while(q.measureText(s).width>c.width*.96&&z>6);
 q.textAlign='center';q.textBaseline='middle';q.fillStyle='#fff';q.fillText(s,c.width/2,c.height*.53);const d=q.getImageData(0,0,c.width,c.height).data,out=[];for(let j=0;j<Y;j++)for(let i=0;i<X;i++){let n=0,m=0;for(let y=Math.floor(j*k/.6);y<(j+1)*k/.6;y++)for(let x=i*k;x<(i+1)*k;x++){m++;if(d[(y*c.width+x)*4+3]>110)n++}if(n>m*.42)out.push([i,j])}return signs[id]=out}
/* the case, with a glass side. Each fan has its own colour. Dropped on the way, one corner is pushed in */
function tower(x,y,w,h){
 const L=['#ff4d6d','#58e08c','#5ab8ff'],bg='#2a3350',cut=o.dents?[6,4,3,1]:[];
 for(let j=0;j<h;j++){const r=w-1-(cut[j]||0);for(let i=0;i<=r;i++){const e=i===0||j===0||j===h-1||i===r,d=e&&cut[j]&&i===r;put(x+i,y+j,d?'\\':e?'#':' ',d?TONE.bad:TONE.frame,.9,e?bg:'#0b1022')}}
 const fh=Math.floor((h-2)/3),rx=Math.min((w-4)/2,fh*.9),ry=(fh-.6)/2,cx=x+(w-1)/2-(o.dents?1:0);
 for(let k=0;k<3;k++){const cy=y+1+fh*k+(fh-1)/2+(o.dents&&!k?.5:0),on=k<st.fans,c=on?L[k]:'#4a5676',n=Math.round(rx*5.5);
  for(let i=0;i<n;i++){const a=i/n*6.283;put(cx+Math.cos(a)*rx,cy+Math.sin(a)*ry,on?'o':'.',c,1,on?'#1a2140':'#0b1022')}
  const s=on?Math.floor(t*9+k)%2:0;for(const[i,j,q]of s?[[-1,-1,'\\'],[1,-1,'/'],[-1,1,'/'],[1,1,'\\']]:[[0,-1,'|'],[0,1,'|'],[-2,0,'-'],[2,0,'-']])if(Math.abs(j)<ry)put(cx+i,cy+j,q,on?'#e8f0ff':'#59627a',on?.9:.7,'#0b1022');put(cx,cy,'+',on?'#ffffff':'#59627a',1,'#0b1022')}
 put(x+2,y+h-1,'o',st.power?TONE.good:TONE.dim,1,bg)}
/* what happens, one thing after another. Every line depends on the walk you had */
function plan(){
 const T=o.T,a=[];let at=.7;const cap=(s,d,fx)=>{a.push({at,cap:s,fx});at+=d},line=(k,v,c)=>{a.push({at,fx(){st.lines.push([k,v,c]);if(st.lines.length%3===1)o.play('click')}});at+=.24};
 cap(T(o.out[0]&&o.out[1]?'You put it together by yourself, with your jacket still on.':'You put it together with your jackets still on.'),1.9,()=>o.play('chest'));
 cap(T(o.out[0]?"Monitor's chair is empty. You plug in the screen yourself.":'Monitor plugs in the screen.'),o.out[0]?2.3:1.4,()=>{st.screen=1;o.play('block')});
 cap(T(o.out[1]?"Keyboard's chair is empty. You plug in the keys yourself.":'Keyboard plugs in the keyboard.'),o.out[1]?2.3:1.4,()=>{st.keys=1;o.play('block')});
 if(o.dents)cap(T('One corner of the case is dented. Nobody says anything.'),2.1);
 cap(T('Three screws are left over.'),1.5);cap(T('You press the button.'),1,()=>{st.power=1;o.play('dawn')});
 cap(T('"One."'),.75,()=>st.fans=1);cap(T(o.out[0]?'Nobody says two.':'"Two."'),o.out[0]?1.5:.75,()=>st.fans=2);cap(T(o.out[1]?'Nobody says three.':'"Three."'),o.out[1]?1.5:.9,()=>st.fans=3);
 a.push({at,cap:'',fx:()=>st.bios=1});
 line(T('Distance'),T('3.9 km on foot'));if(o.eve||o.day)line(T('Time'),o.eve?'00:00':'17:00');line(T('Case'),T(o.dents?'dented':'fine'),o.dents?'bad':'good');line(T('Monitor'),T(o.out[0]?'still outside':'here'),o.out[0]?'bad':'good');line(T('Keyboard'),T(o.out[1]?'still outside':'here'),o.out[1]?'bad':'good');
 line(T('Fans'),T('{} of {}',3,3),'good');line(T('Temperature'),T('-22 C, warming up'));line(T('Left behind'),String(o.kills));line(T('Taxi'),T('not needed'),'good');
 at+=.25;const from=at,hi=at+1.5;a.push({at,fx:()=>st.load=from},{at:hi,cap:T('It started first time.'),fx(){st.hello=hi;o.play('level');if(o.eve)o.play('flare')}});at=hi+2.6;
 if(o.four){a.push({at,cap:T('You listen for a moment.')});at+=1.7;a.push({at,cap:T('"Four," very quietly.'),fx:()=>{st.four=1;o.play('groan')}});at+=1.9}
 due=at+.6;return a}
function draw(){
 grid=new Array(C*R);const T=o.T,lit=st.bios?.95:st.power?.75:.62,blue=st.bios?.6:0,sw=Math.min(C-4,60),wide=C>=sw+44,Q=R-(wide?0:Math.ceil(56/ch)),sh=Math.max(13,Math.min(wide?20:16,Q-26)),mx=(C-sw)>>1,my=1,base=my+sh+3,seatY=Math.min(wide?18:13,Math.max(9,Q-base-3)),seatX=Math.round(seatY*1.3),floor=Q-4;
 /* the window: getting light, getting dark after a daytime walk, or still going off */
 if(wide){const w=Math.min(20,mx-4),x=mx-w-2,h=12;for(let j=0;j<h;j++)for(let i=0;i<w;i++){const e=i===0||j===0||i===w-1||j===h-1||i===w>>1,z=j/h,dawn=Math.min(1,t/14);
   if(e)put(x+i,3+j,j===0||j===h-1?'=':'|',TONE.frame);else{const n=Math.sin(i*12.9+j*78.2)*43758.5%1,c=o.eve?[10,14,34]:o.day?[14+150*(1-dawn)*z,18+70*(1-dawn)*z,44+30*(1-dawn)]:[18+110*dawn*z,24+70*dawn*z,56+40*dawn];put(x+i,3+j,Math.abs(n)<.12?'.':' ','#c9d5f2',.6,`rgb(${c.map(Math.round)})`)}}
  if(o.eve)for(let k=0;k<3;k++){const u=(t*.55+k*.37)%1,n=Math.floor(t*.55+k*.37),X=x+3+Math.abs(Math.sin(n*7.7+k*3))*(w-7),Y=6+Math.abs(Math.sin(n*3.1+k))*4,r=u*4;for(let i=0;i<10;i++){const a=i*.628,px=Math.round(X+Math.cos(a)*r*1.7),py=Math.round(Y+Math.sin(a)*r);if(px>x&&px<x+w-1&&py>3&&py<2+h&&px!==x+(w>>1))put(px,py,'*',['#ffcf5a','#ff6b8a','#79c8ff'][(n+k)%3],1-u,'rgb(10,14,34)')}}}
 /* the screen */
 for(let j=0;j<sh;j++)for(let i=0;i<sw;i++){const e=i===0||j===0||i===sw-1||j===sh-1;put(mx+i,my+j,e?'#':' ',TONE.frame,.9,e?'#2a3350':st.power?'#0b1734':'#05070f')}
 put(mx+sw-4,my+sh-1,'o',st.power?TONE.good:st.screen?TONE.bad:TONE.dim,1,'#2a3350');mid(C/2,my+sh,'########',TONE.frame,.8,'#2a3350');mid(C/2,my+sh+1,'################',TONE.frame,.8,'#2a3350');
 for(let i=0;i<sw+(wide?40:0);i++)put(mx-(wide?20:0)+i,base-1,'=',TONE.wood,1,'#2c2019');
 if(st.keys)mid(C/2,base-1,'[:::::::::::::]',TONE.text,.9,'#2a3350');
 const iw=sw-4,X=mx+2,Y=my+1;
 if(st.hello){const u=t-st.hello,word=o.eve?String(o.year):T('Hello'),bh=Math.min(sh-7,11),all=banner(word,iw,bh);for(const[i,j]of all)if(i<u*70)put(X+i,Y+2+j,'#',j<bh*.45?'#ffcf5a':'#ff9a4a',1,'#3a2413');if(u>.8)mid(C/2,my+sh-4,T(o.eve?'Happy New Year!':'It started first time.'),TONE.text,1,'#0b1734')}
 else if(st.bios){put(X,Y,'BICHIL BIOS 3.9',TONE.gold,1,'#0b1734');st.lines.forEach(([k,v,c],i)=>{const n=Math.max(2,iw-k.length-v.length-2);put(X,Y+2+i,k+' '+'.'.repeat(n)+' ',TONE.dim,1,'#0b1734');put(X,Y+2+i,k,TONE.text,1,'#0b1734');put(X+iw-v.length,Y+2+i,v,TONE[c]||TONE.text,1,'#0b1734')});
  if(st.load){const n=iw-T('Starting').length-3,k=Math.min(n,Math.floor((t-st.load)/1.35*n));put(X,Y+3+st.lines.length,T('Starting')+' ['+'='.repeat(Math.max(0,k))+' '.repeat(Math.max(0,n-k))+']',TONE.lamp,1,'#0b1734')}}
 /* the case, then the chairs in front of everything */
 const pcY=wide?17:Math.min(17,Q-base-seatY-4),pcX=Math.round(pcY*1.1);if(pcY>10)tower(wide?mx+sw+2:(C-pcX)>>1,wide?base-1-pcY:base,pcX,pcY);
 for(let i=0;i<C;i++)put(i,floor,(i*7+3)%5?'_':' ','#3a4363',.8);
 const gap=Math.min(30,Math.floor((C-2)/3));[[o.seats[0],o.out[0]],[o.seats[1],0],[o.seats[2],o.out[1]]].forEach(([n,out],i)=>{const x=C/2+(i-1)*gap-seatX/2,y=floor-seatY+1;if(!out)sprite(n,x,y,seatX,seatY,0,lit,blue,i===1&&o.crown?1:0);else{const k=Math.round(seatY*.62);sprite('chair',C/2+(i-1)*gap-Math.round(k*1.3)/2,floor-k+1,Math.round(k*1.3),k,0,lit*.8,blue)}});
 /* the caption, on two lines when it has to be */
 const words=st.cap.split(' '),rows=[''];for(const w of words)if((rows[rows.length-1]+' '+w).trim().length>C-4)rows.push(w);else rows[rows.length-1]=(rows[rows.length-1]+' '+w).trim();rows.forEach((s,i)=>mid(C/2,Q-3+i+(rows.length<2?.5:0),s,'#e8ebf5'));
 g.globalAlpha=1;g.fillStyle='#070a14';g.fillRect(-cw,-ch,W+cw*2,H+ch*2);
 for(let k=0;k<grid.length;k++){const c=grid[k];if(c&&c[3]){g.fillStyle=c[3];g.fillRect(k%C*cw,Math.floor(k/C)*ch,cw+.6,ch+.6)}}
 for(let k=0;k<grid.length;k++){const c=grid[k];if(!c||c[0]===' ')continue;g.globalAlpha=c[2];g.fillStyle=c[1];g.fillText(c[0],(k%C+.5)*cw,(Math.floor(k/C)+.54)*ch)}
 const fade=Math.max(1-t/.6,0);if(fade){g.globalAlpha=fade;g.fillStyle='#070a14';g.fillRect(-cw,-ch,W+cw*2,H+ch*2)}g.globalAlpha=1}
let shown=0;
return{
 /* w: {seats: the three figures, from the left: Monitor, you, Keyboard, out:[Monitor, Keyboard] left outside, dents, eve, year, kills, four, T, play, done} */
 play(w){o=w;t=0;shown=-1;st={cap:'',screen:0,keys:0,power:0,fans:0,bios:0,lines:[],load:0,hello:0,four:0};cv=$('room');g=cv.getContext('2d');W=0;todo=plan();$('home').hidden=false;$('skip').textContent=o.T('Skip');fit()},
 step(dt){if(!o)return;t+=dt;while(todo.length&&todo[0].at<=t){const e=todo.shift();if(e.cap!==undefined&&e.cap!==st.cap){st.cap=e.cap;$('told').textContent=e.cap}if(e.fx)e.fx()}if(t>due){this.end();return}if(t-shown>.045){shown=t;fit();draw()}},
 /* presses meant for the walk do not count */
 skip(){if(o&&t>1.2)this.end()},
 end(){if(!o)return;const f=o.done;o=null;$('home').hidden=true;f()},
 /* the last moment, standing still, on a canvas of its own: w by h pixels, characters q pixels tall */
 still(w,W1,H1,q){
  const keep=[cv,g,W,H,C,R,cw,ch,grid,o,t,st];cv=document.createElement('canvas');cv.width=W=W1;cv.height=H=H1;g=cv.getContext('2d');ch=q;cw=ch*.6;C=Math.floor(W/cw);R=Math.floor(H/ch);g.setTransform(1,0,0,1,(W-C*cw)/2,(H-R*ch)/2);g.font=`700 ${ch*.88}px ${Render.FONT}`;g.textAlign='center';g.textBaseline='middle';
  o=w;t=60;st={cap:'',screen:1,keys:1,power:1,fans:3,bios:1,lines:[],load:0,hello:1,four:0};draw();const c=cv;[cv,g,W,H,C,R,cw,ch,grid,o,t,st]=keep;return c},
 get on(){return!!o},get t(){return t},get length(){return due},get state(){return st}};
})();
