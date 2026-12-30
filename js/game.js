/* ------------------------------------------------------------------
   CHEAPER TO WALK. Rules, waves, things you carry and menus.
   models.js sculpts the figures, render.js draws them, sound.js plays the recordings.
   ------------------------------------------------------------------ */
{
'use strict';
const $=i=>document.getElementById(i);

/* ------------------------------------------------------------------
   1. TUNING. Change numbers here to rebalance the game.
   ------------------------------------------------------------------ */
const SHIFT=600,KM=3.9;          // seconds the walk home takes, and how far that is. The shorter walks have their own numbers: STAGE
const SLOTS=4,WIDE=16,WIDER=26;  // tools carried, and separately, gear carried. From level WIDE one more tool, from level WIDER another one and one more piece of gear. Boxes and kiosks raise things too, so a full set is done well before level 50
const PLAYER={hp:100,speed:122,reach:52};
const TOP=50,need=l=>l<12?8+(l-1)*10:118+(l-12)*15;   // the last level, and the notes needed for the next one

/* Every array has 6 entries: levels 1 to 5, then the evolved form. */
const W={
 /* main: what you hold. You pick one before the walk and can trade it at a kiosk, so level-ups never offer another one. far: it shoots */
 shovel:{main:1,name:'Keyboard',icon:'[#]',pair:'stone',evo:'Mechanical keyboard',
  dmg:[18,20,26,30,40,54],cd:[1.2,1.2,1.12,1.05,.95,.7],area:[1,1,1.15,1.3,1.4,1.75],n:[1,2,2,2,2,2],
  txt:['Swings a wide arc in the direction you walk','Swings behind you as well','Hits harder and reaches further','Reaches further and swings faster','Much more damage','Full-circle swings that heal you a little']},
 whip:{main:1,name:'Mouse on a cable',icon:'~~D',pair:'stone',evo:'Wireless mouse',
  dmg:[18,23,30,37,49,64],cd:[1.05,1,.96,.9,.82,.6],area:[1,1.12,1.15,1.3,1.4,1.55],n:[1,1,2,2,3,6],
  txt:['Lashes at the nearest enemy, a long way out. The tip hits hardest','Longer cable, harder hits','Lashes the other way as well','Longer cable, harder hits','One more lash, much more damage','Nothing holds it back: six lashes, all the way round']},
 bones:{main:1,far:1,name:'Shagai',icon:'8%8',pair:'stone',evo:'Four horses',
  dmg:[11,13,16,20,26,31],cd:[1.15,1.1,1.05,.98,.9,.62],n:[1,1,1,2,2,4],hops:[3,4,5,5,7,10],area:[1,1,1,1,1.15,1.35],
  txt:['Flicked at the nearest enemy, then bounces on to two more','One more bounce, harder hits','One more bounce, harder hits','Flicks two at once','Two more bounces, much more damage','All four land on horse, and none of them stops']},
 candle:{main:1,far:1,name:'Roman candle',icon:'==*',pair:'stone',evo:'The whole bundle',
  dmg:[20,24,29,35,44,54],cd:[1.45,1.38,1.3,1.22,1.1,.68],n:[1,1,2,2,3,4],area:[1,1.12,1.15,1.3,1.4,1.7],
  txt:['Fires a ball that bursts and hits everyone around it','Bigger burst, more damage','Fires one more ball','Bigger burst, more damage','Fires one more ball','Every one of them, lit at the same time']},
 laser:{main:1,far:1,name:'Laser pointer',icon:'>--',pair:'stone',evo:'Disco ball',
  dmg:[6,7.5,9,11,14,15],cd:[1.35,1.28,1.2,1.12,1,1.5],n:[1,1,1,2,2,6],area:[1,1.12,1.25,1.3,1.4,1.4],
  txt:['Burns a straight line through everyone in the way','Longer beam, more damage','Longer beam, more damage','A second beam, at somebody else','Longer beam, more damage','Six beams that turn around you']},
 disc:{main:1,far:1,name:'Old CDs',icon:'(o)',pair:'stone',evo:'Blu-ray',
  dmg:[13,16,18,22,27,34],cd:[1.35,1.28,1.2,1.1,1,.7],n:[1,1,2,2,3,5],area:[1,1.1,1.15,1.25,1.35,1.6],
  txt:['Flies the way you walk, cuts through everyone and bounces off walls','Bigger and hits harder','Throws one more CD, behind you','Bigger and hits harder','Throws one more CD','Sharper, faster, and in every direction']},
 salt:{name:'Snowballs',icon:'.o*',pair:'pockets',evo:'Snowstorm',extra:1,
  dmg:[10,11,13,16,19,22],cd:[.95,.9,.82,.75,.66,.2],area:[1,1,1,1.1,1.2,1.3],n:[1,2,3,3,4,3],
  txt:['Thrown at the nearest enemy','Throws one more snowball','Throws one more snowball','Passes through one enemy','One more snowball, thrown faster','A constant blizzard that barely stops']},
 lantern:{name:'Phone torch',icon:'[o)',pair:'gloves',evo:'Floodlight',
  dmg:[4,5.5,7.5,10,13,18],cd:[.5,.5,.48,.46,.44,.36],area:[1,1.15,1.3,1.45,1.6,2.15],
  txt:['Burns anything that comes close','Wider beam, more damage','Wider beam, more damage','Wider beam, more damage','Wider beam, more damage','A huge light that also slows them down']},
 crows:{name:'Gandan pigeons',icon:'\\v/',pair:'lunch',evo:'The whole square',extra:1,
  dmg:[10,12,15,18,22,28],cd:[3,2.8,2.6,2.3,2,0],area:[1,1.05,1.15,1.2,1.3,1.5],n:[2,3,3,4,5,8],
  txt:['Pigeons circle you for a while, then rest','One more pigeon','They circle wider and peck harder','One more pigeon','One more pigeon, shorter rests','Every pigeon in the square, and they never rest']},
 bell:{name:'Car alarm',icon:'(!)',pair:'coffee',evo:'Every car in the yard',
  dmg:[16,20,27,34,44,70],cd:[5,4.6,4.2,3.8,3.2,2.3],area:[1,1.1,1.2,1.35,1.5,2],
  txt:['A ring of sound that throws enemies back','Louder and more often','Louder and more often','Louder and more often','Louder and more often','Finishes off anything already weakened']},
 rod:{name:'Extension lead',icon:'-=:',pair:'keys',evo:'Power cut',extra:1,
  dmg:[22,26,32,40,50,66],cd:[2.6,2.5,2.4,2.2,2,1.2],area:[1,1.1,1.2,1.3,1.4,1.8],n:[2,3,4,5,6,9],
  txt:['Sparks hit enemies at random','One more spark','One more spark','One more spark, wider blast','One more spark, wider blast','The whole district goes off above you']},
 oil:{name:'Hot tea',icon:'{~}',pair:'coat',evo:'Boiled over',extra:1,
  dmg:[7,9,10,13,16,22],cd:[4,3.9,3.7,3.5,3.1,2.2],area:[1,1.15,1.2,1.35,1.5,2],n:[1,1,2,2,3,4],
  txt:['Splashes that scald on the ground','Bigger, hotter splashes','Throws one more cup','Bigger, hotter splashes','Throws one more cup','The whole pavement boils']},
 wreath:{name:'Case fan',icon:'(+)',pair:'boots',evo:'All three fans',extra:1,
  dmg:[17,23,25,33,40,52],cd:[2.2,2.1,2,1.9,1.7,1],area:[1,1.1,1.2,1.3,1.45,1.8],n:[1,1,2,2,3,4],
  txt:['Flies out, cuts through everything, comes back','Hits harder','Throws one more fan','Bigger and hits harder','Throws one more fan','Huge fans, thrown constantly']},
 snowman:{name:'Snowman',icon:'(8)',pair:'scarf',evo:'Grandfather Winter',
  dmg:[24,30,38,50,64,96],cd:[9,8.6,8.2,7.6,7,5.2],area:[1,1.1,1.2,1.3,1.4,1.8],n:[1,1,1,2,2,2],
  txt:['Stands behind you. Enemies near it walk to it, then it bursts','Bursts wider and hits harder','Bursts wider and hits harder','Builds two at once','Bursts wider and hits harder','Two of him, and whoever is near freezes when he goes']},
 led:{name:'LED strip',icon:'=:=',pair:'bank',evo:'Full RGB',
  dmg:[13,17,23,31,42,92],cd:[.5,.48,.46,.44,.42,.36],area:[1.1,1.2,1.3,1.4,1.5,1.9],secs:[3,3.6,4.2,4.8,5.4,7],n:[1,1,2,2,3,4],
  txt:['Shocks whoever steps on it. Walk a circle round them, and everyone inside gets it','Longer strip, more damage','The shock jumps to one more','Longer strip, more damage','The shock jumps to one more','Red burns, blue freezes, green heals you']},
 wrap:{name:'Bubble wrap',icon:'ooo',pair:'strap',evo:'The whole roll',
  dmg:[22,30,40,54,70,120],cd:[15,13.5,12.5,11,9.5,6],area:[1,1.1,1.15,1.25,1.4,1.8],n:[1,1,2,2,3,4],
  txt:['Takes one hit for you. The pop throws everyone back','Comes back faster and pops harder','Two layers','Comes back faster and pops harder','Three layers','Four layers that come back in no time']},
 cab:{name:"Taxi that won't stop",icon:'o=o',pair:'coffee',evo:'Traffic jam',
  dmg:[34,41,48,59,70,86],cd:[6.4,5.9,5.6,5.1,4.6,2.8],area:[1,1.05,1.1,1.2,1.3,1.5],n:[1,1,2,2,3,4],
  txt:['Drives straight through the biggest crowd and does not even slow down','Comes by more often, hits harder','A second one, from the other side','Comes by more often, hits harder','A third one','They come from every side and nobody lets anybody through']},
 smog:{name:'Coal smoke',icon:'(~)',pair:'scarf',evo:'All of January',
  dmg:[5,6,7,8.5,10.5,13],cd:[5.4,5.1,4.8,4.4,4,2.8],area:[1,1.12,1.2,1.35,1.5,1.9],n:[1,1,2,2,2,3],
  txt:['A cloud that drifts with the wind and chokes whoever is in it','Thicker and wider','A second cloud','Thicker and wider','Thicker and wider','You cannot see your own hands, and nobody in it can hurry']},
 ice:{name:'Icicles',icon:'VvV',pair:'keys',evo:'The whole roof',
  dmg:[40,52,64,82,104,136],cd:[3.4,3.2,3,2.7,2.4,1.3],area:[1,1.1,1.2,1.3,1.4,1.7],n:[1,1,2,2,3,6],
  txt:['Comes down on the strongest one you can see','Bigger and sharper','Two at once','Bigger and sharper','Three at once','All of it comes down, and whoever it hits freezes']},
 print:{name:'Office printer',icon:'[=]',pair:'bank',evo:'Paper jam',
  dmg:[12,15,18,22,28,32],cd:[1.8,1.7,1.6,1.45,1.3,.15],area:[1,1,1.1,1.1,1.2,1.3],n:[4,5,6,7,9,3],
  txt:['Spits pages out in every direction','One more page','One more page','Pages go through one enemy','Two more pages','It will not stop printing']},
};
const P={
 stone:{name:'Duct tape',icon:'[@]',max:5,txt:'+12% damage'},
 pockets:{name:'Deep pockets',icon:'\\_/',max:2,txt:'+1 snowball, pigeon, spark, cup and fan'},
 gloves:{name:'Touchscreen gloves',icon:'\\m/',max:5,txt:'+10% area for every tool'},
 lunch:{name:'Sunflower seeds',icon:'.:.',max:5,txt:'Heal 0.4 health each second'},
 coffee:{name:'3-in-1 coffee',icon:'c[]',max:5,txt:'Tools recharge 7% faster'},
 keys:{name:'Magnetic screwdriver',icon:'==-',max:5,txt:'+30% pickup range'},
 coat:{name:'Puffer jacket',icon:'/#\\',max:5,txt:'+15 max health, 1 less damage per hit'},
 boots:{name:'Winter boots',icon:'_LL',max:5,txt:'+8% walking speed'},
 scarf:{name:'Wool scarf',icon:'~S~',max:5,txt:'6% of hits do nothing to you'},
 bank:{name:'Power bank',icon:'[+]',max:5,txt:'Hot tea, smoke, pigeons, snowmen, LED strips, super items and your phone last 12% longer'},
 strap:{name:'Carrying strap',icon:'\\#/',max:5,txt:'You can block again 8% sooner'},
};
/* Small extras. They fill up the cards when there is little or nothing left to raise, so every level up to TOP is worth something. */
const EXTRA={
 hit:{name:'Used to the weight',icon:'>>>',txt:'+4% damage',by:.04},
 warm:{name:'Warmed up',icon:'+++',txt:'+10 max health, and 10 health right now',by:10},
 stride:{name:'Second wind',icon:'>>~',txt:'+2% walking speed',by:.02},
};
/* Who you can play. hp: health on top of 100, speed, reach (picking things up) and might (damage) are multipliers, block: how long a block takes to come back,
   rr: extra rerolls, need: the keepsake that brings this one along. */
const WHO={
 hood:{name:'Cream hood',txt:'Has walked this way before. Starts with two more rerolls.',rr:2},
 hat:{name:'Red hat',txt:'Hard to knock over. 30 more health and faster blocks, but walks 6% slower.',hp:30,block:.7,speed:.94},
 coat:{name:'Yellow jacket',txt:'In a hurry. Walks 10% faster and picks things up from further away, but has 15 less health.',hp:-15,speed:1.1,reach:1.4},
 dog:{name:'Small dog',txt:'Somebody tied the box to its back. Walks 15% faster and other dogs leave it alone, but has 25 less health.',hp:-25,speed:1.15,need:'rat'},
 four:{name:'The fourth',txt:'Very polite. Does 25% more damage, but has 15 less health.',hp:-15,might:1.25,need:'vampire'},
};
/* The computer at home. What you put in it helps on every walk after that. max: levels, at: price of the first level, by: what one level gives,
   as: how the total is written. The prices grow with RISE. */
const RIG={
 cpu:{name:'Processor',txt:'+4% damage',max:5,at:10000,by:.04,as:n=>'+'+4*n+'%'},
 cool:{name:'CPU cooler',txt:'Tools recharge 3% faster',max:5,at:10000,by:.03,as:n=>'+'+3*n+'%'},
 psu:{name:'Power supply',txt:'+8 max health',max:5,at:8000,by:8,as:n=>'+'+8*n},
 paste:{name:'Thermal paste',txt:'Heal 0.1 health each second',max:5,at:6000,by:.1,as:n=>'+0.'+n},
 tower:{name:'PC case',txt:'You can block again 4% sooner',max:5,at:6000,by:.04,as:n=>'+'+4*n+'%'},
 ssd:{name:'SSD',txt:'+2% walking speed',max:4,at:12000,by:.02,as:n=>'+'+2*n+'%'},
 wifi:{name:'Wi-Fi antenna',txt:'+12% pickup range',max:4,at:5000,by:.12,as:n=>'+'+12*n+'%'},
 ram:{name:'Memory',txt:'One more reroll',max:3,at:15000,by:1,as:n=>'+'+n},
 /* one: bought once, yours for good */
 macro:{one:1,name:'Macro keys',txt:'What you hold starts at level 3',max:1,at:30000,by:2},
 pass:{one:1,name:"Regular's card",txt:'Everything at a kiosk costs a quarter less',max:1,at:40000,by:.25},
 screen:{one:1,name:'Second monitor',txt:'Four cards to choose from at every level',max:1,at:50000,by:1},
 charm:{one:1,name:'Khadag on the case',txt:'You start every walk with a blue khadag. If you fall, it gets you back up once',max:1,at:60000,by:1},
 fibre:{one:1,name:'Fibre cable',txt:'What you throw or shoot goes through one more enemy',max:1,at:70000,by:1},
 hub:{one:1,name:'USB hub',txt:'One more of everything you throw or shoot',max:1,at:80000,by:1},
};
const THROWN=['bones','candle','laser','disc','salt','crows','rod','oil','wreath','print'];      // what the USB hub adds to
const RISE=[1,2,4,7,11],TAXI=8000;   // TAXI: what you did not spend on the ride, saved when you get home
const E={
 rat:{hp:7,spd:58,dmg:5,xp:1,r:9,m:1},
 zombie:{hp:15,spd:42,dmg:8,xp:1,r:11,m:1.3},
 bat:{hp:10,spd:88,dmg:5,xp:1,r:9,m:.7,rate:7},
 skeleton:{hp:26,spd:53,dmg:9,xp:2,r:11,m:1.4},
 hand:{hp:48,spd:30,dmg:13,xp:3,r:12,m:3},
 ghost:{hp:34,spd:63,dmg:10,xp:2,r:14,m:.8,alpha:.8},
 spider:{hp:42,spd:80,dmg:10,xp:3,r:13,m:1.2,rate:8},
 pumpkin:{hp:90,spd:46,dmg:14,xp:4,r:15,m:2.4},
 ghoul:{hp:64,spd:88,dmg:13,xp:4,r:13,m:1.3,rate:7},
 knight:{hp:170,spd:50,dmg:18,xp:6,r:15,m:3.4},
 vampire:{hp:135,spd:74,dmg:16,xp:6,r:15,m:2},
 hare:{hp:40,spd:66,dmg:9,xp:4,r:11,m:1.3},          // only on the trolleybus, like the conductor
 lid:{hp:70,spd:80,dmg:0,xp:8,r:12,m:1.3,ai:'lid',soft:1},          // he does not hurt you himself. LID
 mimic:{hp:520,spd:50,dmg:17,xp:20,r:22,m:9,ai:'mimic'},          // MIMIC
 micro:{hp:760,spd:0,dmg:0,xp:20,r:32,m:60,ai:'micro',soft:1},          // MICRO
 urn:{hp:10,spd:0,dmg:0,xp:0,r:11,m:99,still:1},
 hound:{hp:1000,spd:64,dmg:16,xp:40,r:30,m:30,boss:'The last bus',line:'"How much is it?" Nobody answers.',gone:'Its lights go off one by one.',ai:'charge'},
 snap:{hp:3000,spd:56,dmg:15,xp:60,r:28,m:30,boss:'The square photographer',line:'"Nobody moves."',gone:'He folds up his cloth and goes.',ai:'snap'},
 widow:{hp:9000,spd:42,dmg:22,xp:80,r:36,m:40,boss:'The Chimney',line:'Hold your breath.',gone:'You can see the street lamps again.',ai:'shoot'},
 conductor:{hp:4000,spd:50,dmg:16,xp:70,r:20,m:30,boss:'The conductor',line:'"Tickets."',gone:'The tickets are still falling.'},
 singer:{hp:4000,spd:50,dmg:16,xp:70,r:22,m:30,boss:'The oldest brother',line:'"One more song, little brother."',gone:'"You sing well, little brother."'},          // only at the karaoke
 meter:{hp:15000,spd:62,dmg:22,xp:120,r:34,m:45,boss:'The taxi nobody called',line:'The price has gone back up.',gone:'The meter goes back to zero.',ai:'charge'},
 count:{hp:60000,spd:58,dmg:26,xp:200,r:38,m:50,boss:'The man at the arch',line:'"Let me take it the last bit."',gone:'Two corners of the box get lighter.',ai:'count'},
};
/* What a snow pile hides. odds: against each other. wallet: money, as a share of what khuushuur costs right now; cone: seconds nothing hurts;
   bucket: how far the water flies, and seconds they stand frozen (bosses for a third of it). */
const PILE={
 soup:{odds:56,name:'Hot khuushuur',txt:'30 health, and friends who are down get up.'},
 magnet:{odds:13,name:'Full signal',txt:'Every note on the ground comes to you.'},
 flare:{odds:11,name:'Firework',txt:'Hits everyone you can see.'},
 wallet:{odds:8,name:"Somebody's wallet",txt:'Money for the kiosk.',share:[.6,1.1]},
 cone:{odds:6,name:'Ice cream',txt:'At -22. You go numb, and for 5 seconds nothing hurts.',secs:5},
 speaker:{odds:11,name:"Somebody's speaker",txt:'You throw it. Everyone runs to it, it beeps faster and faster, and then it blows up.'},
 bucket:{odds:6,name:'Boiling water',txt:'Freezes in the air, and so does everyone near you.',r:190,secs:3.5},
};
/* ТҮЦ. Every note is taxi money too, 10₮ a point. Prices follow what a level costs, so they climb on the way home. */
const SHOP=[
 {k:'food',m:'soup',name:'Hot khuushuur',txt:'Heal 50 health. Heals and revives both friends.',min:500,at:.9},
 {k:'tea',m:'g_tea',name:'Milk tea',txt:'Walk 25% faster for 45 seconds',min:300,at:.55,secs:45},
 {k:'ticket',m:'g_ticket',name:'Lottery ticket',txt:'One more reroll. One in six also wins five times what it cost',min:700,at:1.2,luck:1/6,pays:5},
 {k:'fizz',m:'g_fizz',name:'Champagne',txt:'The cork hits everyone near you. Then you do 40% more damage for 25 seconds, but you walk a little crooked',min:600,at:1.1,secs:25,eve:1},   // only on New Year's Eve
 {k:'swap',name:'Trade your weapon',txt:'Pick another one to hold. It keeps the level',min:400,at:.5},
 {k:'news',m:'g_news',name:'Newspaper',txt:'Goes under your jacket. The next 5 hits do nothing',min:600,at:1.4,n:5},
 {k:'sausage',m:'g_sausage',name:'Sausage',txt:'Dogs leave you alone for 90 seconds',min:400,at:.6,secs:90,plain:1},   // not on New Year's Eve: that place is for the champagne
 {k:'boom',m:'flare',name:'Fireworks',txt:'You light them right here. Hits everyone you can see, hard',min:600,at:1.1,hit:3},
 {k:'units',m:'g_units',name:'Phone units',txt:'Fills your battery and makes one call: Mum, or a friend with a car',min:1500,at:3},
 {k:'more',m:'chest',name:'From under the counter',txt:'Raise something you carry by a level. You choose what',min:900,at:2.4},
],GOODS=Object.fromEntries(SHOP.map(o=>[o.k,o])),SHELF=['food','tea','news','sausage','fizz','boom','ticket','units','more','swap'];   // the order in the window
const dear=l=>l<12?6+(l-1)*8:94+(l-12)**1.3*10;   // what the prices follow
/* Your phone is the small map. At 22 below it loses drain percent a second, gives up long before zero, at a point between from and to,
   and comes back when it is warm again: warm percent a second, near a kiosk or inside an entrance. */
const COLD={drain:.6,from:14,to:38,warm:45,near:80,on:55};
/* Entrances somebody left open. per: how many on the way to each stop, secs: how long you can stay, heal: health a second,
   apart: how far from each other, crowd: how close they wait outside. Each one works once. */
const DOOR={per:[2,2,0,2,2,1],secs:6,heal:6,apart:620,crowd:84};
/* New Year's Eve. It starts on the square, lead seconds before Computer Land.
   from: minutes past 23:00 when you set off, men: how many of the others are drunk guys instead, last: seconds of fireworks at the end. */
const EVE={from:0,men:.08,last:6.5,lead:105,early:[[['zombie'],7,1.6],[['zombie'],13,1.1]]};
/* Player two is Monitor. speed: against yours, wait: seconds between shoves, safe: seconds after a knock, reach: of the shove,
   near: how close to stand to take a hit for you, rest: seconds before the next one. */
const TWO={speed:1.08,wait:1.1,safe:2.4,reach:66,near:52,rest:4};
/* The box. dmg: how big a hit knocks it loose, odds: how often it does, rest: calm seconds after you get it back, gone: seconds until a thief is away with it. */
const DROP={dmg:14,odds:.35,rest:40,gone:20,from:60};
const TAKERS={rat:1,zombie:1,skeleton:1,hand:1,spider:1,pumpkin:1,ghoul:1,knight:1,vampire:1};   // who has hands, or teeth
/* How everything toughens up on the way. x runs from 0 at Computer Land to 1 at home: by the clock, but whoever is quick does not get off lightly.
   peak in STAGE: how far up it is by the time you get there, however fast you were. */
/* The better your computer and the more often you have got there, the more they want the box. 0 to 1: rig is what a finished computer adds, win what
   every time you got there adds, up to most. hp, dmg, more: what it does at 1 to their health, their hits and how many come; pts: what it adds to the prize. */
const HEAT={rig:.5,win:.1,most:6,hp:1.4,dmg:.85,more:.5,pts:.5};
const tough=()=>Math.max(S.t/SHIFT,Math.min(1,gone()/S.far)*course().peak);
const HARDER={hp:x=>1.1+8*Math.max(0,x)**2+17*Math.max(0,x)**4,dmg:x=>(.85+1.4*x)*(1+HEAT.dmg*S.heat),spd:x=>1+.35*x};
/* One wave every 50 seconds: who walks in, how many to keep on the field, seconds between spawns. */
const WAVES=[
 [['rat'],18,.75],[['rat','zombie'],35,.55],[['zombie','bat'],45,.5],[['skeleton','bat','zombie'],56,.45],
 [['skeleton','hand'],66,.4],[['ghost','skeleton'],100,.36],[['spider','ghost'],120,.32],[['pumpkin','spider'],140,.3],
 [['pumpkin','ghoul','bat'],165,.26],[['knight','ghost','ghoul'],185,.24],[['knight','pumpkin','spider'],210,.22],[['knight','vampire','ghoul'],240,.2],
];
/* [second, what, detail] */
const EVENTS=[
 [55,'elite'],[85,'swarm',12],[120,'elite'],[150,'ring','zombie'],[178,'swarm',18],[200,'boss','hound'],[250,'elite'],[275,'swarm',30],
 [310,'ring','hand'],[330,'elite'],[380,'boss','widow'],[420,'swarm',46],[440,'elite'],[465,'ring','pumpkin'],[490,'elite'],[505,'swarm',60],[530,'arch'],[570,'swarm',60],
];

/* Points. metre: every metre walked. foe: times the enemy's own worth, 1 to 6. elite: a big red one. block: a clean block,
   worth up to five times that in a long combo. */
/* job: for what you do at a stop, home: for getting there, friend: for each friend who got there too, whole: if the box was never dropped. */
const POINTS={home:10000,job:1500,friend:2500,whole:2500,metre:10,foe:1,elite:1000,block:250,hound:5000,snap:6000,widow:10000,conductor:7000,singer:7000,strike:300,meter:14000,count:25000};

/* THE WALKS. Each one is its own way through the real town: UB.ROUTES in ubmap.js has where it starts, where it stops and how far it is.
   ask: what can be waiting at each stop (JOBS), one of them is drawn. doors: open entrances on the way to each stop.
   rows: its waves, like WAVES; the last one only starts when you get there. mid: bosses on the way, [second, who]. last: who comes in the
   last wave, and how tough. cuts: seconds when the lights go out. map: the corner of the town the small map shows.
   fare: what a taxi would have cost, prize: points for getting there. lines: said when that much is left.
   wait, soon, open, there: what you hear when you arrive, while you hold out, when it opens and when you are in. won, quip: the last page. */
const STAGES=['gandan','square','granny','third','home'];
const STAGE={
 gandan:{name:'Gandan',why:'Before you plug it in, somebody has to bless it.',pic:'gandan',peak:.32,ask:[['light','cross'],['wheels','pigeons']],doors:[2,1,0],fare:3000,prize:3000,map:[-8400,-9000],
  rows:[[['rat'],18,.75],[['rat','zombie'],32,.57],[['zombie','bat'],40,.53],[['skeleton','bat','zombie'],50,.49],[['skeleton','zombie','bat'],54,.45]],
  mid:[],last:['hound',1000],cuts:[128],lines:[{km:99,get say(){return'1.3 km. First it has to be blessed.'+sunset()}},{km:.5,say:'0.5 km. The pigeons are awake. They should not be.'}],
  wait:'The temple doors are still shut.\nHold on.',soon:'The doors open in {}',open:'The doors are open.\nBring the box.',there:'0 km. They ring a bell for it.',won:'It is blessed now',quip:'The monk asks what it does. Then he blesses it twice.'},
 square:{name:'Sukhbaatar Square',why:'Everybody has a picture there. Now it needs one too.',pic:'sukhbaatar',peak:.4,ask:[['song'],['taxi','clock']],doors:[2,2,1],fare:4000,prize:4500,map:[-2050,-9000],
  rows:[[['zombie'],14,.85],[['zombie','bat'],28,.62],[['bat','skeleton'],36,.56],[['skeleton','zombie','bat'],42,.52],[['spider','skeleton'],46,.5],[['spider','zombie','skeleton'],58,.45]],
  mid:[],last:['snap',2600],cuts:[134],lines:[{km:99,get say(){return'1.8 km. First, a picture in front of Sukhbaatar.'+sunset()}},{km:.7,say:'0.7 km. Three shadows and a box. And one more shadow.'}],
  wait:'The square. Somebody is setting up a camera.\nHold on.',soon:'He runs out of film in {}',open:'He has one picture left.\nStand in front of the statue.',there:'0 km. Everybody say "computer".',won:'You have the picture',quip:'The horse blinked. You look good, though.'},
 granny:{name:"Grandmother's ger",why:'She wants to see what the money went on.',pic:'ger',peak:.46,ask:[['dog','lost','clock'],['ovoo']],doors:[2,1,0],fare:5000,prize:6000,map:[-2050,-10250],
  rows:[[['rat'],18,.75],[['rat','bat'],30,.6],[['rat','hand'],36,.57],[['hand','skeleton','bat'],42,.53],[['skeleton','ghost'],46,.5],[['ghost','hand'],54,.47],[['ghost','ghoul','hand'],66,.43]],
  mid:[],last:['widow',5200],cuts:[172],lines:[{km:99,get say(){return'2.0 km. Grandmother wants to see it.'+sunset()}},{km:1.3,say:'1.3 km. One of you keeps looking back.'}],
  wait:'Her ger. The tea is not ready yet.\nHold on.',soon:'The tea is ready in {}',open:'The tea is ready.\nBring it in.',there:'0 km. "Mind your head."',won:'Grandmother has seen it',quip:'"Where does the wood go in?" She liked it.'},
 third:{name:'Third khoroolol',why:"At Grandmother's it did not start. A man there can fix it.",pic:'tower',peak:.62,ask:[['cross','light'],['wires','smoke'],['dog','lost']],doors:[2,2,2,2],fare:6000,prize:8000,map:[-12750,-9000],
  rows:[[['rat','zombie'],20,.75],[['zombie','bat'],32,.6],[['skeleton','rat'],38,.56],[['skeleton','spider'],44,.52],[['spider','ghost'],54,.47],[['ghost','hand','bat'],80,.4],[['pumpkin','spider'],80,.42],[['knight','ghost','ghoul'],104,.37],[['knight','vampire','ghoul'],120,.34]],
  mid:[[225,'hound'],[380,'widow']],last:['meter',12000],cuts:[262],lines:[{km:99,get say(){return'2.4 km. It did not start. A man over there fixes them.'+sunset()}},{km:1.5,say:'1.5 km. The box is warm. It is not plugged in.'}],
  wait:'His door. He is looking for his screwdriver.\nHold on.',soon:'He finds it in {}',open:'He has found it.\nGive him the box.',there:'0 km. He opens it up.',won:'It starts now',quip:'He blew on it and gave it back. It works.'},
 home:{name:'Bichil arch',why:'It works. Now take it home.',pic:'arch',peak:.8,ask:[['light','cross'],['wheels','pigeons'],['lost','smoke'],['dog','wires'],['taxi','clock']],doors:DOOR.per,fare:TAXI,prize:POINTS.home,map:[-12750,-9000],
  rows:WAVES,mid:[],last:null,cuts:[258,478],wait:'The arch. The lamp is not on yet.\nHold on.',soon:'The lamp comes on in {}',open:'The lamp at the arch is on.\nGet the box there.',there:'0 km. The lamp is on.',won:'You got it home'},
};
const sunset=()=>S.day?'\nThe sun goes down at five.':'';
/* what happens when on the shorter walks: the same surprises as on the way home, as far as they go, with bosses of their own */
const planOf=k=>k==='home'?EVENTS:STAGE[k].plan??=[...EVENTS.filter(e=>!/boss|arch/.test(e[1])&&e[0]<(STAGE[k].rows.length-1)*WAVE.secs-4),...STAGE[k].mid.map(([t,b])=>[t,'boss',b])].sort((a,b)=>a[0]-b[0]);
/* Waves. secs: how long one lasts, rush: seconds at the start when they come faster, rest: calm seconds at the end, when every note flies to
   you, hold: seconds of the last wave, early: waves on the way to Computer Land on New Year's Eve. */
const WAVE={secs:50,rush:6,fast:2.2,rest:5,hold:50,early:2};
/* A power cut. secs: how long, beam: how far your phone torch reaches in it, cars: how many of the parked cars have their lights on. */
const CUT={secs:30,beam:300,cars:.45},NIGHTS=250;
/* Blocking with the box. open: seconds a shove can catch something. miss, crowd, clean: seconds until the next one
   after catching nothing, a crowd, or a proper attack (a charge, a lunge or something thrown). tired: every miss in
   a row adds this much, so timing beats hammering the key; a short rest or a clean block clears it. slow: how fast you walk
   after a miss, until you can block again. heal: health back for a clean block. */
/* Your friends. hearts: knocks each can take, rest: seconds before Monitor can step in front of you again, mend: seconds to get a heart back,
   safe: seconds after a knock when nothing else hurts, help: seconds you stand by to get one up. every, reach, dmg: Keyboard's snowballs. */
const PAL={hearts:4,rest:8,mend:10,safe:5,help:.7,every:1.3,reach:240,dmg:t=>8+t*.05};
/* Super items. One turns up near you at each of these seconds and every boss leaves one; it waits there until you walk into it.
   secs: how long it lasts. The khadag stays with you until you need it. */
const SHINE=[100,290,450];
const SUPER={
 taxi:{name:'Friend with a car',txt:'Get in. Drive over everything!',secs:7,cue:'taxi'},
 mum:{name:'Mum is calling',txt:'Nobody moves until she hangs up.',secs:6,cue:'magnet'},
 card:{name:'Graphics card',txt:'Everything you carry works twice as fast and hits harder.',secs:12,cue:'zap'},
 salute:{name:'Hundred-shot firework',txt:'It goes off at everyone around you.',secs:8,cue:'flare'},
 silk:{name:'Blue khadag',txt:'If you fall, it gets you back up once.',cue:'gandan'},
};
/* What each enemy leaves behind. many: about how many of them you beat on one whole walk. LEAVE: how many keepsakes a kind leaves
   per walk, before you have your first and after; big: chance from a big red one. Bosses always leave theirs.
   KNOWN: how many you need for each +10% damage against that enemy. */
const LEAVE={first:.5,again:.25,big:.2},KNOWN=[1,3,8];
const KEEP={
 rat:{foe:'Small dog',name:'Chewed ball',txt:'It wants you to throw it.',many:130},
 zombie:{foe:'Long man',name:'Bottle cap',txt:'Comes with one older brother.',many:270},
 bat:{foe:'Black bag',name:'Bag handle',txt:'The bag went on without it.',many:800},
 skeleton:{foe:'Ice chopper',name:'Orange vest',txt:'One size fits nobody.',many:600},
 hand:{foe:'Stray cow',name:'Ear tag',txt:'It says 4. There were only three cows.',many:160},
 ghost:{foe:'Smoke',name:'Jar of smoke',txt:"Don't open it indoors.",many:1100},
 spider:{foe:'Cables',name:'Strange plug',txt:'It fits nothing. It still wants to.',many:1200},
 pumpkin:{foe:'The man facing the wrong way',name:'Watch with no hands',txt:"No, you don't know what time it is.",many:1300},
 ghoul:{foe:'Long dog',name:'Long leash',txt:'You are still waiting for the end of it.',many:1200},
 knight:{foe:'Empty taxi',name:'Taxi meter',txt:"It says zero. Don't get in.",many:1000},
 hare:{foe:'Fare dodger',name:'Hat with ears',txt:'One ear still turns when a bus goes by.',many:12},
 lid:{foe:'Lid thief',name:'Iron hook',txt:'It opens every street in town.',many:5},
 mimic:{foe:'The hungry kiosk',name:'Price tag',txt:'Milk tea, 20₮. You should have known.',many:3},
 micro:{foe:'Full microbus',name:'Route sign',txt:'Sapporo and back. It never came back.',many:3},
 vampire:{foe:'The fourth',name:'Fourth screw',txt:'Only three were left over.',many:350},
 hound:{foe:'The last bus',name:'Bus ticket',txt:'There is no price on it.',many:1},
 snap:{foe:'The square photographer',name:'Old photograph',txt:'There are four of you in it.',many:1},
 widow:{foe:'The Chimney',name:'Warm brick',txt:'Somebody was only trying to keep warm.',many:1},
 conductor:{foe:'The conductor',name:'Ticket punch',txt:'It clicks once at every stop. You are at home.',many:1},
 singer:{foe:'The oldest brother',name:'Microphone',txt:'It is still warm. It is still on.',many:1},
 meter:{foe:'The taxi nobody called',name:'Roof light',txt:'It comes on when you get tired.',many:1},
 count:{foe:'The man at the arch',name:'Leather glove',txt:'It is still holding its hand out.',many:1},
};
/* The enemy library: what each one does, and what to do about it. */
const ABOUT={
 rat:['The first one to find you. It slides on ice, just like you.','Anything works. Get your first levels here.'],
 zombie:['Sure that you are his little brother. Some of them throw bottles.','Block a bottle and it flies back.'],
 bat:['Weak, but they come in whole flocks and fly straight through.',"Step out of the flock's way."],
 skeleton:['Clears the ice, with nobody inside the vest. Never slips. Some of them throw ice.','Do not fight them on the ice. You slide, they do not.'],
 hand:['Eats cardboard, and your box is cardboard. Slow, hits hard, and is hard to push back.','Keep walking. It cannot catch you.'],
 ghost:['Goes straight through the others instead of waiting behind them.','Burn it with the phone torch before it gets close.'],
 spider:['Quick, and never alone.','Use things that hit many at once: the car alarm, hot tea, the case fan.'],
 pumpkin:['Walks backwards and asks you the time. It takes a lot to stop him.','Do not answer. Keep your distance.'],
 ghoul:['Very fast, and longer than it should be. It slides on ice.','Turn sharply on the ice and it slides past you.'],
 knight:['Nobody is driving. The toughest one there is, except for the bosses.','Slow enough to walk away from. Do not get in.'],
 vampire:['Counts itself as one of you. It only comes on the last stretch.','Fast and tough. Evolve something before you get there.'],
 hare:['Got on in 1987 and never paid. The hat grew ears.','Hit first when you see the "!", then throw.'],
 lid:['Runs ahead of you, takes the lids and leaves the wells open.','Everybody falls in, not only you. Lead them over one.'],
 mimic:['Looks like a kiosk until you walk past. Then it bites and eats your money.','It blinks, and it is not on your map. Hit it first.'],
 micro:['He says there is one seat left. Then thirty people get out.','Block at its door twice to kick it shut. The driver thinks everybody is in and drives off, straight through them.'],
 hound:['Stops, points its lights at you, and drives straight at you.','Step aside, or block at the last moment to stun it.'],
 snap:['Counts to three and takes your picture. Everyone in it has to stand still.','Stop walking just before the flash.'],
 widow:['Blows a ring of smoke in every direction.','Walk between the puffs, or block one and send it back.'],
 conductor:['Comes down the aisle when everybody else has gone out of the window. Her bag stops every hit.','Hit a big "!" back, step aside from "X", send the tickets back, or throw somebody at her.'],
 singer:['Has the microphone at the karaoke and will not give it back. He hardly feels a hit that is not on the beat.','Hit when the ring at your feet closes. Step aside from "X".'],
 meter:['Everything the empty taxis are, only bigger. It turns its lights on and comes.','Step aside, or block at the last moment to stun it.'],
 count:['Throws, calls the black bags, and is suddenly standing next to you.','You do not have to win. Hold on until the lamp comes on.'],
};
const PARRY={open:.2,miss:1.1,slow:.55,tired:.5,crowd:.8,clean:.25,heal:4,reach:92,push:620};

/* ------------------------------------------------------------------
   2. SMALL HELPERS, COLOURS AND WEATHER
   ------------------------------------------------------------------ */
/* still0: the device asks for less movement. calm: fewer flashes and effects, a choice in the settings, and what such a device starts with.
   nomove: nothing glides or bobs either */
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
const C={bone:rgb('#eceaf0'),blood:rgb('#ff4a55'),lamp:rgb('#ffd9a0'),gold:rgb('#ffcf5a'),fire:rgb('#ff8a3c'),soul:rgb('#79f0dc'),soul2:rgb('#86adff'),soul3:rgb('#ff8fb0'),sodium:rgb('#ffb066'),steel:rgb('#dfe8f4'),ice:rgb('#c9dcff'),mauve:rgb('#b79ae0'),stone:rgb('#a5abbd'),off:rgb('#59627a'),led:rgb('#ff5ac8'),laser:rgb('#6dff4a'),print:rgb('#4d5f86'),dent:rgb('#060a18'),breath:rgb('#dbe6f7'),white:[1,1,1]};
const SMOKE=[rgb('#8d8577'),rgb('#6b6660')];
const TONE={rat:rgb('#d3b088'),zombie:rgb('#c89a78'),bat:rgb('#8089b0'),skeleton:rgb('#ff9a52'),hand:rgb('#b98a64'),ghost:rgb('#b9ada0'),spider:rgb('#bfe6ff'),pumpkin:rgb('#f0924a'),ghoul:rgb('#c0ab8e'),knight:rgb('#ffd98a'),vampire:rgb('#97a4cc'),urn:C.white,hound:rgb('#ff7a70'),hare:rgb('#8fd3e6'),lid:rgb('#aeb9d2'),mimic:rgb('#5f8fe0'),micro:rgb('#dfe6f2'),conductor:rgb('#8ea4e6'),singer:rgb('#ff8fc8'),snap:rgb('#d6b98a'),widow:rgb('#c9b8a6'),meter:rgb('#ffd98a'),count:rgb('#e6bd86')};
const store=(k,v,f)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem('walk-'+k));localStorage.setItem('walk-'+k,JSON.stringify(v,f))}catch{return null}};
const still0=matchMedia('(prefers-reduced-motion: reduce)').matches;let calm=store('calm')??still0,nomove=still0&&calm;document.body.classList.toggle('calm',calm);
let shaking=store('shake')??!calm;                // the picture shakes on hard hits, blocks and fireworks
let mute=!!store('mute'),duo=!!store('duo');const vol={street:1,fx:1,song:1,...store('vol')};vol.walk??=vol.song;
/* How many of each enemy you have beaten, over all your walks. 0: you have met it, nothing more. */
const met=store('met')||{};
const tally=()=>{if(!S||!S.beat)return;for(const k in S.beat)met[k]=(met[k]||0)+S.beat[k];S.beat={};store('met',met);const n=S.cash-S.put;if(n){S.put=S.cash;save(n)}};
/* savings: what is left in your pocket when a walk ends, however it ends */
/* The walk you are on is kept in this browser: when you stop, at every new level, every few seconds, and when the page closes. It goes
   when you fall, when you are home and when you start another. Raise v if an older walk can no longer be read. Once you are under the
   arch the last one kept stays until the numbers are counted; only the money already paid out is noted in it. */
const KEPT={v:1,every:15};let keptT=0;
function keepWalk(){
 keptT=0;if(!S||S.over)return;
 if(S.phase==='play'){store('kept',{v:KEPT.v,s:S},(k,v)=>typeof v==='number'&&v%1?Math.round(v*1e4)/1e4:v);return}
 const k=store('kept');if(k){k.s.put=S.put;k.s.beat={};store('kept',k)}
}
const dropWalk=()=>store('kept',null);
const kept=()=>{const k=store('kept'),s=k&&k.v===KEPT.v&&k.s;try{return s&&WHO[s.who]&&STAGE[s.stage||'home']&&Object.keys(s.w).every(q=>W[q])&&Object.keys(s.g).every(q=>P[q])&&s.en.every(e=>E[e.k])&&Number.isFinite(s.p.x+s.p.y+s.p.hp+s.t)?s:null}catch{return null}};
/* going on with it: anything a newer game has added gets its starting value */
function goOn(){
 const s=kept();if(!s){dropWalk();words();$('start').focus({preventScroll:true});return}
 const k=s.stage||'home',n=newRun(s.eve,s.duo,{who:s.who,arm:Object.keys(s.w).find(k=>W[k].main)},s.day,k);store(pickKey(k),s.pick);if(s.outs===undefined)s.outs=STAGE[k].cuts.filter(t=>t<=s.t).length;s.wave??=waveOf(s).n;for(const k in s.w)if(W[k]&&s.w[k].lv===6)grew(k);
 try{begin({...n,...s,p:{...n.p,...s.p}},s.eve,1)}catch(e){console.error(e);Crash.report(e);S=null;dropWalk();toMenu();return}
 Render.zoom(zoomNow=zoomTo);dirty=true;paused();
}
let money=store('money')||0;const rig=store('rig')||{};
const save=n=>{const m=store('money');money=Math.max(0,(m==null?money:m)+n);store('money',money);if(n>0)play('coins')};
const rigPrice=k=>RIG[k].at*RISE[rig[k]||0],rigFull=k=>(rig[k]||0)>=RIG[k].max,canUpgrade=()=>Object.keys(RIG).some(k=>!rigFull(k)&&rigPrice(k)<=money);
/* Words. The English text is the key; words.js holds the Mongolian. {} is filled in afterwards. */
const MN=window.WORDS_MN||{},lost=new Set();let lang=store('lang')||(/^mn/i.test(navigator.language||'')?'mn':'en');
const T=(s,...a)=>{let o=lang==='mn'?String(s).split('\n').map(l=>{if(MN[l]===undefined&&/[a-z]{2}/i.test(l))lost.add(l);return MN[l]??l}).join('\n'):String(s);for(const v of a)o=o.replace('{}',()=>v);return o};
const play=(k,x)=>Sound.play(k,x===undefined||!S?0:(x-S.p.x)/(vw/2));

/* What you picked last time: who you are and what you hold. A character you have not found yet cannot be picked. */
const byDay=()=>store('when')==='day';                      // you can walk home by night or by day; New Year's Eve is always at night
const open=k=>!WHO[k].need||!!shelf[WHO[k].need],picked=()=>{const w=store('who'),a=store('arm');return{who:WHO[w]&&open(w)?w:'hood',arm:W[a]&&W[a].main?a:'shovel'}};
const suit=(who,free)=>(free?'manfree':'man')+(who==='hood'?'':'_'+who),mainOf=()=>Object.keys(S.w).find(k=>W[k].main);

/* Screen size. ZOOM keeps the same field of view on every screen; the title is closer in. */
const ZOOM={play:1,menu:1.75};let vw=940,vh=600,zoomNow=1,zoomTo=1,base=1,ui=1,notch=0,tall0=0,pocket=false;                    // pocket: a small screen, where only what you need while walking is shown
function resize(){
 const w=Math.max(innerWidth,200),h=Math.max(innerHeight,200),dpr=Math.min(devicePixelRatio||1,Math.min(2,Math.sqrt(5.2e6/(w*h))));
 {const c=getComputedStyle(document.documentElement),n=k=>parseFloat(c.getPropertyValue(k))||0;notch=n('--sl')+n('--sr');tall0=n('--st')+n('--sb')}
 base=Math.min(2.4,Math.max(.62,Math.sqrt(w*h/(940*600))));vw=w/base;vh=h/base;
 ui=Math.max(1,Math.min(1.7,Math.min(w/1280,h/760)));$('hud').style.zoom=ui;$('veil').style.zoom=ui;pocket=w<620||h<480;for(const k of['hud','box'])$(k).classList.toggle('phone',pocket);Logo.size();mid();
 Render.resize(w,h,dpr,base);Render.zoom(zoomNow);dirty=true;chart.at=0;
}

/* Somebody is always letting off fireworks. f is how bright the sky is right now. */
const storm={f:0,at:-9,next:6,t:0};
function strike(p=1){storm.at=storm.t;storm.p=p;storm.next=storm.t+rnd(34,18)}
function weather(dt){
 storm.t+=dt;
 if(storm.t>storm.next&&(!S||S.t<SHIFT*.95)&&(!S||S.phase!=='dawn')&&!S?.day){strike(rnd(.75,.45));setTimeout(()=>play('thunder'),rnd(1500,500))}
 const a=storm.t-storm.at,f=a<0?0:Math.exp(-a*8)*Math.min(1,a*30)+(a>.17?.8*Math.exp(-(a-.17)*5.5):0);
 storm.f=f*(storm.p||0)*(calm?.12:1)*(1-.7*sun.day);
 Sound.rain(S?Math.max(0,1-Math.max(0,S.t/SHIFT-.93)/.07)*(mode==='play'?1:.5)*(karaoke()?.12:1):.8);
 const in1=karaoke()&&(mode==='play'||mode==='pause')&&S.phase==='play'&&S.bus.st!=='end';Sound.stage?.(in1,mode!=='play');if(!in1&&S&&S.phase==='play'&&!S.bus&&mode==='play'){const d=S.doors.find(o=>o.song&&!o.used);if(d&&off(d,S.p.x,S.p.y)<1500)Sound.ready()}
}

/* ------------------------------------------------------------------
   THE WALK. ubmap.js holds the real streets and buildings, 8 units to a
   metre, and knows the way home. A line is said when that much is left.
   ------------------------------------------------------------------ */
const WALK=[
 {km:99,get say(){return S.eve?'31 December, eleven at night.\nMonitor wanted to see the tree first.':"3.9 km. It's cheaper to walk."+(S.day?'\nThe sun goes down at five.':'')}},
 {km:3.86,get say(){return S.eve?"The computer shop has closed.\n3.9 km. It's cheaper to walk.":''}},                 // the New Year's Eve walk comes past where the others start
 {km:2.7,say:'2.7 km. One. Two. Three.'},
 {km:1.5,say:"1.5 km. Somebody's boots, exactly the same as yours."},
];
const SOLID={ovoo:36,lamp:5,dead1:9,dead2:9,tree1:9,tree2:10,tree3:8,car1:23,car2:23,kiosk:20,pavilion:22,slide:13,trafficlight:5,prayerwheels:28,busstop:20,stupa:15,newyeartree:36};
const hash=Models.hash,around=UB.around,ARCH=UB.marks.arch;
/* you slide around solid things; everything else walks straight through */
/* you keep your pace along a wall instead of sticking to it; head-on, you go round by the nearer corner */
let bump=null;
function slide(p,ox,oy,want){
 bump=null;blockers(p);const x=p.x-ox,y=p.y-oy,q=Math.hypot(x,y);if(q>=want*.95)return;
 if(q>want*.12){p.x=ox+x/q*want;p.y=oy+y/q*want}else if(bump){p.x=ox+bump[0]*want;p.y=oy+bump[1]*want}
 blockers(p);
}
function blockers(p){bump=UB.push(p,8)||bump;around(p.x-60,p.x+60,p.y-60,p.y+60,o=>{
 const r=SOLID[o.n];if(!r)return;const dx=p.x-o.x,dy=(p.y-o.y)*1.5,q=Math.hypot(dx,dy),R=r*o.q+6;if(q<R&&q>.01){p.x+=dx/q*(R-q);p.y+=dy/q*(R-q)/1.5}})}
/* Something to do at every stop. The arrow does not lead on, and you cannot win, until it is done.
   r: how close starts it. start, step, aim, line and draw get j, its own plain data in S.job, and o, the stop. */
const JOB={wait:35,ring:170,turn:2.5,car:100,price:6,speed:84,dmg:11,shove:4,slow:.3,heal:60,arch:60,box:3,pay:2.7};   // seconds at the light and the size of its ring; seconds to turn a wheel; the taxi's ring, seconds a price lasts, how fast it follows, what it costs to be hit, seconds saved by blocking it, how fast its price falls while it is close; health for finishing; seconds you hold out at the arch; upgrades you get for it, and money, as a share like the prices in SHOP
const PRICES=[8000,6000,4000,0],OFFERS=['','"Six thousand."','"Four."','"Free. I\'m going that way."'],BACK=['You have the mouse back.','You have the cable back.','You have the screws back. Most of them.'];
const off=(a,x,y)=>Math.hypot(a.x-x,a.y-y),ringOf=(x,y,r,col,a,turn=0)=>{const n=Math.round(r*.42);for(let i=0;i<n;i++){const g=i/n*6.283+turn;Render.char(ch(')'),x+Math.cos(g)*r,y+Math.sin(g)*r*.94,17,g,col,a)}};
const TASKS=[
 {r:140,say:'3.3 km. West Crossroads. Everyone here is your brother.\nThe light is red. Wait here.',done:'The light is green.',
  start(p,o){const n=S.eve?14:7;for(let i=0;i<n;i++){const a=i/n*6.283;spawn('zombie',o.x+Math.cos(a)*330,o.y+Math.sin(a)*290)}return{left:JOB.wait,in:1}},
  step(j,dt,p,o){j.in=off(p,o.x,o.y)<JOB.ring?1:0;if(j.in)j.left-=dt;return j.left<=0},
  aim:(j,p,o)=>j.in?null:o,line:j=>T('Wait for the green light: {}',Math.max(0,Math.ceil(j.left))),
  draw(j,o,t){const c=j.left<4?C.lamp:C.blood;Render.light(o.x,o.y,JOB.ring*1.2,c,j.in?.22:.12);ringOf(o.x,o.y,JOB.ring,c,j.in?.75:.4,t*.05);Render.text(String(Math.max(0,Math.ceil(j.left))),o.x,o.y+JOB.ring*.94+34,44,c)}},
 {r:330,say:"2.2 km. Gandan. Don't put the box down.\nTurn all three prayer wheels.",cue:'gandan',done:'',
  start:()=>({}),step:()=>!!S.blessed,line:()=>T('Prayer wheels: {} of {}',S.wheels.filter(w=>w.on).length,S.wheels.length),
  draw(j,o,t){for(const w of S.wheels)if(!w.on&&w.turn){const n=9,v=Math.ceil(w.turn/JOB.turn*n);Render.text('['+'='.repeat(v)+' '.repeat(n-v)+']',w.x,w.y+76,19,C.lamp);ringOf(w.x,w.y-4,60,C.lamp,.5,t*1.6)}},
  aim:(j,p)=>S.wheels.filter(w=>!w.on).map(w=>({x:w.x,y:w.y+22,name:'Prayer wheels'})).sort((a,b)=>off(p,a.x,a.y)-off(p,b.x,b.y))[0]||null},
 {r:170,get say(){return'1.9 km. One. Two. Three. Four.\n'+(S.duo?'Keyboard is lost in the smoke. Follow the voice.':'Monitor and Keyboard are lost in the smoke. Follow their voices.')},cue:'four',done:'There are three of you again.',
  start(){const at=[];for(const d of[[360,620],[360,620],[260,480]])at.push(UB.spot(S.stop,d[0],d[1],at));S.pals.forEach((f,i)=>{if(S.duo&&!i)return;[f.x,f.y]=at[i];f.a=1.2;f.lost=1;f.down=f.help=f.dash=0;f.hearts=PAL.hearts});return{at,got:[S.duo?1:0,0,0]}},
  step(j,dt,p){j.at.forEach(([x,y],i)=>{if(j.got[i]||off(p,x,y)>44)return;j.got[i]=1;puff(x,y-16,['*','.','o',"'"],i<2?C.lamp:C.stone,20,70,.8);
   if(i<2){S.pals[i].lost=0;play('chest')}
   else{play('groan',x);spawn('ghost',x,y,{elite:1})}});return!!(j.got[0]&&j.got[1])},
  aim:()=>null,line:j=>T('Find Monitor and Keyboard: {} of {}',j.got[0]+j.got[1],2),
  draw(j,o,t){j.at.forEach(([x,y],i)=>{if(j.got[i])return;const q=.55+.45*Math.sin(t*3+i*2);Render.light(x,y,70,C.ice,.3);Render.text(String(i+2),x,y-74,30,C.ice,.4+.6*q);pointer({x,y},'',T(['Voice: "Two."','Voice: "Three."','Voice: "Four."'][i]),C.ice,4,j.at[i]);
   if(i>1)Render.figure('ghost',x,y,{yaw:1.2,t:t*.3,kind:2,alpha:.8,seed:.5,sort:inFront(x,y)})})}},
 {r:170,say:"1.2 km. Fourth khoroolol. The playground is the dog's.\nThe dog has your mouse, your cable and your screws.",cue:'bark',done:'',
  start(p,o){const at=[];for(const q of UB.plays)if(off(q,o.x,o.y)<800&&at.length<3)at.push([q.x,q.y+34]);while(at.length<3)at.push(UB.spot(S.stop,420,700,at));return{at,n:0,x:p.x+50,y:p.y-60,a:0,run:1}},
  step(j,dt,p){const[x,y]=j.at[j.n],d=off(j,x,y);j.run=d>6?1:0;if(j.run){const m=Math.min(d,dt*230)/d;j.a=Math.atan2(y-j.y,x-j.x);j.x+=(x-j.x)*m;j.y+=(y-j.y)*m;return false}
   j.a=Math.atan2(p.y-j.y,p.x-j.x);if(off(p,j.x,j.y)>44)return false;puff(j.x,j.y-10,['*','.','o',"'"],C.lamp,20,80,.7);play('bark',j.x);play('chest');return++j.n===3},
  aim:j=>({x:j.x,y:j.y,name:'Small dog'}),line:j=>T('Get your things back from the dog: {} of {}',j.n,3),
  draw(j,o,t){Render.light(j.x,j.y,80,C.lamp,.42);Render.halo(j.x,j.y-16,38,C.lamp,.26+.1*Math.sin(t*6));Render.figure('rat',j.x,j.y,{edge:1,yaw:j.a,t:j.run?t*2.4:0,scale:1.7,seed:.2,sort:inFront(j.x,j.y)+2});Render.text(['(m)','~=~','.:.'][Math.min(2,j.n)],j.x,j.y-52,19,C.lamp)}},
 {r:170,follows:1,say:"0.6 km. Third khoroolol. A car is driving beside you.\nDon't get in. Walk round the block until it gives up.",cue:'taxi',done:'It drives off. None of you looks round.',
  start(){const[x,y]=edge(10);return{x,y,a:0,n:0,left:JOB.price}},
  step(j,dt,p,o){const dx=p.x-j.x,dy=p.y-j.y,d=Math.hypot(dx,dy)||1;j.near=d<JOB.car?1:0;if(Math.abs(dx)>vw/2+110||Math.abs(dy)>vh/2+110)[j.x,j.y]=edge(10);
   else if(j.push>0){j.push-=dt;j.x-=dx/d*560*dt;j.y-=dy/d*560*dt}else if(d>30&&!(S.sup.mum>0)){j.a=Math.atan2(dy,dx);j.x+=dx/d*JOB.speed*dt;j.y+=dy/d*JOB.speed*dt}
   if(p.guard>0&&d<64&&!(j.push>0)){clash(j.x,j.y,true);j.push=.4;j.left-=JOB.shove}      // the box works on this one too; and one bump, then it backs off
   else if(d<38&&!(j.push>0)&&!(p.inv>0)){wound(JOB.dmg,'knight');j.push=.35}if((j.left-=dt*(j.near?JOB.slow:1))>0)return false;   // it comes along wherever you go, so its price always falls
   j.left=JOB.price;if(++j.n===4)return true;play('taxi',j.x);return false},
  aim:()=>null,line:j=>{const v=Math.max(0,Math.min(8,Math.round((1-j.left/JOB.price)*8)));return T(j.near?'Too close! Get away or block it: {}':"Don't get in: {}",tug(PRICES[Math.min(3,j.n)]))+' ['+'='.repeat(v)+'-'.repeat(8-v)+']'},
  draw(j,o,t){const a=Math.cos(j.a)<0?-1:1;Render.light(j.x,j.y,JOB.car*1.15,C.lamp,.34);ringOf(j.x,j.y,JOB.car,j.near?C.blood:C.lamp,j.near?.8:.4,t*.4);Render.figure('knight',j.x,j.y,{edge:1,yaw:j.a,t,scale:1.75,seed:.7,sort:inFront(j.x,j.y)+2});Render.light(j.x+a*44,j.y+4,44,C.lamp,.4);Render.halo(j.x+a*33,j.y-12,16,C.lamp,.4);Render.text(PRICES[Math.min(3,j.n)].toLocaleString('en-US'),j.x,j.y-78,24,j.near?C.blood:C.lamp)}},
];
/* A second task for every stop. Which one you get is drawn at the start of a walk, never quite the same set twice in a row. */
const ALSO={cross:6,birds:3,lamps:3,arm:118,spin:.8,grab:5,bird:150,shy:132,roof:205,calm:[4.2,2.6],warn:1.2,look:1.6,seen:10,pole:3.4,fix:1.2,zap:92,volt:8,man:58,ask:10,times:3};   // how many times you cross, the long men's reach, how fast they turn, what a hand costs; how fast pigeons fly, how near scares them, how near the temple is home; seconds the smoke is nomove, turns round and looks, and what moving costs; seconds between sparks and to put a wire back, how far a spark goes and what it costs; how fast the man walks and what he costs, how many times he asks
const clockOf=m=>String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
const behind=(f,o)=>{const h=Math.atan2(f.y-o.y,f.x-o.x);for(const d of[0,.5,-.5,1,-1,1.4,-1.4]){const x=f.x+Math.cos(h+d)*85,y=f.y+Math.sin(h+d)*85;if(!UB.inside(x,y,12)&&UB.reach(x,y))return{x,y}}return f};      // the far side of the birds, if there is room to stand there
const MORE=[
 {r:140,say:"3.3 km. West Crossroads. \"Who is your father?\"\nDon't say. Cross six times, clear of their arms.",cue:'groan',done:"They still don't know who your father is.",
  start(p,o){const at=[],men=[],n=S.eve?4:3;for(let i=0;i<4;i++){let q;for(let k=0;k<80;k++){q=UB.spot(S.stop,170,340,at);if((q[0]>o.x)===(i===1||i===2)&&(q[1]>o.y)===(i>1))break}at.push(q)}
   for(let i=0;i<n;i++){const a=i/n*6.283+.6;men.push({x:o.x+Math.cos(a)*165,y:o.y+Math.sin(a)*145,a:a+Math.PI,w:i%2?-1:1})}let c=0;at.forEach((q,i)=>{if(off(p,...q)>off(p,...at[c]))c=i});return{at,men,c,n:0}},
  step(j,dt,p){for(const m of j.men){m.a+=dt*m.w*ALSO.spin*(S.sup.mum>0?0:1);const x=p.x-m.x,y=p.y-m.y,c=Math.cos(m.a),s=Math.sin(m.a),l=x*c+y*s;if(l<12||l>ALSO.arm+8||Math.abs(y*c-x*s)>15)continue;
    if(p.guard>0){m.w=-m.w;m.a+=m.w*.12;clash(m.x+c*l,m.y+s*l,true)}else if(!(p.inv>0)){wound(ALSO.grab,'zombie');m.w=-m.w}}
   const[x,y]=j.at[j.c];if(off(p,x,y)>44)return false;j.n++;play('chest');puff(x,y-10,['*','+','.'],C.lamp,18,80,.7);j.c=(j.c+pick([2,2,1,3]))%4;return j.n===ALSO.cross},
  aim:j=>({x:j.at[j.c][0],y:j.at[j.c][1],name:'The lit corner'}),line:j=>T('Times across: {} of {}',j.n,ALSO.cross),
  draw(j,o,t){j.at.forEach(([x,y],i)=>{if(i!==j.c){ringOf(x,y,40,C.stone,.3,t*.1);return}Render.light(x,y,110,C.soul,.55);ringOf(x,y,40,C.soul,.9,t);Render.text('x',x,y,34,C.soul)});
   for(const m of j.men){const c=Math.cos(m.a),s=Math.sin(m.a);Render.light(m.x+c*70,m.y+s*70,95,C.blood,.24);Render.figure('zombie',m.x,m.y,{edge:1,yaw:m.a,t:t*.5,scale:2.1,seed:.4,sort:inFront(m.x,m.y)});for(let l=26;l<ALSO.arm-8;l+=11)Render.char(ch('='),m.x+c*l,m.y+s*l,19,m.a,C.fire,1,2);Render.char(ch('E'),m.x+c*ALSO.arm,m.y+s*ALSO.arm,24,m.a,C.blood,1,2)}}},
 {r:330,say:"2.2 km. Gandan. Don't put the box down.\nWalk the pigeons home, from behind.",cue:'gandan',done:'',
  start(){const at=[];for(let i=0;i<ALSO.birds;i++)at.push(UB.spot(S.stop,360,600,at));return{at:at.map(([x,y])=>({x,y,a:0,up:0,in:0})),n:0}},
  step(j,dt,p,o){for(const f of j.at){if(f.in)continue;const dx=f.x-p.x,dy=f.y-p.y,d=Math.hypot(dx,dy)||1,hx=o.x-f.x,hy=o.y-f.y,h=Math.hypot(hx,hy)||1;let x=0,y=0;
    if(d<ALSO.shy){const q=.45+.55*(1-d/ALSO.shy);x=(dx/d*.75+hx/h*.6)*q;y=(dy/d*.75+hy/h*.6)*q;if(!(f.up>0))play('crows',f.x);f.up=1}else if(UB.inside(f.x,f.y,12)||!UB.reach(f.x,f.y)){x=hx/h*.45;y=hy/h*.45;f.up=1}   // they do not stay on a roof or in a closed yard, where you could not get behind them
    if(x||y){f.x+=x*ALSO.bird*dt;f.y+=y*ALSO.bird*dt;f.a=Math.atan2(y,x)}f.up-=dt;
    if(h<ALSO.roof){f.in=1;j.n++;play('crows',f.x);puff(f.x,f.y-20,["'",'v','*','.'],C.bone,24,110,.9);}}
   if(j.n<ALSO.birds)return false;if(!S.blessed)bless();return true},
  aim(j,p,o){const f=j.at.filter(f=>!f.in).sort((a,b)=>off(p,a.x,a.y)-off(p,b.x,b.y))[0];if(!f)return null;const b=behind(f,o);return off(p,b.x,b.y)<70||(off(p,f.x,f.y)<ALSO.shy&&off(p,o.x,o.y)>off(f,o.x,o.y))?o:{x:b.x,y:b.y,name:'Pigeons'}},line:j=>T('Pigeons home: {} of {}',j.n,ALSO.birds),
  draw(j,o,t){Render.light(o.x,o.y,ALSO.roof,C.lamp,.2);ringOf(o.x,o.y,ALSO.roof,C.lamp,.35,t*.05);for(const f of j.at){if(f.in)continue;Render.light(f.x,f.y,100,C.lamp,.4);const u=f.up>0?1:0;for(let i=0;i<7;i++){const a=i*2.4+(u?t*2:0),r=9+i*4.5;Render.figure('crow',f.x+Math.cos(a)*r,f.y+Math.sin(a)*r*.8,{yaw:u?f.a:a,t:u?t*3+i:0,scale:.95,z:u?16+Math.sin(t*7+i)*5:0,seed:i*.13,sort:inFront(f.x,f.y)})}if(!(aim&&off(aim,f.x,f.y)<100))pointer(f,'crow',T('Pigeons'),C.lamp,4)}}},
 {r:170,say:"1.9 km. The smoke is looking for somebody.\nLamp to lamp. When it looks, stand still.",cue:'four',done:'You were not the one it was looking for.',
  start(p){const at=[],by=[];for(let i=0;i<ALSO.lamps;i++)at.push(UB.spot(S.stop,300,560,at));let q=p;while(at.length){at.sort((a,b)=>off(q,a[0],a[1])-off(q,b[0],b[1]));const a=at.shift();by.push(a);q={x:a[0],y:a[1]}}return{at:by,n:0,mode:0,left:3.4,x:0,y:0,hit:0}},
  step(j,dt,p){const still=S.sup.mum>0;if(!still&&(j.left-=dt)<=0){j.mode=(j.mode+1)%3;j.left=j.mode===1?ALSO.warn:j.mode===2?ALSO.look:rnd(...ALSO.calm);if(j.mode===1)play('groan');if(j.mode===2){j.x=p.x;j.y=p.y;j.hit=0}}
   S.hush=j.mode===2?1:0;if(S.hush&&!still&&!j.hit&&!S.warm&&!(p.inv>0)&&off(p,j.x,j.y)>22){j.hit=1;wound(ALSO.seen,'ghost');}
   const[x,y]=j.at[j.n];if(off(p,x,y)>46)return false;j.n++;play('chest');puff(x,y-30,['*','+','.'],C.sodium,20,80,.8);if(j.n<ALSO.lamps)return false;S.hush=0;return true},
  aim:j=>({x:j.at[j.n][0],y:j.at[j.n][1],name:'Street lamp'}),line:j=>j.mode===2?T("Don't move!"):j.mode===1?T('It is turning round...'):T('Street lamps: {} of {}',j.n,ALSO.lamps),
  draw(j,o,t){j.at.forEach(([x,y],i)=>{const on=i===j.n;if(i<j.n)return;Render.light(x,y,on?170:60,C.sodium,on?.75:.2);for(let k=0;k<5;k++)Render.char(ch('|'),x,y-6-k*13,19,0,C.stone,on?1:.5,2);Render.halo(x,y-76,on?34:14,C.sodium,on?.9:.35);Render.text('o',x,y-76,26,C.lamp,on?1:.5);});
   if(!j.mode)return;const p=S.p,q=j.mode===1?1-Math.max(0,j.left)/ALSO.warn:1,Y=p.y-vh*.27,col=j.mode===2?C.blood:C.stone;Render.halo(p.x,Y,70+70*q,col,.18+.3*q);Render.figure('ghost',p.x,Y+70,{yaw:Math.PI/2,t:t*.4,kind:2,scale:2+2.4*q,alpha:.35+.45*q,seed:.5,sort:6});Render.text(j.mode===2?'( O )':'(   )',p.x,Y,34+34*q,col,.35+.65*q);if(j.mode===2)ringOf(j.x,j.y,30,C.blood,.95,t)}},
 {r:170,say:"1.2 km. The wires are looking for a plug.\nPut three back. Step away before they spark.",cue:'zap',done:'One staircase gets its lights back.',
  start(p){const at=[];for(let i=0;i<3;i++)at.push(UB.spot(S.stop,320,620,at));return{at:at.map(([x,y],i)=>({x,y,c:i,z:0,fix:0,ok:0})),n:0}},
  step(j,dt,p){for(const w of j.at){if(w.ok)continue;const d=off(p,w.x,w.y);if(!(S.sup.mum>0))w.c+=dt;if(d<62){w.fix+=dt;if(Math.random()<dt*9)puff(w.x+rnd(9,-9),w.y-rnd(60,10),['*','.','+'],C.lamp,1,30,.4)}
    if(w.fix>=ALSO.fix){w.ok=1;j.n++;play('chest');puff(w.x,w.y-40,['*','+','.','#'],C.lamp,30,120,.9);continue}
    if(w.c>=ALSO.pole){w.c=0;w.z=.22;if(Math.abs(p.x-w.x)<vw&&Math.abs(p.y-w.y)<vh)play('zap',w.x);near(w.x,w.y,ALSO.zap,e=>{e.stun=Math.max(e.stun||0,1.8)});if(d<ALSO.zap){if(p.guard>0)clash(w.x,w.y,true);else wound(ALSO.volt,'spider')}}w.z-=dt}return j.n===3},
  aim(j,p){const w=j.at.filter(w=>!w.ok).sort((a,b)=>off(p,a.x,a.y)-off(p,b.x,b.y))[0];return w?{x:w.x,y:w.y+26,name:'Loose wire'}:null},line:j=>T('Wires put back: {} of {}',j.n,3),
  draw(j,o,t){for(const w of j.at){for(let k=0;k<7;k++)Render.char(ch('|'),w.x,w.y-4-k*13,20,0,C.stone,1,2);Render.text('-+-',w.x,w.y-94,26,C.stone);if(w.ok){Render.light(w.x,w.y,120,C.sodium,.5);Render.halo(w.x,w.y-96,26,C.sodium,.8);continue}
   const q=w.c/ALSO.pole,hot=ALSO.pole-w.c<.8,col=hot?C.blood:C.ice;Render.light(w.x,w.y,ALSO.zap*1.2,w.z>0?C.white:col,w.z>0?1:.22+.3*q);ringOf(w.x,w.y,ALSO.zap,col,hot?.95:.4,t*.2);ringOf(w.x,w.y,8+(ALSO.zap-8)*q,col,.85,-t);
   for(let k=0;k<11;k++){const u=k/10,x=w.x+18+u*34+Math.sin(t*5+k*.9)*9*u,y=w.y-90+u*92+Math.cos(t*4+k)*5*u;Render.char(ch(k===10?'*':'~'),x,y,k===10?26:17,Math.sin(t*5+k),k===10?C.lamp:C.steel,1,2)}
   if(w.z>0)for(let k=0;k<16;k++){const a=k*2.4+t*40;Render.char(ch(k%2?'*':'/'),w.x+Math.cos(a)*ALSO.zap*(.3+k/23),w.y+Math.sin(a)*ALSO.zap*(.3+k/23),24,a,C.ice,1,2)}
   if(w.fix){const n=9,v=Math.min(n,Math.ceil(w.fix/ALSO.fix*n));Render.text('['+'='.repeat(v)+' '.repeat(n-v)+']',w.x,w.y+68,19,C.lamp)}if(!(aim&&off(aim,w.x,w.y)<40))pointer(w,'',T('Loose wire'),C.ice,4)}}},
 {r:170,say:"0.6 km. A man is facing the wrong way.\n\"What time is it?\" Find the right clock.",cue:'groan',done:'He thanks you and walks away. It looks as if he is coming closer.',
  start(p,o){const j={n:0,m:S.eve?23*60+(parseInt(nightClock().slice(3))||44):S.day?DAY.from+dayMin():20*60+47+Math.floor(rnd(5)),x:o.x+pick([-1,1])*240,y:o.y-150,push:0};this.ask(j);return j},
  ask(j){const m=j.m,t=[m,m+pick([-10,10,-60,-20]),m+pick([-1,1,2,-2])].sort(()=>Math.random()-.5),at=[];j.at=t.map(v=>{const a=UB.spot(S.stop,240,560,at);at.push(a);return[...a,v]})},
  step(j,dt,p){const dx=p.x-j.x,dy=p.y-j.y,d=Math.hypot(dx,dy)||1;
   if(j.push>0){j.push-=dt;j.x-=dx/d*480*dt;j.y-=dy/d*480*dt}else if(!(S.sup.mum>0)&&d>26){j.x+=dx/d*ALSO.man*dt;j.y+=dy/d*ALSO.man*dt}
   if(p.guard>0&&d<62&&!(j.push>0)){clash(j.x,j.y,true);j.push=.4}else if(d<34&&!(j.push>0)&&!(p.inv>0)){wound(ALSO.ask,'pumpkin');j.push=.35}
   const i=j.at.findIndex(([x,y])=>off(p,x,y)<44);if(i<0)return false;const[x,y,m]=j.at[i];
   if(m!==j.m){j.at.splice(i,1);wound(ALSO.ask,'pumpkin');puff(x,y-10,['?','.',"'"],C.blood,20,90,.7);return false}
   play('chest');puff(x,y-10,['*','+','.',':'],C.lamp,24,90,.8);if(++j.n===ALSO.times)return true;j.m+=1+Math.floor(rnd(3));this.ask(j);return false},
  aim:()=>null,line:j=>T('It is {}. Right clocks: {} of {}',clockOf(j.m),j.n,ALSO.times),
  draw(j,o,t){for(const q of j.at){const[x,y,m]=q;Render.light(x,y,95,C.lamp,.42);ringOf(x,y,40,C.lamp,.6,t*.5);Render.text('['+clockOf(m)+']',x,y-46,27,C.lamp);Render.text('|',x,y-22,22,C.stone);pointer({x,y},'',T('A clock'),C.lamp,4,q)}
   const a=Math.atan2(S.p.y-j.y,S.p.x-j.x);Render.light(j.x,j.y,110,C.sodium,.5);Render.figure('pumpkin',j.x,j.y,{edge:1,yaw:a,t:t*.8,scale:1.9,seed:.6,sort:inFront(j.x,j.y)});Render.text('?',j.x,j.y-92,34,C.sodium,.6+.4*Math.sin(t*4))}},
];
/* Tasks that belong to one place only. song: four notes got away from the boy on the monument; ovoo: three times round, the way the sun goes. */
const ROUND={turns:3,near:44,far:240,note:36,fly:88};
const OWN=[
 {r:230,how:'Four notes got away. Catch them for him.',cue:'ting',done:'He plays it again, and this time he gets to the end.',
  start:(p,o)=>({at:[0,1,2,3].map(i=>({a:i*1.571+.6,r:118+i*24,w:i%2?-1:1,got:0})),n:0}),
  step(j,dt,p,o){for(const q of j.at){if(q.got)continue;if(!(S.sup.mum>0))q.a+=q.w*ROUND.fly*(1+.16*j.n)/q.r*dt;q.x=o.x+Math.cos(q.a)*q.r;q.y=o.y-28+Math.sin(q.a)*q.r*.86;
    if(off(p,q.x,q.y)<ROUND.note){q.got=1;j.n++;play('ting',q.x);play('chest');puff(q.x,q.y-16,['d','b','*','.'],C.soul3,18,90,.8);}}return j.n===4},
  aim(j,p){return j.at.filter(q=>!q.got).sort((a,b)=>off(p,a.x,a.y)-off(p,b.x,b.y)).map(q=>({x:q.x,y:q.y,name:'A note'}))[0]||null},line:j=>T('Notes: {} of {}',j.n,4),
  draw(j,o,t){Render.light(o.x,o.y-10,170,C.soul3,.2);j.at.forEach((q,i)=>{if(q.got)return;const c=[C.soul3,C.lamp,C.soul,C.soul2][i],z=nomove?0:Math.sin(t*5+i)*5;Render.light(q.x,q.y,90,c,.5);Render.halo(q.x,q.y-22+z,34,c,.75);Render.char(ch(i%2?'d':'J'),q.x,q.y-22+z,40,.18*Math.sin(t*4+i),c,1,2);for(let k=1;k<5;k++)Render.char(ch('~'),o.x+Math.cos(q.a-q.w*k*.1)*q.r,o.y-48+Math.sin(q.a-q.w*k*.1)*q.r*.86+Math.sin(t*6+k)*3,18,0,c,.6-k*.12,1)})}},
 {r:200,how:'Walk round the ovoo three times, the way the sun goes.',cue:'gandan',done:'The wind drops. You can hear the stones settle.',
  start:(p,o)=>({a:Math.atan2(p.y-o.y,p.x-o.x),sum:0,n:0,back:0}),
  step(j,dt,p,o){const a=Math.atan2(p.y-o.y,p.x-o.x),d=off(p,o.x,o.y),q=Math.atan2(Math.sin(a-j.a),Math.cos(a-j.a));j.a=a;if(d>ROUND.near&&d<ROUND.far){j.sum=Math.max(0,j.sum+q);j.back=q<-1e-4?Math.min(1,j.back+dt*2):Math.max(0,j.back-dt*3)}
   const n=Math.floor(j.sum/6.283);if(n>j.n){j.n=n;play('gandan');puff(o.x,o.y-50,['*','.','~','+'],BLUE,30,100,1);}return j.n>=ROUND.turns},
  aim(j,p,o){const a=j.a+.62,r=112;return{x:o.x+Math.cos(a)*r,y:o.y+Math.sin(a)*r*.94,name:'Ovoo'}},line:j=>j.back>.6?T('The other way round!'):T('Round the ovoo: {} of {}',j.n,ROUND.turns),
  draw(j,o,t){const f=j.sum/6.283%1,n=44,c=j.back>.6?C.blood:BLUE;Render.light(o.x,o.y,190,BLUE,.3);for(let i=0;i<n;i++){const u=i/n,g=j.a-u*6.283,on=u<f,m=(u*6-(nomove?0:t*.7)%1+1)%1<.34;Render.char(ch(on?'#':m?'>':'.'),o.x+Math.cos(g)*112,o.y+Math.sin(g)*105,on?19:m?22:15,g+Math.PI/2,on?C.gold:c,on?.95:m?.9:.45,1)}Render.text(j.n+'/'+ROUND.turns,o.x,o.y+142,30,on3(f))}},
];
const on3=f=>f>.8?C.gold:C.ice;
const JOBS={light:TASKS[0],cross:MORE[0],wheels:TASKS[1],pigeons:MORE[1],lost:TASKS[2],smoke:MORE[2],dog:TASKS[3],wires:MORE[3],taxi:TASKS[4],clock:MORE[4],song:OWN[0],ovoo:OWN[1]};
/* what you hear when you get to a stop: on the way home every place has its own line, on the other walks it is how far, where, and this */
const LEAD={light:'Everyone here is your brother.',cross:'"Who is your father?"',wheels:"Don't put the box down.",pigeons:"Don't put the box down.",lost:'One. Two. Three. Four.',smoke:'The smoke is looking for somebody.',dog:'The dog was here first.',wires:'The wires are looking for a plug.',taxi:'A car is driving beside you.',clock:'A man is facing the wrong way.',song:'A boy on the steps is playing a song.',ovoo:'Nobody has walked round it today.'};
/* What a place gives you for it: JOB.box upgrades, money, and something that stays with you for the rest of the way. by: how much. */
const GIFTS={
 light:{name:'Green wave',txt:'You walk 8% faster',by:.08},
 cross:{name:'Nobody asks again',txt:'You do 12% more damage',by:.12},
 wheels:{name:"Gandan's blessing",txt:'The box stays in your hands, and you heal as you walk'},
 pigeons:{name:"Gandan's blessing",txt:'The box stays in your hands, and you heal as you walk'},
 lost:{name:'All three of you',txt:'Your friends throw faster and harder',by:.6},
 smoke:{name:'Not the one',txt:'One hit in twelve goes right past you',by:.085},
 dog:{name:'A good nose',txt:'Notes come to you from much further away',by:.6},
 wires:{name:'Lights on the stairs',txt:'Everything you carry works 8% more often',by:.08},
 taxi:{name:'The fare you saved',txt:'Every note is worth half as much again',by:.5},
 clock:{name:'He owes you one',txt:'If you fall, you get back up once'},
 song:{name:'The song stays with you',txt:'Everything you carry reaches 12% further',by:.12},
 ovoo:{name:'Stones at your back',txt:'+25 max health',by:25},
};
const giftOf=k=>k==='clock'&&S.silk?'ovoo':k,thanked=k=>(S.thanks[k]||0)*GIFTS[k].by,payday=()=>Math.round(dear(S.lv)*JOB.pay/10)*100;       // he cannot owe you a second one
function thank(k){k=giftOf(k);S.thanks[k]=(S.thanks[k]||0)+1;if(k==='clock')S.silk=1;const v=payday();S.cash+=v;S.gift={k,v};S.chest=JOB.box;recalc();points('jobs',POINTS.job,S.p.x,S.p.y-60);plus(COMBO.stop,S.p.x,S.p.y-34)}
const course=()=>STAGE[S.stage],doing=()=>{const l=course().ask[S.stop];return l&&(l[S.pick?.[S.stop]]||l[0])},task=()=>JOBS[doing()];
const told=k=>S.stage==='home'?k.say:`${T('{} km',S.km.toFixed(1))}. ${T(UB.stops[S.stop].n)}. ${T(LEAD[doing()])}\n${T(k.how||k.say.split('\n')[1])}`;
const pickKey=k=>k==='home'?'tasks':'tasks-'+k,picks=k=>{const l=STAGE[k].ask,m=Math.min(2,l.filter(s=>s.length>1).length),was=store(pickKey(k))||[];for(let n=0;;n++){const a=l.map(s=>Math.floor(Math.random()*s.length));if(n>40||a.filter((v,i)=>v!==was[i]).length>=m){store(pickKey(k),a);return a}}};
const lastStop=()=>UB.stops.length-1,goal=()=>UB.stops[lastStop()];                         // the stop after the last task is where you are going
function jobs(dt){
 const p=S.p,k=task(),o=UB.stops[S.stop];if(!k)return;
 if(!S.job){if(off(p,o.x,o.y)>k.r)return;S.job=k.start(p,o);if(!k.step(S.job,0,p,o)){tip('job '+doing(),told(k).split('\n').pop(),4);if(k.cue)play(k.cue)}aimT=0}
 if(!k.step(S.job,dt,p,o)||S.phase!=='play')return;
 const did=doing();S.job=null;if(o.k==='cross')S.green=S.t+7;S.stop++;aimT=0;for(const g of S.gems)g.on=true;play('magnet');
 thank(did);p.hp=Math.min(B.maxhp,p.hp+JOB.heal);salvo(p);
}
/* Where you are on the way home. S.stop: the next place. S.km: what is left. S.near: the least that was ever left. */
let aim=null,aimT=0,aimA=0;
const atGoal=p=>{const o=goal();return o.k==='arch'?Math.abs(p.x-ARCH.x)<70&&Math.abs(p.y-ARCH.y)<90:Math.hypot(p.x-o.x,(p.y-o.y)*1.15)<GOAL},GOAL=82,home=()=>S.stop===lastStop()&&atGoal(S.p);
function wayhome(dt){
 jobs(dt);if((aimT-=dt)>0)return;aimT=.15;const p=S.p,along=S.job&&task().follows?1:0,h=S.eve&&!S.stop?UB.guide(p,S):UB.track(p,S.stop+along,1);S.km=h.km;S.near=Math.min(S.near,h.km);aim=S.job?task().aim(S.job,p,UB.stops[S.stop]):h;
 const said=course().lines||WALK;while(S.line<said.length&&S.near<=said[S.line].km){const n=S.line,s=said[S.line++].say;if(s&&!n)say(s.split('\n')[0],2.6)}          // only the first one: after that you have your hands full
 if(S.t>=S.due&&!S.lamp){S.lamp=1;say(course().open,3);if(S.stage!=='home')play('level')}
 if(S.stop<lastStop()){if(atGoal(p)&&(S.stage==='home'||!S.job)&&S.t>(S.nag||0)){S.nag=S.t+12;say(along?'The car is still beside you.\nDon\'t get in.':'Something is still missing.\nFollow the arrow back.',2.8)}return}
 if(S.t<S.due&&h.home&&!S.early){S.early=S.t;S.due=S.stage!=='home'?S.t+WAVE.hold:S.eve?S.t+JOB.arch:Math.min(SHIFT,S.t+JOB.arch);}
 /* he does not come looking for you: he waits where you have to go */
 if(S.early&&!S.gate&&S.t>S.early+5)S.gate=1;
 if(S.stage!=='home'){                            // the last wave of the other walks: somebody comes for the box, and it is over as soon as you beat them
  if(S.gate===1){S.gate=2;const[k,hp0]=course().last;const e=spawn(k,...edge(60),{hp0,...BIG[k]});S.last=e.id;entrance(e)}
  else if(S.gate===2&&S.due>S.t+2.5&&!S.en.some(e=>e.id===S.last&&!e.dead))S.due=S.t+2.5;
  return}
 if(S.gate===1&&Math.abs(p.x-ARCH.x)<vw/2+90&&Math.abs(p.y-ARCH.y)<vh/2+90){S.gate=2;const[x,y]=atGoal(p)?edge(60):[ARCH.x,ARCH.y+20];entrance(spawn('count',x,y))}
}
/* walk up to a stand and it turns; all three, and Gandan looks after you for the rest of the way */
function bless(){const p=S.p;S.blessed=1;recalc();p.hp=Math.min(B.maxhp,p.hp+30);strike(.6);}
function wheels(p,dt){
 for(const w of S.wheels)if(!w.on&&Math.abs(p.x-w.x)<78&&Math.abs(p.y-w.y)<52){
  w.turn=(w.turn||0)+dt;if(w.turn<JOB.turn)continue;
  w.on=S.t;const n=S.wheels.filter(w=>w.on).length;play('gandan',w.x);puff(w.x,w.y-26,['*','.','+',"'"],C.lamp,26,80,.9);
  if(n>=S.wheels.length) bless();
 }
}
/* the nearest kiosk that is still open; walk up to the window and it serves you */
const shopKey=o=>(o.x|0)+','+(o.y|0),price=o=>Math.round(Math.max(o.min,Math.round(dear(S.lv)*o.at/10)*100)*(1-(S.rig.pass||0)*RIG.pass.by)/100)*100,tug=n=>Math.round(n).toLocaleString('en-US')+'\u20ae';
let stall=null,stallT=0;
function kiosks(p){
 let at=null;around(p.x-40,p.x+40,p.y-40,p.y+40,o=>{if(o.n==='kiosk'&&Math.hypot(p.x-o.x,(p.y-o.y)*1.5)<39)at=o});
 if((stallT-=1)<0){stallT=20;stall=null;let d=900;if(S.dead||S.cash>=Math.min(...SHOP.map(price)))around(p.x-700,p.x+700,p.y-520,p.y+520,o=>{if(o.n!=='kiosk'||(S.shut[shopKey(o)]&&!S.dead))return;const q=Math.hypot(o.x-p.x,o.y-p.y);if(q<d){d=q;stall=o}});const f=S.fake;if(f&&!S.dead&&S.cash>=Math.min(...SHOP.map(price))&&Math.hypot(f.x-p.x,f.y-p.y)<d)stall=f}
 if(!at){if(S.at&&Math.hypot(p.x-S.at[0],p.y-S.at[1])>84)S.at=null;return}
 const k=shopKey(at);if((S.at&&S.at[2]===k)||S.shut[k])return;S.at=[at.x,at.y,k];
 if(goods().some(o=>price(o)<=S.cash))openShop();else say(T('Milk tea is {}. You have {}.',tug(price(SHOP[1])),tug(S.cash)),2);
}
/* the phone, and with it the small map */
function phone(dt){
 const p=S.p;let warm=!!S.warm;if(!warm&&S.phone<99)around(p.x-COLD.near,p.x+COLD.near,p.y-COLD.near,p.y+COLD.near,o=>{if(o.n==='kiosk'&&Math.hypot(p.x-o.x,p.y-o.y)<COLD.near)warm=true});
 if(warm){S.phone=Math.min(100,S.phone+COLD.warm*dt);if(S.dead&&S.phone>COLD.on){S.dead=0;S.cut=rnd(COLD.to,COLD.from);play('magnet')}}
 else if(!S.dead&&(S.phone-=(S.t>0)*COLD.drain/B.last*dt)<S.cut&&shoutT<=0){S.dead=1;S.phone=0;stallT=0;tip('phone','Your phone died in the cold.\nWarm it up at a kiosk.',3.4);play('click')}
}
/* Open entrances: which doors stand near the way is worked out once, which of them are open is different every time. */
let porches=null;
function doors(per=DOOR.per){
 porches??=UB.stops.map((_,i)=>{const out=[],seen=new Set();for(const[x,y]of UB.way(i))around(x-330,x+330,y-330,y+330,o=>{
  if(!o.door||seen.has(o)||Math.abs(o.x-x)>420)return;seen.add(o);const X=o.x,Y=o.y+2;if(UB.inside(X,Y+14,7)||off(goal(),X,Y)<420||!UB.reach(X,Y+26))return;
  let ok=true;around(X-36,X+36,Y-4,Y+46,q=>{if(SOLID[q.n]&&Math.abs(q.x-X)<36)ok=false});if(ok)out.push({x:X,y:Y})});return out});
 const a=[];porches.forEach((l,i)=>{for(let n=0,t=0;n<(per[i]||0)&&t<40&&l.length;t++){const q=pick(l);if(a.some(d=>off(d,q.x,q.y)<DOOR.apart))continue;a.push({x:q.x,y:q.y,used:0});n++}});
 /* one more of them is a karaoke, in a part of the way where no trolleybus stands */
 const parts=[...KAR.on[UB.route]||[]].sort(()=>Math.random()-.5);
 for(const[i,near]of[...parts.map(i=>[i,1]),...parts.map(i=>[i,.6])]){const l=porches[i].filter(q=>off(UB.start,q.x,q.y)>KAR.from&&!a.some(d=>off(d,q.x,q.y)<DOOR.apart*near));if(l.length){const q=pick(l);a.push({x:q.x,y:q.y,used:0,song:1});break}}
 return a}
/* Walk up into an open one and all of you are inside. True while you are. */
function porch(dt,my){
 const p=S.p,w=S.warm;
 if(!w){if(S.box||riding()||my>-.3)return false;const d=S.doors.find(d=>!d.used&&Math.abs(p.x-d.x)<19&&p.y>d.y&&p.y<d.y+20);if(!d)return false;if(d.song)return singIn(d);
  d.used=1;S.warm={x:d.x,y:d.y,t:0,out:0};p.x=d.x;p.y=d.y+10;p.vx=p.vy=0;play('block');tip('door','Somebody left the door open. Warm up for a moment.\nWalk down to go back out.',3);return true}
 w.t+=dt;p.inv=Math.max(p.inv,.2);p.hp=Math.min(B.maxhp,p.hp+DOOR.heal*dt);if(Math.random()<dt*5)puff(p.x+rnd(9,-9),p.y-30,['+'],C.lamp,1,16,.9);
 for(const f of S.pals)if(!f.down&&!f.lost){f.x=p.x;f.y=p.y;f.inv=Math.max(f.inv,1)}
 if(w.t<DOOR.secs&&!((w.out||my>.4)&&w.t>.5))return true;
 S.warm=null;p.fx=0;p.fy=1;p.inv=1.4;line(p.x,p.y);play('urn');cam.sh=4;for(const e of S.en){const q=off(e,p.x,p.y);if(!e.dead&&q<150&&!E[e.k].still){const m=Math.sqrt(E[e.k].m*(e.elite?5:1));e.kx+=(e.x-p.x)/(q||1)*260/m;e.ky+=(e.y-p.y)/(q||1)*260/m}}
 return false}
/* the box after a hit: it slides, somebody runs off with it, or you get it back */
function boxLoose(dt){
 const b=S.box,p=S.p;if(!b)return;b.t+=dt;
 if(b.by){const e=S.en.find(e=>e.id===b.by&&!e.dead);if(e){b.x=e.x;b.y=e.y;b.left-=dt;if(b.left<=0){S.phase='dead';S.endT=0;S.by='thief';play('over')}return}b.by=0;b.t=.45;b.vx=b.vy=0}
 const f=Math.exp(-(slick(b.x,b.y)>.5?1.2:4.5)*dt);b.x+=b.vx*dt;b.y+=b.vy*dt;b.vx*=f;b.vy*=f;blockers(b);
 if(b.t>.5&&Math.hypot(p.x-b.x,p.y-b.y)<25){S.box=null;S.boxT=S.t+DROP.rest;play('chest');return}
 if(b.t>1)for(const e of S.en)if(!e.dead&&TAKERS[e.k]&&!e.elite&&Math.hypot(e.x-b.x,e.y-b.y)<e.r+12){b.by=e.id;e.warn=0;b.left=DROP.gone;play('groan',b.x);break}
}

/* ------------------------------------------------------------------
   3. GAME STATE AND RULES. S is plain data, so a run can be saved and restored.
   ------------------------------------------------------------------ */
let S=null,B={},mode='menu',dirty=true;
let fx=[],nums=[],shoutT=0,grid=new Map(),big=false;
const rnd=(a=1,b=0)=>b+Math.random()*(a-b),pick=a=>a[Math.floor(Math.random()*a.length)];
/* how far it is, in km: a New Year's Eve walk starts on the square, and S.t runs up to 0 on the way to Computer Land */
let eveKm=0;const wayKm=(eve,k='home')=>eve?eveKm||=Math.round(UB.guide(UB.square,{via:0}).km*10)/10:UB.ROUTES[k].km,began=()=>S.eve?-EVE.lead:0,age=()=>Math.max(0,S.t);
/* Which walks you can set off on. Each one opens the next. Whoever got home before there were any others has all of them, and whoever has
   ever walked keeps the way home. */
/* whoever played before there were stages could already walk home, so that way stays open for them */
const older=()=>{const b=store('best');if(!store('stages')&&b&&b.score)store('stages',{home:{s:b.score,n:0}})};older();
const trips=()=>store('stages')||{},homed=()=>(store('best')?.wins||0)>0,unlocked=k=>{const i=STAGES.indexOf(k);return i<1||homed()||(k==='home'&&!!trips().home)||!!trips()[STAGES[i-1]]?.n};
const wins=k=>k==='home'?Math.max(trips().home?.n||0,store('best')?.wins||0):trips()[k]?.n||0,heatOf=k=>{const a=Object.keys(RIG);return Math.min(1,HEAT.rig*a.reduce((q,i)=>q+(rig[i]||0)/RIG[i].max,0)/a.length+HEAT.win*Math.min(HEAT.most,wins(k)))};
const going=()=>{const k=store('stage');return STAGE[k]&&unlocked(k)?k:STAGES.find(k=>unlocked(k)&&!trips()[k]?.n)||'home'};
/* Stickers. They stay on your box for good: js/models.js draws them on it. art: what is printed on it, how: what you have to do. */
const STICKERS={
 gandan:{name:'Blessed',how:'Get to Gandan.',art:['  _^_  ','_/___\\_',' |[_]| ']},
 square:{name:'I was here',how:'Get to Sukhbaatar Square.',art:['   ,o  ',' _/)_~ ','[_____]']},
 granny:{name:'Tea drinker',how:"Get to Grandmother's ger.",art:['   |   ',' .-^-. ','(_[_]_)']},
 third:{name:'Fixed once',how:'Get to Third khoroolol.',art:['  _    ',' (_)===',' "  "  ']},
 home:{name:'Home',how:'Get it home.',art:[' .---. ','/ .-. \\','|_| |_|']},
 eve:{name:'00:00',how:"Get home on New Year's Eve.",art:['  /\\   ',' /**\\  ','/_||_\\ ']},
 clean:{name:'No scratch',how:'Beat a boss without getting hurt while it is there.',art:['  ___  ',' (o o) ','  \\_/  ']},
 upright:{name:'This way up',how:'Walk 2 km or more and never drop the box.',art:['  ^ ^  ','  | |  ',' _|_|_ ']},
 three:{name:'Three of three',how:'Walk 2 km or more without a friend ever falling.',art:[' o o o ','/|X|X|\\','/ | | \\']},
 ten:{name:'Ten in a row',how:'Ten clean blocks in a row, without getting hurt.',art:['  ___  ','[=10=] ','  \\_/  ']},
 night:{name:'Night shift',how:'Beat 250 in one power cut.',art:['  _  * ',' (_\\   ',' *(__) ']},
 fragile:{name:'Fragile',how:'Get there with less than a tenth of your health.',art:[' \\___/ ','  \\ /  ',' __|__ ']},
};
const stuck=()=>store('stickers')||{};
/* a new one: it goes on the box right away. S.newest: those of this walk, for the last page */
function award(k){
 const a=stuck();if(a[k])return;a[k]=Date.now();store('stickers',a);(S.newest=S.newest||[]).push(k);
 play('tag');play('paste');puff(S.p.x,S.p.y-24,['*','+','o'],rgb(Models.STICKER[k]),26,120,.9);
 Render.repaint(Models.restick());for(const m in drawn)if(/^(man|pcbox)/.test(m))delete drawn[m];$('load').firstElementChild.dataset.ok='';
}
/* a boss without a scratch: S.clear says since when nothing has hurt you */
function arrived(){
 const s=S.stage,p=S.p;award(s==='home'&&S.eve?'eve':s);if(S.eve)award('home');
 if(UB.ROUTES[s].km>=2){if(!S.dents)award('upright');if(!S.falls)award('three')}
 if(p.hp<B.maxhp*.1)award('fragile');
}
/* onto another walk: everything that was worked out for the old one is thrown away */
function route(k){if(UB.route===k)return;UB.go(k);porches=null;rest.length=0;chart.ways=chart.bg=null}
const newRun=(eve=0,duo=0,{who,arm}=picked(),day=+(!eve&&byDay()),stage=eve?'home':going())=>(route(stage),{heat:heatOf(stage),stage,eve,duo,day,pick:picks(stage),who,phone:100,cut:rnd(COLD.to,COLD.from),dead:0,doors:doors(STAGE[stage].doors),warm:null,fizz:0,dents:0,beat:{},t:eve?-EVE.lead:0,phase:'play',id:1,p:{x:(eve?UB.square:UB.start).x,y:(eve?UB.square:UB.start).y,vx:0,vy:0,hp:PLAYER.hp+(WHO[who].hp||0)+(rig.psu||0)*RIG.psu.by,fx:1,fy:0,face:1,walk:0,inv:0,guard:0,wait:-9,full:1,pop:0,shove:0,met:0,aim:0,tired:0},lv:1,xp:0,pend:0,rr:3+(WHO[who].rr||0)+(rig.ram||0),kills:0,rig:{...rig},
 stop:0,via:0,km:wayKm(eve,stage),near:99,far:wayKm(eve,stage),job:null,green:0,nag:0,gate:0,lamp:0,early:0,due:stage==='home'?SHIFT:1e6,line:0,by:'',wave:0,last:0,outs:0,dark:0,night:0,unlit:0,falls:0,blow:0,
 w:{[arm]:{lv:1+(rig.macro||0)*RIG.macro.by,t:.4}},cash:0,put:0,shut:{},at:null,tea:0,wheels:UB.wheels.map(w=>({x:w.x,y:w.y,on:0})),blessed:0,men:[],strip:[],numb:0,box:null,boxT:0,pals:crew(who),saved:0,sup:{},silk:rig.charm||0,bag:[],shone:0,fuse:0,bangs:[],kept:{},
 g:{},more:{},cabs:[],smog:[],ices:[],news:0,sausage:0,dealt:{},en:[],pr:[],sw:[],lash:[],beams:[],rings:[],fires:[],melt:[],steam:[],prisms:[],mixT:0,zapT:0,bolts:[],shots:[],gems:[],items:[],ev:0,spawnT:0,lobT:0,clash:[],hint:0,pts:{walk:0,foes:0,blocks:0,bosses:0,home:0},combo:0,comboT:0,comboTop:0,comboPay:0,comboPayT:0,comboEnd:null,urnT:3,chest:0,endT:0,move:1,turn:0,nope:0,glare:null,burst:null,kicks:[],kickT:1,bombs:[],tenT:0,rode:{},shutT:0,bus:null,holes:[],fake:null,cars:[],carT:1,convoy:null,thanks:{},gift:null,lidT:LID.first,mimT:MIMIC.first,mimN:0,vanT:MICRO.first});

function recalc(){const g=k=>S.g[k]||0,x=k=>(S.more?.[k]||0)*EXTRA[k].by,c=WHO[S.who],r=k=>(S.rig[k]||0)*RIG[k].by;
 B={block:(c.block||1)*(1-.08*g('strap'))*(1-r('tower')),last:1+.12*g('bank'),dodge:.06*g('scarf')+thanked('smoke'),might:(1+.12*g('stone'))*(1+thanked('cross'))*(c.might||1)*(1+r('cpu'))*(1+x('hit')),extra:g('pockets'),more:r('hub'),thru:r('fibre'),area:(1+.1*g('gloves'))*(1+thanked('song')),regen:.4*g('lunch')+(S.blessed?1:0)+r('paste'),cool:(1-.07*g('coffee'))*(1-r('cool'))*(1-Math.min(.2,thanked('wires'))),reach:PLAYER.reach*(1+.3*g('keys'))*(c.reach||1)*(1+r('wifi'))*(1+thanked('dog')),armor:g('coat'),maxhp:PLAYER.hp+(c.hp||0)+15*g('coat')+r('psu')+x('warm')+thanked('ovoo'),speed:PLAYER.speed*(1+.08*g('boots'))*(c.speed||1)*(1+r('ssd'))*(1+x('stride'))*(1+thanked('light'))}}

function puff(x,y,chars,col,n,v=60,life=.5){
 if(calm)n=Math.ceil(n*.4);
 for(let i=0;i<n&&fx.length<420;i++){const a=rnd(6.28),s=rnd(v);fx.push({ch:pick(chars),col,x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-14,l:rnd(life,life*.5),m:life,r:rnd(6.28),z:rnd(12,8)})}
}
/* WORDS IN THE STREET. They are in the way, so there are few: not what you can see, nor what the line under the clock or an arrow already says.
   say: one thin line under the clock, for what you would be stuck without. tip: the same, but only the first time in your life that you meet it, and never for somebody who has already walked for three minutes (old) */
/* the white flash of somebody who is hit */
const struck=e=>e.fl>0?calm?.3:1:0;
const say=(s,t=2.4)=>{$('shout').textContent=T(s).replace(/\n/g,' ');shoutT=t};
const tip=(k,s,t)=>{const a=store('tips')||{old:+((store('best')||{}).t>180)};if(a.old||a[k])return;a[k]=1;store('tips',a);say(s,t)};

/* Everything near a point, using a coarse grid so hundreds of enemies stay cheap. */
const GS=36,cell=(x,y)=>(Math.floor(x/GS)+32768)*65536+Math.floor(y/GS)+32768;
function regrid(){grid.clear();big=false;for(const e of S.en){if(e.dead)continue;if(e.r>16)big=true;const k=cell(e.x,e.y),a=grid.get(k);a?a.push(e):grid.set(k,[e])}}
function near(x,y,r,fn){
 const q=r+(big?64:16);
 for(let gx=Math.floor((x-q)/GS);gx<=Math.floor((x+q)/GS);gx++)for(let gy=Math.floor((y-q)/GS);gy<=Math.floor((y+q)/GS);gy++){
  const a=grid.get((gx+32768)*65536+gy+32768);if(!a)continue;
  for(const e of a)if(!e.dead&&(e.x-x)**2+(e.y-y)**2<(r+e.r)**2)fn(e);
 }
}
function closest(x,y,max){let b=null,d=max*max;for(const e of S.en){if(e.dead||e.k==='urn')continue;const q=(e.x-x)**2+(e.y-y)**2;if(q<d){d=q;b=e}}return b}

function edge(pad=34){                        // a random point just outside the view
 const a=vw/2+pad,b=vh/2+pad,h=Math.random()<vw/(vw+vh);
 return h?[S.p.x+rnd(a,-a),S.p.y+(Math.random()<.5?-b:b)]:[S.p.x+(Math.random()<.5?-a:a),S.p.y+rnd(b,-b)];
}
function spawn(k,x,y,o={}){
 const d=E[k],hp=(o.hp0||d.hp)*(d.still?1:(d.boss?1:HARDER.hp(tough()))*(1+HEAT.hp*S.heat))*(o.elite?14:1);
 const e={id:S.id++,k,x,y,hp,max:hp,r:d.r*(o.elite?1.7:1),kx:0,ky:0,ix:0,iy:0,fl:0,a:rnd(9),hc:-999,z:o.elite?1.6:1,ai:0,...o};if(d.boss)e.born=S.t;
 if((k==='rat'||k==='ghoul')&&Math.random()<.08)play('bark',x);
 S.en.push(e);if(!d.still)S.beat[k]??=0;return e;
}
/* on New Year's Eve a good part of everybody else is a drunk guy too, about as tough as whoever would have come instead */
const guest=(k,at,o={})=>S.eve&&k!=='zombie'&&Math.random()<EVE.men?spawn('zombie',...at,{hp0:Math.max(E.zombie.hp,E[k].hp*.7),xp:E[k].xp,...o}):spawn(k,...at,o);
/* Which wave it is. n: its number, of: how many there are, u: how far it has got, 0 to 1, end: it is the last one, row: who comes.
   On the way home they follow the clock. On the other walks the last one waits for you, and until you get there the one before it goes on; if you are early, it is one step harder than the one you were in. */
function waveOf(s=S){
 const c=STAGE[s.stage||'home'],N=c.rows.length,own=c!==STAGE.home,more=s.eve?WAVE.early:0;
 if(s.t<0){const h=EVE.lead/WAVE.early,i=Math.min(WAVE.early-1,Math.floor((s.t+EVE.lead)/h));return{n:i+1,of:N+more,u:(s.t+EVE.lead)/h-i,end:0,row:EVE.early[i]}}
 const by=Math.floor(s.t/WAVE.secs)+1,n=own?s.early?N:Math.min(N-1,by):Math.min(N,by),row=c.rows[(own&&s.early?Math.min(N,Math.floor(s.early/WAVE.secs)+2):n)-1],end=s.early||(n===N)?1:0;
 return{n:(end?N:n)+more,of:N+more,u:s.early?Math.min(1,(s.t-s.early)/Math.max(1,s.due-s.early)):own&&by>N-1?1:s.t/WAVE.secs-by+1,end,row};
}
/* a new wave: its number goes up over the street, with whoever is coming */
let flagT=0;
/* the banner hangs right under the clock, however many lines the clock has */
if(window.ResizeObserver)new ResizeObserver(()=>{const c=$('clock'),up=$('wave').parentElement,b=c.getBoundingClientRect().bottom-up.getBoundingClientRect().top;if(b>0)up.style.setProperty('--under',Math.round(b/ui+8)+'px')}).observe($('clock'));
function banner(w){
 const el=$('wave'),a=[...new Set(w.row[0])],k=w.end&&S.stage!=='home'?[course().last[0],...a].slice(0,3):a;flagT=2.2;
 el.className=w.end?'end':'';el.innerHTML=`<b>${w.end?T('Last wave'):T('Wave {}',w.n)}${w.end?'':` <i>/ ${w.of}</i>`}</b><div>${k.map(()=>'<canvas></canvas>').join('')}</div>`;
 el.querySelectorAll('canvas').forEach((c,i)=>Ascii.paint(c,drawn[k[i]+'w']??=Ascii.cells(k[i],16,11),16,11,5,8));el.hidden=false;requestAnimationFrame(()=>el.classList.add('on'));
 if(S.t-began()>1){strike(.5);play('thunder');play('page')}
}
function spawner(dt){
 const w=waveOf(),types=w.row[0],lot=1+HEAT.more*S.heat,min=w.row[1]*lot,every=w.row[2]/lot,at=S.t<0?9:S.t%WAVE.secs,pause=!w.end&&S.t>0&&at>WAVE.secs-WAVE.rest;
 if(w.n!==S.wave){S.wave=w.n;S.move=1;banner(w)}
 if(!S.told2&&S.t>34&&!store('helped')&&helper()){S.told2=1;tip('helped',thumbs()?'Your friends can help: tap the button below.':T('Press {}. {} has an idea.',helpKey(),T(helper().name)),3.6)}
 if(pause&&S.calm!==w.n+(S.t>w.n*WAVE.secs?.5:0)){S.calm=w.n+(S.t>w.n*WAVE.secs?.5:0);for(const g of S.gems)g.on=true;play('magnet')}     // the street is quiet for a moment, and everything on the ground comes to you
 S.spawnT-=dt*(at<WAVE.rush&&S.t>WAVE.rush?WAVE.fast:1);
 if(S.spawnT<=0&&!pause){
  S.spawnT=every;
  const n=S.en.length<min?Math.min(10,Math.ceil((min-S.en.length)/7)):1;
  if(S.en.length<min*1.35)for(let i=0;i<n;i++)guest(pick(types),edge());
 }
 S.lobT-=dt;                                   // drunk guys with bottles, ice choppers with lumps of ice
 if(S.t>70&&S.lobT<=0){S.lobT=rnd(9,6)*(S.eve?.75:1);if(S.en.filter(e=>e.lob).length<(3+S.t/200)*(S.eve?1.4:1))spawn(Math.random()<(S.eve?.85:S.t<200?.65:.35)?'zombie':'skeleton',...edge(),{lob:1})}
 S.urnT-=dt;
 if(S.urnT<=0){S.urnT=8;if(S.en.filter(e=>e.k==='urn').length<5)spawn('urn',...edge())}
 const plan=planOf(S.stage);while(S.ev<plan.length&&plan[S.ev][0]<=S.t){
  if(plan[S.ev][1]==='boss'&&S.job&&S.t<plan[S.ev][0]+45)break;      // a boss waits until you have finished what you are doing, for a while
  const [,what,arg]=plan[S.ev++];
  if(what==='elite')spawn(types[types.length-1]==='bat'?types[0]:pick(types),...edge(50),{elite:1,trick:nextTrick()});
  if(what==='boss'){entrance(spawn(arg,...edge(60)))}
  if(what==='arch')S.gate||=1;
  if(what==='swarm'){
   const a=rnd(6.28),D=Math.hypot(vw,vh)/2+60,x=S.p.x+Math.cos(a)*D,y=S.p.y+Math.sin(a)*D;
   play('bats');
   for(let i=0;i<arg;i++)spawn('bat',x+rnd(110,-110),y+rnd(110,-110),{vx:-Math.cos(a)*rnd(190,150),vy:-Math.sin(a)*rnd(190,150),life:9});
  }
  if(what==='ring'){const n=S.t<200?20:30;play('groan');for(let i=0;i<n;i++){const a=i/n*6.283;spawn(arg,S.p.x+Math.cos(a)*300,S.p.y+Math.sin(a)*300)}}
 }
}

/* ---- The power cut. S.dark: seconds left of it. Only at night: by day nobody would notice. juice: how much light the town gives, 1 as always, 0 none. ---- */
let juice=1,beamA=0;
function power(dt){
 if(S.dark>0){if((S.dark-=dt)<=0){S.dark=0;play('lit')}return}
 const c=course().cuts;if(S.day||S.t<c[S.outs]||S.outs>=c.length||S.t<0||(S.eve&&S.outs))return;
 S.outs++;S.dark=CUT.secs;S.unlit=0;play('zap');play('out');cam.sh=4;
}
/* the light goes with a flicker and comes back the same way */
function dim(dt){
 const on=!S||!(S.dark>0),u=S?CUT.secs-S.dark:9;juice+=((on?1:0)-juice)*(1-Math.exp(-(on?3:7)*dt));
 return juice=juice>.996?1:juice<.004?0:!calm&&!on&&u<.9&&Math.sin(u*46)>.2?Math.max(juice,.75):juice}
/* the torch of your phone, the way you walk or aim. Even a dead one has that much left */
function torch(p,dt){
 const k=1-juice;if(k<.02||S.warm||S.phase!=='play')return;const a=hand()?bearing().a:Math.atan2(p.fy,p.fx);beamA+=Math.atan2(Math.sin(a-beamA),Math.cos(a-beamA))*(1-Math.exp(-10*dt));
 const c=Math.cos(beamA),s=Math.sin(beamA),n=9;for(let i=1;i<=n;i++){const u=i/n,d=20+u*CUT.beam;Render.light(p.x+c*d,p.y+s*d*.92,30+u*96,C.white,k*(.85-.45*u))}Render.halo(p.x+c*17,p.y-20+s*9,20,C.ice,.7*k)}

function hurt(e,dmg,k,push=0,ox=S.p.x,oy=S.p.y){
 if(e.dead)return;
 if(S.bus){if(e.st==='sit'||e.st==='fly')return;const big=E[e.k].boss;tap(e,big?1:2,Math.atan2(e.y-oy,e.x-ox),push/2);if(big&&k==='pals'&&!e.dead&&!(e.stun>0)&&e.took)opened(e);return}      // in there everybody has a few hits, not health like outside
 if(e.stun>0)dmg*=2;const safe=e.cover>S.t;if(safe)dmg*=TRICK.guard.part;
 dmg*=1+.1*known(e.k);if(S.sup.card>0&&W[k])dmg*=1.4;if(S.fizz>0)dmg*=1.4;
 dmg*=rnd(1.14,.86);
 S.dealt[k]=(S.dealt[k]||0)+Math.min(dmg,Math.max(0,e.hp));
 e.hp-=dmg;e.fl=.09;
 if(e.k!=='urn'){const n=nums.find(n=>n.id===e.id&&n.l>.12&&S.t-n.at<.8&&n.safe===safe);if(n){n.v+=dmg;n.s=String(Math.round(n.v));n.l=Math.max(n.l,.42);n.big||=dmg>=60}else if(nums.length<32)nums.push({s:String(Math.max(1,Math.round(dmg))),v:dmg,id:e.id,at:S.t,x:e.x+rnd(8,-8),y:e.y-e.r-6,l:.6,big:dmg>=60,safe})}
 const m=E[e.k].m*(e.elite?5:1);
 if(push&&!E[e.k].still){const dx=e.x-ox,dy=e.y-oy,q=Math.hypot(dx,dy)||1;e.kx+=dx/q*push/m;e.ky+=dy/q*push/m}
 if(e.hp<=0){slay(e);if(!E[e.k].still){if(E[e.k].boss)plus(COMBO.boss,e.x,e.y-24);else if(e.elite)plus(COMBO.red,e.x,e.y-6);else if(k!=='kick'&&k!=='shove')aided()}}else play('hit',e.x);
}
/* Whoever you beat does not just vanish: they tip over, land in the snow and crumble into their own letters.
   This is only a picture. For the rules they are gone already, and none of it uses up any luck. */
const TIP={secs:.66,elite:.85,boss:1.7,max:80,rise:{ghost:1,widow:1},sink:{urn:1},roll:{rat:1,ghoul:1,hand:1,knight:1,hound:1,spider:1}};       // smoke goes up, a snow pile falls in, and whoever has four legs or four wheels ends up on their back
let fallen=[],chips=[];
function topple(e,from=fx.length){
 if(e.off)return;
 const p=S.p,d=E[e.k];if(Math.abs(e.x-p.x)>vw/2+70||Math.abs(e.y-p.y)>vh/2+130)return;
 const l=d.boss?TIP.boss:e.elite?TIP.elite:TIP.secs,side=(Math.abs(e.kx||0)>20?e.kx:e.x-p.x)<0?-1:1,y=e.vx!==undefined?Math.atan2(e.vy,e.vx):Math.atan2(p.y-e.y,p.x-e.x),fast=d.spd/46;if(fallen.length>=TIP.max)fallen.shift();
 fallen.push({n:S.eve&&e.k==='zombie'?'party':e.k,k:e.k,x:e.x,y:e.y,vx:Math.max(-150,Math.min(150,(e.kx||0)*.6)),vy:Math.max(-110,Math.min(110,(e.ky||0)*.5)),yaw:d.still?0:y,f:e.a*(e.k==='bat'?2.6:Math.min(2.1,.75*fast+.35)),z:1.18*e.z,s:e.id*.137%1,side,r:e.r,elite:e.elite,t:0,l:e.sunk?.5:l,...(e.sunk?{well:1}:0)});
 if(e.sunk)return;if(!TIP.rise[e.k]&&!TIP.sink[e.k])for(let i=from;i<fx.length;i++)if(i%3){const f=fx[i];f.mute=1;if(chips.length<300)chips.push({...f,mute:0,wait:l*.52,x:f.x+side*hash(i,e.id,3)*e.r*2.6,y:f.y+8})}      // two in three of the letters fly up only when it hits the ground (as copies: how many letters there are decides about luck)
}
function slay(e){
 const d=E[e.k],n=fx.length;e.dead=true;if(!e.sunk&&!e.off)play(e.k==='urn'?'urn':d.boss?'boss':'die',e.x);
 puff(e.x,e.y-14,['0','Q','8','&','%','*',':','#'],TONE[e.k],d.boss?70:e.elite?26:8,d.boss?190:80,.7);topple(e,n);
 if(e.k==='urn'){let q=rnd(Object.values(PILE).reduce((n,o)=>n+o.odds,0));S.items.push({k:Object.keys(PILE).find(k=>(q-=PILE[k].odds)<0)||'soup',x:e.x,y:e.y});return}
 S.kills++;if(S.dark>0&&++S.unlit===NIGHTS)award('night');if(d.boss&&!(S.hurtAt>e.born)&&!(S.bus&&S.bus.hurt))award('clean');S.beat[e.k]=(S.beat[e.k]||0)+1;if(d.boss)points('bosses',POINTS[e.k],e.x,e.y-60);else if(e.elite)points('foes',POINTS.elite*(e.twin?.5:1),e.x,e.y-30);else S.pts.foes+=d.xp*POINTS.foe;
 if(e.trick==='split')halves(e);if(e.trick==='thief')handBack(e,TRICK.thief.bonus);if(e.k==='lid')droplids(e);if(e.k==='mimic')emptied(e);if(e.k==='micro')fares(e);
 if(d.boss||e.elite&&e.trick!=='split'&&!(e.twin&&S.en.some(o=>o!==e&&!o.dead&&o.twin===e.twin))){S.items.push({k:'chest',x:e.x,y:e.y,n:d.boss?3:1});if(d.boss)cam.sh=10;}
 leave1(e,d);
 const v=(e.xp||d.xp)*(e.elite?5:1);
 if(S.gems.length<260)S.gems.push({x:e.x,y:e.y,v});else pick(S.gems).v+=v;
}
const score=()=>Math.floor(S.pts.walk)+S.pts.foes+S.pts.blocks+S.pts.bosses+S.pts.home+(S.pts.jobs||0),num=n=>Math.round(n).toLocaleString('en-US');
function points(k,n,x,y){S.pts[k]=(S.pts[k]||0)+n;for(const m of nums)if(m.pts&&Math.abs(m.x-x)<90&&Math.abs(m.y-y)<120)m.y-=24;nums.push({s:'+'+num(n),x,y,l:1.3,pts:1})}
/* the scarf took it */
function woolly(p){p.inv=.4;puff(p.x,p.y-24,['~','s','~'],C.blood,8,70,.6);nums.push({s:'...',x:p.x,y:p.y-40,l:.7});play('swing');return true}
/* a layer of bubble wrap took it, and everybody close hears about it */
function popped(p){
 const w=S.w.wrap;if(!w||!w.n)return false;const s=stats('wrap'),r=84*s.area;w.n--;p.inv=.7;play('click');play('block');cam.sh=Math.max(cam.sh,4);
 S.clash.push({x:p.x,y:p.y,t:0,clean:s.lv===6});puff(p.x,p.y-14,['o','O','.','o'],C.ice,26,180,.6);near(p.x,p.y,r,e=>hurt(e,s.dmg,'wrap',360));
 if(S.w.rod){const d=stats('rod').dmg*.8,L=[];near(p.x,p.y,175,e=>{if(!E[e.k].still)L.push(e)});for(const e of L.sort((a,b)=>off(a,p.x,p.y)-off(b,p.x,p.y)).slice(0,7)){spark1(p,e);hurt(e,d,'react');daze(e,.9)}if(L.length){play('zap');mixed('static')}}return true}
/* the newspaper took it */
function padded(p){if(!(S.news>0))return false;S.news--;p.inv=.6;play('page');play('block');cam.sh=Math.max(cam.sh,3);puff(p.x,p.y-18,['=','-','#','='],C.bone,16,110,.7);nums.push({s:S.news?String(S.news):'0',x:p.x,y:p.y-40,l:.8});return true}
/* THE COMBO. What you do yourself starts it: a shove that hits somebody (hit, and one more for every crowd of them), a clean block, everybody
   a kicked thing runs into, a hit on the trolleybus, a friend's big move (pal), a red one or a boss beaten, a stop done, a super item found, and
   something that only just missed you (close: closer than graze to your edge). Once it runs, what you carry helps: every kills beaten are one
   more, and each of them gives back hold seconds, up to half of the bar. When you have done nothing for secs it loses the share lose, and so it does when
   you get hurt. It waits while there is nobody within near of you. from: when it is shown, worth: from here on points for clean blocks count
   double, three times and so on, pays: money on the way, as a share of what a khuushuur costs, and again every hundred. Each only once until
   the combo is over, however often you fall back */
const COMBO={secs:8,from:3,hit:1,crowd:4,clean:3,pal:5,red:5,boss:15,stop:10,find:3,close:2,graze:34,kills:25,hold:.08,near:340,lose:.5,worth:[5,15,40,80],pays:{10:.15,25:.4,50:.8,100:1.5}};
const worth=()=>1+COMBO.worth.filter(n=>S.combo>=n).length;
function chain(n){
 const was=S.combo;S.combo+=n;S.comboT=COMBO.secs;S.comboTop=Math.max(S.comboTop,S.combo);
 for(let k=Math.max(was,S.comboMax||0)+1;k<=S.combo;k++){const pay=COMBO.pays[k]||(k%100?0:COMBO.pays[100]);if(!pay)continue;
  const v=Math.max(50,Math.round(price(SHOP[0])*pay/50)*50);S.cash+=v;S.comboPay=v;S.comboPayT=1.6;play('coins');if(k>=25){slowly(.26,.4);buzz('ding')}}
 S.comboMax=Math.max(S.comboMax||0,S.combo);
 if(S.combo>=6&&shoutT<=0&&!store('combo')){store('combo',1);say('Combo! Block, kick and hit to keep it going.\nIf you get hurt, you lose half of it.',3.6)}
}
/* the same, and you see how many at x,y */
function plus(n,x,y){chain(n);nums.push({s:'+'+n,x,y,l:1,co:1})}
/* a shove into a crowd: n others felt it too */
const crowd=n=>{const k=Math.min(3,Math.floor(n/COMBO.crowd));if(k)chain(k)};
/* what you carry beat somebody */
function aided(){if(!S.combo)return;S.comboT=Math.max(S.comboT,Math.min(COMBO.secs/2,S.comboT+COMBO.hold));if((S.comboK=(S.comboK||0)+1)>=COMBO.kills){S.comboK=0;const t=S.comboT;chain(1);S.comboT=Math.max(t,COMBO.secs/2)}}
/* a charge, something thrown or a car only just missed you */
function brushed(){const p=S.p;if(p.inv>0||S.closeT>S.t||S.warm||riding()||S.phase!=='play')return;S.closeT=S.t+.5;plus(COMBO.close,p.x,p.y-44);play('swing');puff(p.x,p.y-16,["'",'-','.'],C.ice,7,110,.4)}
/* how hot the fight is, for the music (js/sound.js): 0 walking, 1 to 3 a combo that grows, 4 a boss. null: nobody is walking, or they are singing */
function heat(){
 if(!S||S.phase!=='play'||mode==='home'||mode==='over'||karaoke())return null;if(S.en.some(e=>!e.dead&&E[e.k].boss))return 4;
 const n=COMBO.worth.slice(0,3).filter(n=>S.combo>=n).length;return S.bus&&stood().length?Math.max(2,n):n}
/* how: 1 it was knocked out of you, 0 you let it run out. Either way a part of it stays, and then you have half of the time */
function unchain(how){
 const n=S.combo,left=Math.floor(n*(1-COMBO.lose));
 if(left>=COMBO.from){S.combo=left;S.comboT=Math.max(S.comboT,COMBO.secs/2);if(how)S.comboCut=.5}
 else{if(n>=COMBO.from)S.comboEnd={n,t:how?.9:.5,how};S.combo=S.comboT=S.comboMax=S.comboK=0}
 if(how&&n>=COMBO.worth[0])Sound.drop?.(heat()||0)}
/* it waits while there is nobody to hit: in a doorway, between two lots of passengers, and in an empty street */
function chaining(dt){
 if(S.comboPayT>0)S.comboPayT-=dt;if(S.comboEnd&&(S.comboEnd.t-=dt)<=0)S.comboEnd=null;
 if(S.comboCut>0)S.comboCut-=dt;
 if(S.combo&&!S.warm&&(S.bus?stood().length:closest(S.p.x,S.p.y,COMBO.near))&&(S.comboT-=dt)<=0)unchain(0)}
function wound(d,by){
 const p=S.p;if(p.inv>0||S.phase!=='play'||(B.dodge&&Math.random()<B.dodge&&woolly(p))||(by!=='lid'&&by!=='ride'&&covered(by))||padded(p)||popped(p))return;
 S.row=0;unchain(1);S.hurtAt=S.t;d=Math.max(1,d-B.armor);p.hp-=d;p.inv=.55;S.by=by;buzz(p.hp<=0&&!S.silk?'fall':'hit');cam.sh=Math.max(cam.sh,5);play(S.who==='dog'?'yelp':'hurt');
 puff(p.x,p.y-16,['*','.',"'"],C.blood,9,90);
 if(p.hp<=0&&S.silk)rise();
 else if(p.hp<=0){p.hp=0;S.phase='dead';S.endT=0;play('over');puff(p.x,p.y-12,['*','+','.','x'],C.blood,40,150,1)}
 else if(!S.box&&!S.blessed&&!S.bus&&d>=DROP.dmg&&S.t>DROP.from&&S.t<(S.stage==='home'?SHIFT:S.due)-35&&S.t>S.boxT&&Math.random()<DROP.odds){const a=rnd(6.28);S.dents++;S.box={x:p.x,y:p.y,vx:Math.cos(a)*410,vy:Math.sin(a)*410,t:0,by:0,left:0};play('urn');cam.sh=8}
}

/* ---- Super items. S.sup holds the seconds left of each one that is running; they can overlap. ---- */
const riding=()=>!!S&&S.sup.taxi>0;
/* put one down near x,y. You see all five before any comes twice, and never a second khadag while you wear one. */
function shine(x,y){
 const left=()=>S.bag.filter(k=>k!=='silk'||!S.silk);if(!left().length)S.bag=Object.keys(SUPER);
 const k=pick(left()),i={k:'s_'+k,sup:k,x,y};S.bag.splice(S.bag.indexOf(k),1);for(let n=0;n<4;n++)blockers(i);S.items.push(i);
}
function grab(k){
 const d=SUPER[k],p=S.p;plus(COMBO.find,p.x,p.y-34);play('level');play(d.cue);strike(.7);cam.sh=7;puff(p.x,p.y-16,['*','+','.','#'],C.gold,30,170,.9);
 if(k==='silk')S.silk=1;else S.sup[k]=d.secs*B.last;
}
/* a share of whatever health they have in total, so it still counts at the end of the way. Big red ones and bosses take far less. */
const bash=(e,share,push,x,y,k='super')=>hurt(e,E[e.k].boss?e.max*share*.016:e.elite?e.max*share*.14:e.max*share+12,k,push,x,y);
function supers(dt){
 const p=S.p,s=S.sup;
 while(S.shone<SHINE.length&&S.t>=SHINE[S.shone]){S.shone++;shine(...edge(60));play('chest')}
 for(const k in s)if((s[k]-=dt)<=0){delete s[k];if(k==='taxi')p.inv=Math.max(p.inv,1.2)}
 if(s.taxi>0){                                  // nothing touches you, and whoever is lying in the snow gets in too
  p.inv=Math.max(p.inv,.14);for(const f of S.pals){f.inv=Math.max(f.inv,.5);if(f.down&&Math.hypot(f.x-p.x,f.y-p.y)<60)f.help=9}
  near(p.x,p.y,34,e=>{if(e.ran>S.t)return;e.ran=S.t+.35;cam.sh=Math.max(cam.sh,3);bash(e,.7,620)});
  if(Math.random()<.4)puff(p.x-p.fx*34,p.y-6,['o','.','~'],C.stone,1,30,.7);
 }
 if(s.mum>0||S.hush){S.shots=[];for(const e of S.en){if(E[e.k].still)continue;e.stun=Math.max(e.stun||0,dt*2);if(e.life!==undefined){e.x-=e.vx*dt;e.y-=e.vy*dt;e.life+=dt}}}
 if(s.salute>0&&(S.fuse-=dt)<=0){
  S.fuse=SUPER.salute.secs/100;const a=S.en.filter(e=>!e.dead&&e.k!=='urn'&&Math.abs(e.x-p.x)<vw/2&&Math.abs(e.y-p.y)<vh/2),t=a.length?pick(a):{x:p.x+rnd(vw*.4,-vw*.4),y:p.y+rnd(vh*.4,-vh*.4)};
  S.bangs.push({x:t.x,y:t.y,t:0,r:46,c:Math.floor(rnd(4))});near(t.x,t.y,46,e=>bash(e,.32,130,t.x,t.y));ignite(t.x,t.y,46);if(S.bangs.length%2)rocket(t.x,t.y-44,rnd(66,46),.06,1);play('thunder',t.x);cam.sh=Math.max(cam.sh,2);
 }
 for(const b of S.bangs)b.t+=dt;S.bangs=S.bangs.filter(b=>b.t<.5);
}
/* you fell, and the khadag did not let you */
function rise(){
 const p=S.p;S.silk=0;p.hp=Math.round(B.maxhp*.6);p.inv=3;strike(1);cam.sh=10;play('gandan');say('The khadag got you back on your feet.',3);
 S.bangs.push({x:p.x,y:p.y,t:0,r:190,c:4});near(p.x,p.y,190,e=>bash(e,.3,900));puff(p.x,p.y-14,['~','*','~','.'],BLUE,46,190,1.1);
}

/* ---- The leaderboard. Initials are asked for once, after your first walk. The ten best walks stay in this browser;
   js/online.js can also share them with your friends. ---- */
let me=store('name')||'';
const DIGITS=[...'0123456789'],LETTERS={en:[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'],mn:[...'АБВГДЕЁЖЗИЙКЛМНОӨПРСТУҮФХЦЧШЩЪЫЬЭЮЯ']},board=()=>store('board')||[];
function enter(won){
 const e={n:me,s:score(),k:Math.round(Math.min(KM,gone())*10)/10,w:won&&S.stage==='home'?1:0,e:S.eve?1:0,d:S.duo?1:0,t:Date.now(),...(S.stage==='home'?{}:{g:S.stage,a:won?1:0})};if(!e.s)return 0;
 const l=[...board(),e].sort((a,b)=>b.s-a.s).slice(0,10);store('board',l);if(Online.on)mail(e);
 return l.indexOf(e)+1}
/* what could not be sent waits here and goes with the next one */
let posting=null;
const mail=e=>{store('unsent',[...(store('unsent')||[]),e].slice(-30));return post()};
async function deliver(){
 while(Online.on){const l=store('unsent')||[];if(!l.length)return;
  try{await Online.send(l[0])}catch(e){if(e.status!==400)return}      // 400: the database will never take this one, so the rest do not wait for it
  store('unsent',(store('unsent')||[]).slice(1))}}
const post=()=>posting||(posting=deliver().finally(()=>{posting=null}));
/* ---- Keepsakes. The shelf stays in the browser, so what you find is yours even if the walk ends badly. ---- */
const shelf=store('shelf')||{},known=k=>{const n=shelf[k];return n?KNOWN.filter(m=>n>=m).length:0},full=()=>Object.keys(KEEP).every(k=>shelf[k]);
function leave1(e,d){
 const k=e.k,o=KEEP[k];if(d.boss)shine(e.x-46,e.y+14);if(!o||S.items.some(i=>i.keep===k))return;
 if(d.boss||Math.random()<(e.elite?LEAVE.big:(shelf[k]?LEAVE.again:LEAVE.first)/o.many))S.items.push({k:'k_'+k,keep:k,x:e.x+(d.boss?46:0),y:e.y+(d.boss?14:0)});
}
function keepIt(k){
 const was=full(),who=Object.keys(WHO).find(w=>WHO[w].need===k),n=shelf[k]=(shelf[k]||0)+1,o=S.kept[k]=S.kept[k]||{n:0,fresh:n===1};o.n++;store('shelf',shelf);play({skeleton:'vest',hand:'tag'}[k]||'chest');puff(S.p.x,S.p.y-16,['*','.','+'],C.soul3,14,90,.7);
 
}

/* ---- Monitor and Keyboard. Small enemies leave them alone; the big red ones, bosses and anything thrown can knock them down. ---- */
const wears=(n,who)=>who===(n==='pal1'?'hat':'coat')?n+'_hood':n;      // the one whose jacket you took wears the cream hood
const crew=who=>[['pal1','Monitor',38],['pal2','Keyboard',34]].map(([n,name,k])=>({n,name,k,look:wears(n,who),x:0,y:0,a:0,w:0,hearts:PAL.hearts,down:0,help:0,rest:0,mend:0,inv:0,dash:0,aim:0,wait:0,full:1,guard:0,shove:0,met:0,vx:0,vy:0}));
function knock(f,n){
 if(S.duo&&f===S.pals[0])unchain(1);f.inv=PAL.safe;f.mend=0;f.hearts-=n;play('hit',f.x);puff(f.x,f.y-16,['*','.',"'"],C.bone,7,80);if(f.hearts>0)return;
 f.hearts=f.help=f.dash=0;f.down=.01;S.falls++;for(let i=0;i<12&&UB.inside(f.x,f.y,8);i++){f.x+=(S.p.x-f.x)*.3;f.y+=(S.p.y-f.y)*.3}for(let i=0;i<4;i++)blockers(f);play('groan',f.x);
}
/* Monitor steps in front of you and takes the hit. A boss costs two hearts. */
function covered(by){
 const p=S.p,f=S.pals[0];if(f.down||f.rest>0||Math.hypot(f.x-p.x,f.y-p.y)>(S.duo?TWO.near:120))return false;
 let t=closest(p.x,p.y,110),b=t?Math.hypot(t.x-p.x,t.y-p.y)-t.r:110;for(const s of S.shots){const q=Math.hypot(s.x-p.x,s.y-p.y);if(q<b){b=q;t=s}}
 const a=t?Math.atan2(t.y-p.y,t.x-p.x):p.fx<0?Math.PI:0;f.rest=S.duo?TWO.rest:PAL.rest;f.aim=f.a=a;if(!S.duo){f.dash=.45;beside(f)}p.inv=Math.max(p.inv,.55);cam.sh=Math.max(cam.sh,3);
 S.clash.push({x:f.x+Math.cos(a)*10,y:f.y+Math.sin(a)*10,t:0,clean:false});play('block',f.x);near(f.x,f.y,40,e=>hurt(e,6+age()*.05,'pals',420));
 knock(f,E[by].boss?2:1);return true;
}
const beside=f=>{f.x=S.p.x+Math.cos(f.aim)*25;f.y=S.p.y+Math.sin(f.aim)*21};
const raise=f=>{f.down=f.help=f.dash=f.mend=0;f.hearts=PAL.hearts;f.inv=PAL.safe;f.rest=1.5};
function team(dt){
 const p=S.p,mate=S.duo?S.pals[0]:null;if(mate)second(mate,dt);follow(p,S.pals);
 for(const f of S.pals){
  f.rest-=dt;f.inv-=dt;if(f.lost){f.inv=f.rest=.5;continue}if(f.dash>0&&(f.dash-=dt)>0)beside(f);
  if(f.down){                                   // stand by them for a moment and they are up again
   f.down+=dt;f.help=off(p,f.x,f.y)<38||(mate&&mate!==f&&!mate.down&&off(mate,f.x,f.y)<38)?f.help+dt:Math.max(0,f.help-dt*2);
   if(f.help>=PAL.help){raise(f);play('soup');puff(f.x,f.y-14,['+','*',"'"],C.lamp,16,80,.7)}
   continue;
  }
  if(f.hearts<PAL.hearts&&(f.mend+=dt)>PAL.mend){f.mend=0;f.hearts++}
  if(f.inv<=0)for(const e of S.en)if(!e.dead&&(e.elite||E[e.k].boss)&&!(e.stun>0)&&Math.hypot(e.x-f.x,e.y-f.y)<e.r+8){knock(f,1);break}
 }
 const f=S.pals[1];if(f.down||f.rest>0)return;const e=closest(f.x,f.y,PAL.reach);if(!e)return;
 const a=Math.atan2(e.y-f.y,e.x-f.x);f.rest=PAL.every/(1+thanked('lost'));f.a=a;play('salt',f.x);S.pr.push({k:'pals',x:f.x,y:f.y,vx:Math.cos(a)*360,vy:Math.sin(a)*360,l:1,dmg:PAL.dmg(age())*(1+thanked('lost')),r:7,left:1,h:{}});
}

/* Player two. Monitor walks with the arrows and shoves with the big screen, and the ordinary ones come after Monitor as well. */
const fling=(s,who)=>{const e=S.en.find(e=>!e.dead&&(s.from?e.id===s.from:e.k===s.by)),a=e?Math.atan2(e.y-s.y,e.x-s.x):Math.atan2(-s.vy,-s.vx);s.l=0;S.pr.push({k:who,ch:s.ch,x:s.x,y:s.y,vx:Math.cos(a)*430,vy:Math.sin(a)*430,l:1.6,dmg:55+age()*.6,r:10,left:e&&E[e.k].boss?99:6,h:{}})};
function shove(){
 const f=S&&S.duo&&S.pals[0];if(f&&S.bus&&!cue){punch(f);return}if(!f||mode!=='play'||S.phase!=='play'||S.warm||riding()||f.down||f.wait>0)return;f.guard=PARRY.open;f.full=f.wait=TWO.wait;f.shove=.26;f.met=0;play('swing');buzz('shove',2);
 const t=closest(f.x,f.y,130);f.aim=t?Math.atan2(t.y-f.y,t.x-f.x):f.a}
function second(f,dt){
 const p=S.p;f.wait-=dt;f.guard-=dt;f.shove-=dt;if(f.down||f.lost){f.vx=f.vy=0;return}
 const[x,y]=steer2(),q=Math.hypot(x,y);
 if(q>.12){const v=B.speed*TWO.speed*(S.tea>0?1.25:1)*(f.wait>0&&!f.met&&f.guard<=0?PARRY.slow:1),ox=f.x,oy=f.y;f.x+=x/Math.max(1,q)*v*dt;f.y+=y/Math.max(1,q)*v*dt;slide(f,ox,oy,v*dt*Math.min(1,q));f.a=Math.atan2(y,x);f.w+=dt*v/PLAYER.speed*1.6}
 const a=vw/2-34,b=vh/2-56;f.x=Math.max(p.x-a,Math.min(p.x+a,f.x));f.y=Math.max(p.y-b,Math.min(p.y+b,f.y));for(let i=0;i<12&&UB.inside(f.x,f.y,5);i++){f.x+=(p.x-f.x)*.12;f.y+=(p.y-f.y)*.12}      // nobody walks out of the picture
 if(f.guard>0&&!f.met){                       // the shove: charging ones are stunned, thrown things go back
  let clean=false,hit=0;for(const s of S.shots)if(s.l>0&&off(s,f.x,f.y)<44){fling(s,'pals');clean=true;hit++}
  near(f.x,f.y,20,e=>{if(E[e.k].still)return;hit++;if(e.k==='micro'){slam(e,f);return}if(e.strike&&!(e.stun>0)){clean=true;e.stun=E[e.k].boss?2.4:1.6;e.strike=e.warn=e.ai=0;hurt(e,e.max*(E[e.k].boss?.04:.11),'pals',900,f.x,f.y)}});
  if(hit){chain(clean?COMBO.clean:COMBO.hit);f.met=clean?2:1;f.inv=Math.max(f.inv,.5);f.full=f.wait=clean?PARRY.clean:PARRY.crowd;let n=0;near(f.x,f.y,TWO.reach,e=>{if(!E[e.k].still)n++;hurt(e,12+age()*.08,'pals',PARRY.push*Math.sqrt(E[e.k].m),f.x,f.y)});crowd(n);
   S.clash.push({x:f.x+Math.cos(f.aim)*20,y:f.y+Math.sin(f.aim)*20,t:0,clean});play(clean?'parry':'block',f.x);cam.sh=Math.max(cam.sh,clean?6:3);if(clean){hold=.05;buzz('ding',2);points('blocks',POINTS.block*worth(),f.x,f.y-52)}}
 }
 if(f.inv<=0){let by=null;near(f.x,f.y,5,e=>{if(!E[e.k].still&&!(e.stun>0))by=e});if(by){knock(f,1);buzz('hit',2);if(!f.down)f.inv=TWO.safe}}
}

/* The parry. Space, or a second finger, shoves the box out in front of you. */
let hold=0,knows=!!store('blocked');             // hold: the picture stops for a blink on a clean block
const armed=()=>!S.box&&!riding();                         // no box in your hands, nothing to block with
/* how far the next block has recharged, 0 to 1 */
const charge=p=>p.wait>0?Math.min(1,Math.max(0,1-p.wait/p.full)):1;
function brace(){
 const p=S&&S.p;if(!p||mode!=='play'||S.phase!=='play')return;if(cue&&cue.on){if(cue.t>ENTER.skip)cue.t=Math.max(cue.t,ENTER.secs-ENTER.over);return}if(S.bus){punch(p);return}if(S.warm){S.warm.out=1;return}if(p.wait>0||!armed())return;
 p.tired=p.met===2||p.wait<-1.5?0:p.met?p.tired:Math.min(4,p.tired+1);p.guard=PARRY.open;p.full=p.wait=(PARRY.miss+PARRY.tired*p.tired)*B.block;p.shove=.26;p.met=0;play('swing');buzz('shove');
 let t=closest(p.x,p.y,130),d=t?Math.hypot(t.x-p.x,t.y-p.y):130;for(const s of S.shots){const q=Math.hypot(s.x-p.x,s.y-p.y);if(q<d){d=q;t=s}}
 p.aim=t?Math.atan2(t.y-p.y,t.x-p.x):Math.atan2(p.fy,p.fx);
}
function clash(x,y,clean){
 const p=S.p,a=Math.atan2(y-p.y,x-p.x),n=clean?2:1;p.aim=a;p.inv=Math.max(p.inv,clean?.6:.35);const w=(clean?PARRY.clean:PARRY.crowd+PARRY.tired*p.tired)*B.block;if(w<p.wait)p.full=p.wait=w;
 if(p.met>=n)return;chain(clean?COMBO.clean-(p.met?COMBO.hit:0):COMBO.hit);p.met=n;if(clean){if((S.row=(S.row||0)+1)===10)award('ten');points('blocks',POINTS.block*worth(),p.x,p.y-52)}if(!knows){knows=true;store('blocked',1)}
 S.clash.push({x:p.x+Math.cos(a)*22,y:p.y+Math.sin(a)*22,t:0,clean});cam.sh=Math.max(cam.sh,clean?7:3);play(clean?'parry':'block');if(clean){hold=.07;buzz('ding');p.hp=Math.min(B.maxhp,p.hp+PARRY.heal)}
 puff(p.x+Math.cos(a)*24,p.y-10+Math.sin(a)*24,clean?['*','#','+','[',']']:['#','.','-'],clean?C.lamp:C.bone,clean?22:8,clean?170:90,.45);
 if(slick(p.x,p.y)>.3){p.vx-=Math.cos(a)*210;p.vy-=Math.sin(a)*210}      // on ice the shove sends you backwards
}
function block(e){
 if(e.k==='micro'){slam(e);return}
 const p=S.p,d=E[e.k],first=!p.met,hit=e.strike&&!(e.stun>0);clash(e.x,e.y,hit);
 if(hit){e.stun=d.boss?2.4:1.6;e.strike=e.warn=e.ai=0;hurt(e,e.max*(d.boss?.04:.11),'shove',d.boss?3000:900)}
 let n=0;if(first)near(p.x,p.y,PARRY.reach,o=>{if(!E[o.k].still)n++;if(o!==e||!hit)hurt(o,8+age()*.05,'shove',PARRY.push*Math.sqrt(E[o.k].m))});crowd(n);
}
/* whatever was thrown goes back to whoever threw it */
function sendBack(s){
 const e=S.en.find(e=>!e.dead&&(s.from?e.id===s.from:e.k===s.by)),a=e?Math.atan2(e.y-s.y,e.x-s.x):Math.atan2(-s.vy,-s.vx);s.l=0;clash(s.x,s.y,true);
 S.pr.push({k:'shove',ch:s.ch,x:s.x,y:s.y,vx:Math.cos(a)*430,vy:Math.sin(a)*430,l:1.6,dmg:55+age()*.6,r:10,left:e&&E[e.k].boss?99:6,h:{}});
}
/* Every big red one has a trick. They take turns, so on each walk you meet all of them.
   guard: whoever else stands within r takes only part of the damage, until it is beaten or stunned.
   split: two smaller ones get up, each with hp of its health, and the box comes from the second one.
   thief: it does not hurt you. It runs up to you, takes a share of your money and the notes that lie around, and is off. After gone seconds it is
   away with them. Beat it first and you get everything back, and bonus on top. Below: less than this in your pocket and it goes for the notes ---- */
const TRICKS=['guard','split','thief'],TRICK={guard:{r:128,part:.3},split:{hp:.36,z:1.22,r:1.3,hop:260},thief:{share:.35,below:50,hunt:116,run:92,reach:64,gone:24,bonus:.5}};
const TOLD={guard:'The red one shields the others.\nBeat that one first, or stun it.',split:'That red one splits in two.\nThe box comes from the last one.',thief:'That red one is after your money.\nBlock it, or catch it.'};
const nextTrick=()=>TRICKS[S.trick=((S.trick??Math.floor(rnd(3)))+1)%3];
function tricks(){
 const p=S.p,G=TRICK.guard;
 for(const e of S.en){if(e.dead||!e.trick)continue;
  if(!e.told&&Math.abs(e.x-p.x)<vw/2-24&&Math.abs(e.y-p.y)<vh/2-24){e.told=1;mixed(e.trick,TOLD[e.trick])}
  if(e.trick==='guard'&&!(e.stun>0))near(e.x,e.y,G.r,o=>{const d=E[o.k];if(o!==e&&!d.boss&&!d.still)o.cover=S.t+.05})}}
function halves(e){
 const q=TRICK.split,a=Math.atan2(e.y-S.p.y,e.x-S.p.x)+1.57;play('glass',e.x);cam.sh=Math.max(cam.sh,6);
 for(const s of[-1,1]){const hp=Math.max(1,e.max*q.hp),o=spawn(e.k,e.x+Math.cos(a)*s*14,e.y+Math.sin(a)*s*14,{elite:1,twin:e.id,hp,max:hp,z:q.z,r:E[e.k].r*q.r,stun:.45});o.kx=Math.cos(a)*s*q.hop;o.ky=Math.sin(a)*s*q.hop}}
/* the thief: who it runs to, and away from */
function robber(e,dt,ux,uy,q){
 const p=S.p,o=TRICK.thief;
 for(const g of S.gems)if(!g.on&&g.v>0&&off(e,g.x,g.y)<(e.bag?o.reach:26)){e.loot=(e.loot||0)+g.v;g.v=0;if(e.loot%3<1)puff(e.x,e.y-20,['T'],C.soul,1,40,.4)}
 if(!e.bag&&!e.away){
  if(S.cash>=o.below)return[ux,uy,o.hunt];
  if(e.loot>=40){e.away=o.gone;return[-ux,-uy,o.run]}
  let b=null,d=300;for(const g of S.gems){const l=off(e,g.x,g.y);if(!g.on&&g.v>0&&l<d){d=l;b=g}}return b?[(b.x-e.x)/(d||1),(b.y-e.y)/(d||1),o.run]:[ux,uy,60]}
 if((e.away-=dt)<=0){e.dead=true;puff(e.x,e.y-14,['~','.','T'],C.stone,18,90,.8);play('throw',e.x);return[0,0,0]}
 const w=Math.sin(e.away*1.7+e.id)*.55,c=Math.cos(w),n=Math.sin(w);return[-ux*c+uy*n,-uy*c-ux*n,q>Math.min(vw,vh)*.46?o.run*.45:o.run]}
function rob(e){
 if(S.cash<TRICK.thief.below)return false;const n=Math.min(S.cash,Math.max(TRICK.thief.below,Math.round(S.cash*TRICK.thief.share/10)*10));S.cash-=n;e.bag=(e.bag||0)+n;e.away=TRICK.thief.gone;S.p.inv=Math.max(S.p.inv,.6);
 play('coins');play('swing',e.x);cam.sh=Math.max(cam.sh,5);puff(S.p.x,S.p.y-16,['T','T','.'],C.gold,16,120,.7);return true}
/* what it had comes back: with something on top if you beat it */
function handBack(e,by=0){
 if(e.loot)S.gems.push({x:e.x,y:e.y,v:e.loot});if(!e.bag)return;const n=Math.round(e.bag*(1+by)/10)*10;S.cash+=n;e.bag=0;if(by){play('coins');puff(e.x,e.y-16,['T','*','.'],C.gold,24,150,.9);}}
/* the big red ones stop, flash, then lunge */
function lunge(e,dt,ux,uy,sp,q){
 e.ai+=dt;
 if(e.strike){if(e.ai<.38)return[e.dx,e.dy,300];e.strike=e.ai=0;return[0,0,0]}
 if(e.warn){if(e.ai<.45){e.dx=ux;e.dy=uy}if(e.ai>.6){e.warn=e.ai=0;e.strike=1;e.ix=e.dx*300;e.iy=e.dy*300;play('swing',e.x)}return[0,0,0]}
 if(e.ai>2.4&&q<135+e.r){e.warn=1;e.ai=0;e.dx=ux;e.dy=uy}
 return[ux,uy,sp];
}
function lob(e,dt,ux,uy,sp,q){
 e.ai+=dt;
 if(e.warn){if(e.ai>.65){e.warn=0;e.ai=rnd(.5);S.shots.push({x:e.x+ux*10,y:e.y+uy*10,vx:ux*170,vy:uy*170,l:3.2,dmg:E[e.k].dmg*.65*HARDER.dmg(tough()),ch:e.k==='zombie'?'b':'i',by:e.k,from:e.id});play('throw',e.x)}return[0,0,0]}
 if(e.ai>2.4&&q<290&&Math.abs(e.x-S.p.x)<vw/2-20&&Math.abs(e.y-S.p.y)<vh/2-20){e.warn=1;e.ai=0;return[0,0,0]}
 return[ux,uy,q<200&&q>90?0:sp];
}

/* ---- Two who change the street itself.
   THE LID THIEF runs ahead of you, lifts the lids off the wells and carries them away. Whoever steps into an open one falls in: you, but
   everybody small as well, and something big gets stuck in it and stops it up. Beat him and he drops the lids, and they roll when you walk
   into them. on: the walks he is on, first: when, every: seconds until the next one, stay: how long he keeps at it, max: lids he can carry,
   near and far: how far in front of you, shy: how close he lets you come.
   WELL: r: how wide, secs: how long it stays open, room: how many fit, dmg: what it costs you, big: how much of their health it takes from a big one ---- */
const LID={on:['square','granny','third','home'],first:95,every:[105,140],stay:40,lift:.8,rest:1.6,max:4,run:172,near:125,far:215,shy:84,gone:14};
const WELL={r:16,secs:70,max:9,room:9,every:.14,sink:.95,dmg:10,big:.3,stun:2.8,clear:64,over:{bat:1,ghost:1,lid:1,mimic:1,hare:1}};
/* THE HUNGRY KIOSK stands there like any other, only cheaper. It blinks, it is not on your map, and it stays lit in a power cut. Come to the
   window and it bites, and what it bites off is your money; shove it first and it is you who surprises it.
   wake: how close is too close, hit: how close a shove wakes it, wind: seconds you see it coming, tongue: how far it reaches, tug: how long it
   pulls, eat: share of your money, twice at most, back: what is on top when you beat it */
const MIMIC={on:['gandan','square','granny','third','home'],first:30,every:[65,90],again:8,look:190,itch:.7,wake:47,hit:78,wind:.55,bite:98,tongue:215,out:.16,back:.42,tug:.34,eat:.2,least:100,bonus:.5,stun:2.4,first1:.12};
const oval=(h,o,r)=>((o.x-h.x)/r)**2+((o.y-h.y)/(r*.8))**2<1,seen1=(o,m=0)=>Math.abs(o.x-S.p.x)<vw/2-m&&Math.abs(o.y-S.p.y)<vh/2-m;
/* nothing solid, no doorway, no stop and no trolleybus within reach of it */
function bare(x,y,r){
 const o=UB.stops[S.stop];if(UB.inside(x,y,r)||off(goal(),x,y)<GOAL+70||(o&&off(o,x,y)<230)||S.doors.some(d=>off(d,x,y)<80)||busStops().some(b=>off(b,x,y)<140)||S.wheels.some(w=>off(w,x,y)<110))return false;
 let ok=true;around(x-r-30,x+r+30,y-r-24,y+r+24,q=>{if(SOLID[q.n]&&Math.abs(q.x-x)<r+SOLID[q.n]&&Math.abs(q.y-y)<r+SOLID[q.n]*.7)ok=false});return ok}
/* the part of your way that comes into view next, or nothing if you have left it */
function ahead(){
 const p=S.p,w=UB.way(S.stop);if(!w||!w.length)return null;let n=0,b=1e9;w.forEach((q,i)=>{const d=Math.hypot(q[0]-p.x,q[1]-p.y);if(d<b){b=d;n=i}});if(b>420)return null;
 while(n<w.length&&seen1({x:w[n][0],y:w[n][1]},-30))n++;return n<w.length?w.slice(n,n+3):null}
/* who turns up, and when. Never while there is something to do at a stop, and never next to a boss */
function strangers(dt){
 const p=S.p,k=S.stage;if(S.job||S.warm||S.early||S.t<0||S.box||riding()||S.dark>0||(k==='home'&&S.t>SHIFT-50)||S.en.some(e=>!e.dead&&E[e.k].boss))return;
 hail(k);
 if(LID.on.includes(k)&&S.t>=S.lidT&&!S.en.some(e=>e.k==='lid')){S.lidT=S.t+rnd(...LID.every);spawn('lid',...edge(30),{lids:0,left:LID.stay,wait:0,work:0})}
 if(MIMIC.on.includes(k)&&!S.fake&&S.t>=S.mimT&&(S.mimN-=dt)<=0&&!S.en.some(e=>e.k==='mimic')){
  S.mimN=.5;const g=aim&&!aim.home?aim:goal(),a0=Math.atan2(g.y-p.y,g.x-p.x),way=ahead();
  for(let i=0;i<22;i++){const a=a0+rnd(.5,-.5),d=Math.hypot(vw,vh)/2+rnd(190,70),q=way&&way[Math.floor(rnd(way.length))],x=q?q[0]+rnd(170,-170):p.x+Math.cos(a)*d,y=q?q[1]+rnd(130,-130):p.y+Math.sin(a)*d;if(seen1({x,y},-45))continue;let real=0;around(x-240,x+240,y-240,y+240,o=>{if(o.n==='kiosk')real=1});
   if(real||S.holes.some(h=>off(h,x,y)<110)||!bare(x,y,30)||UB.road(x,y)<12&&i<18)continue;S.fake={x,y,t:0};S.mimT=S.t+rnd(...MIMIC.every);stallT=0;break}}
}
function lidman(e,dt,ux,uy,q){
 const p=S.p;
 if(e.away>0){if((e.away-=dt)<=0||!seen1(e,-70)){e.dead=true;}return[-ux,-uy,LID.run]}
 if(!(e.work>0)&&((e.left-=dt)<=0||e.lids>=LID.max)){e.away=LID.gone;return[-ux,-uy,LID.run]}
 if(e.work>0){if(Math.random()<dt*14)puff(e.tx,e.ty,["'",'.','*'],C.steel,1,50,.35);if((e.work-=dt)<=0){e.lids++;e.wait=LID.rest;opened1(e.tx,e.ty);e.tx=null}return[0,0,0]}
 if(e.wait>0){e.wait-=dt;return q<LID.shy*1.5?[-ux,-uy,LID.run*.8]:[0,0,0]}
 if(e.tx==null||off(p,e.tx,e.ty)<WELL.clear||off(p,e.tx,e.ty)>vw*.6){
  e.tx=null;const a=Math.atan2(p.fy,p.fx);for(let i=0;i<8&&e.tx==null;i++){const b=a+rnd(.8,-.8)*(1+i*.12),d=rnd(LID.far,LID.near),x=p.x+Math.cos(b)*d,y=p.y+Math.sin(b)*d*.9;if(!S.holes.some(h=>off(h,x,y)<86)&&bare(x,y,24)){e.tx=x;e.ty=y}}
  if(e.tx==null)return q<LID.shy*2?[-ux,-uy,LID.run*.8]:[0,0,0]}
 const dx=e.tx-e.x,dy=e.ty-e.y,l=Math.hypot(dx,dy)||1;if(l<9){e.work=LID.lift;play('drop',e.x);return[0,0,0]}
 if(q<LID.shy){const s=dx*uy-dy*ux>0?1:-1,x=dx/l-ux*.7+uy*s*.8,y=dy/l-uy*.7-ux*s*.8,n=Math.hypot(x,y)||1;return[x/n,y/n,LID.run]}      // he goes round you
 return[dx/l,dy/l,Math.min(LID.run,l*9+30)]}
function opened1(x,y){
 if(S.holes.length>=WELL.max)S.holes.shift();S.holes.push({x,y,t:0,n:0,next:0,s:(x*7+y*3)%97});play('klid',x);puff(x,y-4,['~','o','.'],C.bone,14,70,.9);mixed('lid','Somebody is taking the lids.\nWatch your step. They fall in too.')}
function droplids(e){
 const n=Math.max(1,e.lids||0);for(let i=0;i<n;i++)S.kicks.push({k:'klid',x:e.x+(i-(n-1)/2)*34,y:e.y+10+(i%2)*14,vx:0,vy:0,a:0,n:0,h:{},go:0});play('klid',e.x);mixed('klid','He dropped the lids.\nWalk into one and it rolls off through them.')}
function wells(dt){
 const p=S.p;
 for(const h of S.holes){
  h.t+=dt;h.next-=dt;if(h.t>WELL.secs||h.n>=WELL.room||off(h,p.x,p.y)>vw*1.4){h.gone=1;if(seen1(h)){play('klid',h.x);puff(h.x,h.y,['.',"'",'='],C.steel,10,60,.5)}continue}
  if(h.t<.35)continue;
  for(const f of S.pals)if(!f.down&&!f.lost){const q=off(f,h.x,h.y);if(q<21){const a=q>.1?Math.atan2(f.y-h.y,f.x-h.x):1.57;f.x=h.x+Math.cos(a)*21;f.y=h.y+Math.sin(a)*21}}      // your friends look where they are going
  if(!(p.sunk>0)&&!(p.inv>0)&&!S.warm&&!riding()&&S.phase==='play'&&oval(h,p,WELL.r*.8)){fallIn(h);if(S.phase!=='play')return}
  near(h.x,h.y,WELL.r,e=>{
   const d=E[e.k];if(d.still||d.boss||WELL.over[e.k]||e.life!==undefined||e.dead||h.next>0||h.n>=WELL.room||!oval(h,e,WELL.r))return;
   if(e.elite||e.k==='knight'){h.n=WELL.room;e.x=h.x;e.y=h.y;e.kx=e.ky=0;play('smash',h.x);cam.sh=Math.max(cam.sh,5);hurt(e,e.max*WELL.big,'well');if(!e.dead)e.stun=Math.max(e.stun||0,WELL.stun);return}
   h.n++;h.next=WELL.every;e.x=h.x;e.y=h.y;e.sunk=1;e.hp=0;slay(e);if(h.n%3===0)play('klid',h.x)})}
 if(S.holes.some(h=>h.gone))S.holes=S.holes.filter(h=>!h.gone)}
/* you: the box is wider than the well, so it is the box that stops you */
function fallIn(h){
 const p=S.p;p.sunk=WELL.sink;p.x=h.x;p.y=h.y;p.vx=p.vy=0;h.n+=2;play('klid');play('urn');cam.sh=Math.max(cam.sh,9);wound(WELL.dmg*HARDER.dmg(tough()),'lid');if(S.phase!=='play')return;
 if(S.hurtAt===S.t&&!S.box&&!S.blessed)S.dents++;p.inv=Math.max(p.inv,WELL.sink+1);}
function climb(dt){const p=S.p;p.vx=p.vy=0;if((p.sunk-=dt)>0)return;p.sunk=0;p.y+=26;blockers(p);puff(p.x,p.y,['.',"'",'*'],C.bone,12,90,.5);play('step')}
/* the kiosk that is not one: how close you are, and what you do about it */
function lying(dt){
 const f=S.fake,p=S.p;if(!f)return;f.t+=dt;if(seen1(f))f.seen=1;
 if(off(f,p.x,p.y)>1500||(f.seen||f.t>12)&&!seen1(f,-150)){S.fake=null;stallT=0;if(!f.hp)S.mimT=Math.min(S.mimT,S.t+MIMIC.again);return}      // you went another way, so the next one tries again soon
 if(S.warm||riding())return;const q=Math.hypot(p.x-f.x,(p.y-f.y)*1.25);f.itch=q<MIMIC.look?(f.itch||0)+dt:0;
 if(p.guard>0&&q<MIMIC.hit)awake(f,1);else if(q<MIMIC.wake||f.itch>MIMIC.itch)awake(f,0)}
function awake(f,first){
 S.fake=null;stall=null;stallT=0;const e=spawn('mimic',f.x,f.y,{z:.94,act:'',eaten:f.eaten||0,hp0:Math.min(E.mimic.hp,220+S.t*2)});if(f.hp)e.hp=Math.min(e.max,f.hp);play('smash',e.x);play('groan',e.x);cam.sh=Math.max(cam.sh,8);puff(e.x,e.y-20,['*','#','.','='],C.bone,30,190,.8);regrid();
 if(first){e.stun=MIMIC.stun;hurt(e,e.max*MIMIC.first1,'shove');}else{e.act='bite';e.warn=1;e.ai=0;tip('mimic','That is not a kiosk!',2)}}
/* it waddles after you. Close by it bites, further away it puts its tongue out and pulls you in. Both can be sent back with a block */
function gobble(e,dt,ux,uy,sp,q){
 const p=S.p;
 if(q>Math.hypot(vw,vh)*.56&&!e.bag&&!S.fake&&bare(e.x,e.y,30)){e.dead=true;S.fake={x:e.x,y:e.y,t:0,hp:e.hp,eaten:e.eaten};stallT=0;return[0,0,0]}      // you got away, so it goes back to being a kiosk
 if(e.lick){const l=e.lick;l.t+=dt;const u=Math.min(1,l.t/MIMIC.out),len=MIMIC.tongue*u;
  if(!l.hit&&l.t<MIMIC.out+.1){const dx=p.x-e.x,dy=p.y-e.y,c=Math.cos(l.a),s=Math.sin(l.a),along=dx*c+dy*s;if(along>0&&along<len+8&&Math.abs(dy*c-dx*s)<17){l.hit=1;l.len=Math.min(len,along);
    if(p.guard>0){clash(e.x+c*(along-14),e.y+s*(along-14),true);e.stun=1.9;e.lick=null;e.ai=0;hurt(e,e.max*.11,'shove');return[0,0,0]}
    const was=S.hurtAt;wound(E.mimic.dmg*.5*HARDER.dmg(tough()),'mimic');if(S.hurtAt===S.t&&was!==S.t){p.tug=MIMIC.tug;p.tugBy=e.id}}}
  if(l.t>MIMIC.out+MIMIC.back){e.lick=null;e.ai=l.hit?1.5:.4}return[0,0,0]}
 if(e.strike){if(e.ai<.34)return[e.dx,e.dy,330];e.strike=e.ai=0;return[0,0,0]}
 if(e.warn){if(e.ai<MIMIC.wind*.72){e.dx=ux;e.dy=uy}if(e.ai>MIMIC.wind){e.warn=e.ai=0;if(e.act==='lick'){e.lick={t:0,a:Math.atan2(e.dy,e.dx)};play('lash',e.x)}else{e.strike=1;play('chop',e.x)}}return[0,0,0]}
 if(e.ai>1.7&&q<MIMIC.bite+e.r){e.warn=1;e.act='bite';e.ai=0;e.dx=ux;e.dy=uy}
 else if(e.ai>2.2&&q>MIMIC.bite&&q<MIMIC.tongue-12&&seen1(e,20)){e.warn=1;e.act='lick';e.ai=0;e.dx=ux;e.dy=uy}
 return[ux,uy,sp]}
/* the tongue has you */
function tugged(dt){
 const p=S.p,e=S.en.find(e=>e.id===p.tugBy&&!e.dead);p.tug-=dt;if(!e||e.stun>0){p.tug=0;return}const dx=e.x-p.x,dy=e.y-p.y,l=Math.hypot(dx,dy)||1;if(l<e.r+30){p.tug=0;return}
 const n=Math.min(l-e.r-30,480*dt);p.x+=dx/l*n;p.y+=dy/l*n;blockers(p)}
/* it bit you, and your pocket was in the way */
function swallow(e){
 if(S.hurtAt!==S.t||S.by!=='mimic'||e.ateAt===S.t||e.eaten>=2||S.cash<MIMIC.least)return;e.ateAt=S.t;e.eaten++;const n=Math.max(MIMIC.least,Math.round(S.cash*MIMIC.eat/10)*10);S.cash-=n;e.bag=(e.bag||0)+n;play('coins');puff(S.p.x,S.p.y-16,['T','T','.'],C.gold,14,120,.7);}
/* everything that was on its shelves is yours */
function emptied(e){
 handBack(e,MIMIC.bonus);cam.sh=Math.max(cam.sh,10);play('smash',e.x);play('coins');puff(e.x,e.y-26,['T','*','=','#'],C.gold,44,210,1);points('foes',POINTS.elite,e.x,e.y-60);
 S.items.push({k:'chest',x:e.x,y:e.y,n:1},{k:'soup',x:e.x-34,y:e.y+16},{k:pick(['wallet','cone','bucket']),x:e.x+34,y:e.y+16});}
/* ---- THE FULL MICROBUS brings people. It stops ahead of you, its tout shouts where it is going, the door slides back and out they come, many
   more than fit. Shove the door shut and the driver thinks that everybody is in: off it goes, through whoever is in the way, and those still
   inside pass their fares to the front. If you are too slow, all of them get out, and it leaves to fetch more.
   on: the walks it is on, first: when, every: seconds until the next one, people: how many are in it, batch: how many come out before the tout
   shouts again, gap: seconds between two of them, rest: how long he shouts, kicks: shoves until the door is shut, again: seconds until it is
   pushed open again, near and far: how far from you it stops, v: how fast it comes, dmg: what it does to those it runs into, fare: what each one
   inside pays, as a share of a khuushuur, box: with so many still inside there is an upgrade box as well ---- */
const MICRO={on:['third','home'],first:175,every:[150,195],people:30,batch:10,gap:.27,rest:2.1,wait:.8,slide:.3,kicks:2,again:2.3,near:135,far:205,v:330,dmg:170,fare:.07,least:20,box:10,reach:112,long:52,deep:25};
const CALLS=['Sapporo!','One seat left!','Dragon!','West Crossroads!','One seat left!','Narantuul!'];
WELL.over.micro=1;
const aboard=e=>MICRO.people-e.out;
/* can you see a car there, or is it behind a roof? */
function inSight(x,y){
 for(const d of[-44,0,44])for(const k of[34,66,98])if(UB.inside(x+d,y+k,4))return false;
 let ok=true;around(x-120,x+120,y,y+260,q=>{if((q.n==='roof'||q.n==='roofg')&&q.y>y&&Math.abs(q.x-x)<98&&q.y-(q.z||0)-36<y+30)ok=false});return ok}
/* where it stops: on the road ahead of you if there is one, and it does not come through a building. It always comes from the left, so that you can read
   the sign on its roof */
function hail(k){
 const p=S.p;if(!MICRO.on.includes(k)||!(S.t>=S.vanT)||(S.vanN||0)>S.t||S.en.some(e=>e.k==='micro'))return;S.vanN=S.t+.5;
 const g=aim&&!aim.home?aim:goal(),a0=Math.atan2(g.y-p.y,g.x-p.x);
 for(let i=0;i<24;i++){
  const a=a0+rnd(1.1,-1.1),d=rnd(MICRO.far,MICRO.near),x=p.x+Math.cos(a)*d*1.15,y=p.y+Math.sin(a)*d*.8;if(i<17&&UB.road(x,y)>-6||!bare(x,y,44)||!inSight(x,y)||S.holes.some(h=>off(h,x,y)<90))continue;
  for(const dir of[0,.2,-.2]){const c=Math.cos(dir),s=Math.sin(dir);if([70,150,240,330].some(l=>UB.inside(x-c*l,y-s*l,16)))continue;
   const l=vw/2+190+Math.abs(x-p.x);spawn('micro',x-c*l,y-s*l,{dir,tx:x,ty:y,st:'in',out:0,door:0,want:0,shut:0,q:0,away:1,say:0});S.vanT=S.t+rnd(...MICRO.every);play('taxi',x-c*300);return}}}
function minibus(e,dt){
 const p=S.p;e.kx=e.ky=0;e.say+=dt;
 if(e.st==='in'){const l=Math.hypot(e.tx-e.x,e.ty-e.y),n=Math.min(l,Math.max(50,Math.min(MICRO.v,l*2.6))*dt);if(l>0){e.x+=(e.tx-e.x)/l*n;e.y+=(e.ty-e.y)/l*n}if(l<4){e.st='wait';e.q=MICRO.wait;e.say=0;mixed('micro','One seat left, he says.\nBlock right at its door to kick it shut.')}return[0,0,0]}
 e.x=e.tx;e.y=e.ty;e.q-=dt;e.door+=Math.max(-dt/.12,Math.min(dt/MICRO.slide,e.want-e.door));
 if(off(e,p.x,p.y)>vw*1.1){drive(e,0);e.dead=true;return[0,0,0]}
 if(e.st==='wait'){if(e.q<=0){e.st='out';e.want=1;e.shut=0;e.q=MICRO.slide;play('tramo',e.x)}return[0,0,0]}
 if(e.q>0)return[0,0,0];
 if(!aboard(e)){if(e.st==='out'){e.st='full';e.want=0;e.q=1.1;play('trams',e.x)}else{drive(e,0);e.dead=true;}return[0,0,0]}
 stepOut(e);e.q=e.out%MICRO.batch?MICRO.gap:MICRO.rest;if(!(e.out%MICRO.batch))e.say=0;return[0,0,0]}
/* one more of them. The last one is a cow */
function stepOut(e){
 const n=e.out++,last=!aboard(e),k=last?'hand':n%7===5?'skeleton':n%3===1?'hare':'zombie',o=spawn(k,e.x+rnd(9,-5),e.y+MICRO.deep-3,{kx:rnd(230,-230),ky:rnd(330,190),...(last?{}:{xp:1})});
 puff(o.x,o.y-20,['.',"'",'~'],C.bone,4,60,.4);if(n%2===0)play('step');if(last){play('moo',e.x);}}
/* you shoved it. by: you, or the second player */
function slam(e,by=S.p){
 if(e.st==='in'||e.st==='full'||e.door<.3||e.hitT>S.t){if(by===S.p&&!S.p.met)clash(e.x,e.y,false);return}
 e.hitT=S.t+.4;e.shut++;const done=e.shut>=MICRO.kicks;if(by===S.p)clash(e.x+4,e.y+6,true);play(done?'smash':'trams',e.x);play('klid',e.x);cam.sh=Math.max(cam.sh,done?9:6);
 puff(e.x,e.y+MICRO.deep-6,['#','=','*','|'],C.steel,18,170,.5);near(e.x,e.y+MICRO.deep,MICRO.reach,o=>{if(o!==e&&!E[o.k].still)hurt(o,14+age()*.12,'shove',PARRY.push*1.2*Math.sqrt(E[o.k].m),e.x,e.y)});
 if(done){e.off=1;slay(e);return}e.want=.45;e.door=Math.min(e.door,.5);e.q=MICRO.again;e.st='wait'}
/* off it goes. full: how many are in it; without them it just drives away */
function drive(e,full){
 let a=e.dir,m=-1;if(full)for(let i=-6;i<=6;i++){const b=e.dir+i*.09,c=Math.cos(b),s=Math.sin(b);let n=.1*(6-Math.abs(i));for(const o of S.en)if(o!==e&&!o.dead&&!E[o.k].still){const x=o.x-e.x,y=o.y-e.y,l=x*c+y*s;if(l>0&&l<620&&Math.abs(y*c-x*s)<38)n++}if(n>m){m=n;a=b}}
 S.cabs.push({x:e.x,y:e.y,a,c:0,l:full?2.3:1.7,dmg:full?MICRO.dmg+age()*1.1:0,r:38,z:1,h:{},micro:1,v:40})}
/* the fares of those who are still inside */
function fares(e){
 const n=aboard(e),m=Math.max(MICRO.least,Math.round(price(GOODS.food)*MICRO.fare/10)*10)*n;if(e.off)drive(e,n);S.cash+=m;play('coins');points('foes',POINTS.elite,e.x,e.y-70);puff(e.x,e.y-20,['T','T','*','.'],C.gold,30,180,.9);
 if(n>=MICRO.box)S.items.push({k:'chest',x:e.x-96,y:e.y+22,n:1});
 }
/* a wall on four wheels: you and your friends go round it */
function roundit(e){for(const f of[S.p,...S.pals]){if(f.down||f.lost)continue;const x=(f.x-e.x)/MICRO.long,y=(f.y-e.y)/MICRO.deep,l=Math.hypot(x,y);if(l<1){const k=l>.01?1/l:1;f.x=e.x+(l>.01?x*k:0)*MICRO.long;f.y=e.y+(l>.01?y*k:1)*MICRO.deep}}}
/* what he shouts. The letters in the street are Latin only, so this one is text on top of it. Without a text it goes away */
let callBox=null;
function callout(s,x,y,a){
 if(!s){if(callBox&&!callBox.hidden)callBox.hidden=true;return}
 if(!callBox){callBox=document.createElement('div');callBox.id='call';callBox.setAttribute('aria-hidden','true');$('hud').append(callBox)}
 const z=base*zoomNow,w=T(s);if(callBox.textContent!==w)callBox.textContent=w;callBox.hidden=false;callBox.style.opacity=a;
 const X=innerWidth/2+x*z,h=30*ui;let Y=Math.max(h+6,innerHeight/2+y*z);for(const r of walls)if(r.top<innerHeight*.3&&X+70*ui>r.left&&X-70*ui<r.right&&Y>r.top&&Y-h<r.bottom)Y=r.bottom+h;      // not over the clock
 callBox.style.transform=`translate(${(X/ui).toFixed(1)}px,${(Y/ui).toFixed(1)}px) translate(-50%,-100%)`}
function calling(e,t,vx,vy){
 const R=Render,still=e.st!=='in',go=nomove?0:Math.sin(t*31)*.5;
 R.figure('micro',e.x,e.y+go,{edge:1,yaw:e.dir,t:Math.min(.99,Math.max(0,e.door)*.99),scale:1.24,hit:struck(e),seed:.3,sort:inFront(e.x,e.y)+4});R.light(e.x,e.y+4,96,[0,0,0],0,.4);
 for(let i=1;i<4;i++)R.light(e.x+Math.cos(e.dir)*(42+i*34),e.y+4+Math.sin(e.dir)*(30+i*30),24+i*15,C.lamp,.5-.1*i);R.halo(e.x+50,e.y-8,13,C.lamp,.5);
 if(e.door>.2){R.light(e.x,e.y+20,70,C.lamp,.75*e.door);R.halo(e.x,e.y-14,26,C.lamp,.22*e.door)}
 if(!still)return;const n=10,v=Math.ceil(aboard(e)/MICRO.people*n),y=e.y-74;R.text('['+'i'.repeat(v)+'.'.repeat(n-v)+']',e.x,y,14,C.gold);
 if(e.hp<e.max*.97){const h=Math.max(0,Math.ceil(e.hp/e.max*n));R.text('['+'#'.repeat(h)+'-'.repeat(n-h)+']',e.x,e.y+38,11,C.blood)}
 if(e.st!=='full'){const u=e.say%1.15;R.figure('tout',e.x-41,e.y+19,{edge:1,yaw:.45,t:t*1.5,scale:1.12,seed:.7,sort:3});callout(e.say<3.45?CALLS[Math.floor(e.say/1.15)%CALLS.length]:'',e.x-20-vx,y-12-(nomove?0:Math.sin(Math.min(1,u*5)*1.57)*7)-vy,u<1?Math.min(1,(1-u)*4):0)}
 if(e.door>.3&&e.st!=='full')for(const k of[-1,1])R.char(ch(k<0?'>':'<'),e.x+k*(24+4*Math.sin(t*12)),e.y+22,22,0,C.lamp,e.shut>0?1:.7,2);
 if(e.stun>0)for(let i=0;i<5;i++){const a=i/5*6.283+t*5;R.char(ch('*'),e.x+Math.cos(a)*34,e.y-52+Math.sin(a)*6,16,a,C.lamp,.95,2)}}
/* pictures: the wells and their steam, the kiosk that waits, and what the two of them are up to */
function strange(t){
 const R=Render,p=S.p;
 for(const h of S.holes){if(!seen1(h,-60))continue;const a=Math.min(1,h.t*4,(WELL.secs-h.t)*1.5);R.figure('well',h.x,h.y,{sort:-60,alpha:a,edge:-1,noShadow:1});R.light(h.x,h.y,62,C.fire,.42*a);R.halo(h.x,h.y-3,20,C.fire,.3*a);
  for(let i=0;i<7;i++){const u=(t*.42+i/7+h.s*.013)%1;R.char(ch('~o~.'[i%4]),h.x+Math.sin(u*6+i*2+h.s)*(4+u*11),h.y-4-u*52,13+u*9,Math.sin(i+t)*.5,C.bone,(1-u)*Math.min(1,u*5)*.6*a,1)}}
 const f=S.fake;if(f&&seen1(f,-90)){const q=off(f,p.x,p.y),m=q<200?1.7:3.3,b=(t+f.x*.01)%m,shut=b<.17||q<200&&b>.3&&b<.42,s=nomove?0:f.itch>0?Math.sin(t*34)*.8:0;
  R.figure(shut?'kioskwink':'kiosk',f.x+s,f.y,{edge:0,sort:inFront(f.x,f.y)});R.light(f.x,f.y+14,70,C.lamp,shut?.05:.3);R.text('-90%',f.x,f.y-66-(nomove?0:Math.sin(t*3)*2),19,C.gold,.95);R.halo(f.x,f.y-66,34,C.gold,.28)}
 if(p.sunk>0){const u=p.sunk/WELL.sink,k=nomove?0:Math.sin(t*26)*.16*u;if(S.box)R.figure(suit(S.who,1),p.x,p.y,{crown:crowned(),edge:1,yaw:1.2,scale:1.2,fall:[k,1,.55,0],sort:4});else R.figure('pcbox',p.x,p.y,{edge:1,scale:1.34,z:3+(1-u)*7,fall:[k,1,1,0],sort:4})}}
function antics(e,t){
 const R=Render,l=e.lick,y=e.y-24;
 if(e.k==='lid'){for(let i=0;i<(e.lids||0);i++)R.figure('lidflat',e.x,e.y,{edge:1,z:52+i*5+(nomove?0:Math.sin(t*14+i)*1.2),scale:.86,sort:3+i*.1,noShadow:1});if(e.work>0)R.char(ch('!'),e.x,e.y-70-(e.lids||0)*6,22,0,C.gold,1,2);return}
 {const n=10,v=Math.max(0,Math.min(n,Math.ceil(e.hp/e.max*n)));R.text('['+'#'.repeat(v)+'-'.repeat(n-v)+']',e.x,e.y+18,12,C.blood)}
 if(e.warn&&e.act==='lick')for(let i=1;i<12;i++)R.char(ch('.'),e.x+e.dx*i*18,y+e.dy*i*18+i*.8,20,0,C.blood,.9-i*.05,2);
 if(l){const u=l.t<MIMIC.out?l.t/MIMIC.out:1-Math.min(1,(l.t-MIMIC.out)/MIMIC.back),len=(l.len||MIMIC.tongue)*u,c=Math.cos(l.a),s=Math.sin(l.a),n=Math.ceil(len/8);for(let i=0;i<=n;i++){const d=len*i/Math.max(1,n),w=Math.sin(i*.9+t*20)*3*(1-i/Math.max(1,n));R.char(ch(i===n?'@':'0'),e.x+c*d-s*w,y+s*d+c*w+d*.05,i===n?25:20,l.a,i%4===3?C.soul3:C.blood,1,1)}R.light(e.x+c*len,e.y+s*len,50,C.blood,.4)}}

/* what you hear when they are close to you. once: each of them only the first time */
const CRY={skeleton:{cue:'chop',near:80},hand:{cue:'moo',near:190,once:1}};
/* everyone on a straight line from x,y. fn gets the enemy and how far along it stands */
function ray(x,y,a,len,w,fn){const c=Math.cos(a),n=Math.sin(a);near(x+c*len/2,y+n*len/2,len/2+w,e=>{const dx=e.x-x,dy=e.y-y,u=dx*c+dy*n;if(u>-e.r&&u<len+e.r&&Math.abs(dy*c-dx*n)<w+e.r)fn(e,u)})}
/* the nearest snowman that this one has seen: which way it is, and how far */
/* Somebody's speaker, with a battery that will not last. It flies to where most of them are, and then nobody looks at you any more.
   fly and secs: seconds in the air and on the ground, far: how far you throw it, pull: how far away they hear it, run: how much faster
   they come, r: how far the bang goes, big and boss: how much of their health it takes from a red one and from a boss */
const BOMB={fly:.5,secs:4,far:230,pull:460,run:1.7,r:140,big:.4,boss:.035};
function toss1(p){
 const e=thick(seen2(),100),d=e?Math.hypot(e.x-p.x,e.y-p.y):0,a=e&&d>30?Math.atan2(e.y-p.y,e.x-p.x):Math.atan2(p.fy,p.fx);let r=Math.max(120,Math.min(BOMB.far,d));
 while(r>20&&[.35,.7,1].some(k=>UB.inside(p.x+Math.cos(a)*r*k,p.y+Math.sin(a)*r*k,9)))r-=14;      // never into a wall
 S.bombs.push({x:p.x,y:p.y,x0:p.x,y0:p.y,x1:p.x+Math.cos(a)*r,y1:p.y+Math.sin(a)*r,t:0,next:0,n:0});play('throw',p.x);tip('speaker',store('speaker')?"Somebody's speaker!":'Everyone wants to hear the song.\nThe battery does not.',2.2);store('speaker',1)}
function speakers(dt){
 for(const b of S.bombs){
  b.t+=dt;const k=Math.min(1,b.t/BOMB.fly);b.x=b.x0+(b.x1-b.x0)*k;b.y=b.y0+(b.y1-b.y0)*k;if(k<1)continue;const u=(b.t-BOMB.fly)/BOMB.secs;
  if(!b.on){b.on=1;play('kbin',b.x);puff(b.x,b.y,['.',"'",'*'],C.ice,8,60,.4)}
  if((b.next-=dt)<=0&&u<1){b.next=.62-.52*Math.sqrt(u);b.n++;b.lit=.12;play('beep',b.x);if(u<.8)puff(b.x,b.y-22,['d','b'],C.soul3,1,30,.9)}if(b.lit>0)b.lit-=dt;
  if(u>=1)blow(b)}
 S.bombs=S.bombs.filter(b=>!b.gone)}
function blow(b){
 b.gone=1;ignite(b.x,b.y,BOMB.r);let n=0;play('boom',b.x);play('burst',b.x);strike(1);cam.sh=13;hold=Math.max(hold,.06);slowly(.4,.3);buzz('shove');S.bangs.push({x:b.x,y:b.y,t:0,r:BOMB.r,c:0,big:1},{x:b.x,y:b.y,t:-.09,r:BOMB.r*.66,c:1});
 puff(b.x,b.y-18,['#','@','%','&','8'],C.fire,34,260,.8);puff(b.x,b.y-14,['*','+','.','o'],C.gold,30,340,.6);puff(b.x,b.y-30,['~','o','O','.'],C.stone,22,90,1.5);
 near(b.x,b.y,BOMB.r,e=>{const d=E[e.k];if(d.still){hurt(e,999,'bomb');return}if(d.boss||e.elite){hurt(e,e.max*(d.boss?BOMB.boss:BOMB.big),'bomb',420,b.x,b.y);if(!e.dead)e.stun=Math.max(e.stun||0,d.boss?1:2)}else{hurt(e,e.max*1.4+20,'bomb',460,b.x,b.y);sent(b,130)}if(e.dead)n++});
 if(n>=5){chain(COMBO.pal)}}
/* whoever has just gone down flies off, away from whatever it was, and lands in the snow */
function sent(o,v){const f=fallen[fallen.length-1];if(!f||f.t||f.air||calm||TIP.rise[f.k]||TIP.sink[f.k])return;const a=o.vx!==undefined&&(o.vx||o.vy)?Math.atan2(o.vy,o.vx)+rnd(.8,-.8):Math.atan2(f.y-o.y,f.x-o.x);Object.assign(f,{l:1.5,vx:0,vy:0,air:[Math.cos(a)*v*rnd(1.2,.7),Math.sin(a)*v*rnd(1,.5),rnd(250,170)]})}
/* who hears it, and which way that is */
function called(e){let b=null,d=1e9;for(const m of S.bombs){if(!m.on)continue;const q=off(m,e.x,e.y);if(q<BOMB.pull&&q<d){d=q;b=m}}return b&&[(b.x-e.x)/(d||1),(b.y-e.y)/(d||1),d]}
function lure(e){let b=null,d=1e9;for(const m of S.men){const q=off(m,e.x,e.y);if(q<m.pull&&q<d){d=q;b=m}}return b&&[(b.x-e.x)/(d||1),(b.y-e.y)/(d||1),d]}
/* The LED strip. What steps on it gets a shock, and the shock jumps on to whoever is near. If you walk a circle and cross your own strip,
   everyone inside gets it at once, and that piece of strip burns out. jump: how far a shock jumps and how much of it is left, ring: how many
   times as hard a closed circle hits, least: how big a circle has to be, piece: how long one colour is once it has all of them,
   red, blue and green: what each of them does then */
const LED={jump:78,left:.5,ring:4.5,stun:.9,least:1500,near:19,piece:6,red:.3,burn:2.4,blue:.5,rest:3,green:.7,cap:.5};
const ledOf=q=>Math.floor(q.i/LED.piece)%3;
const spark1=(a,b,c=0)=>{if(S.bolts.length<40)S.bolts.push({x:b.x,y:b.y,x0:a.x,y0:a.y,t:0,s:Math.floor(rnd(9999)),r:16,c,arc:1})};
function shocked(s,q,e){
 const c=s.lv===6?ledOf(q):0;hurt(e,s.dmg,'led');const to=[];near(e.x,e.y,LED.jump,o=>{if(o!==e&&!E[o.k].still)to.push(o)});
 to.sort((a,b)=>off(a,e.x,e.y)-off(b,e.x,e.y));for(const o of to.slice(0,s.n)){spark1(e,o,s.lv===6?c+1:0);hurt(o,s.dmg*LED.left,'led')}
 if(s.lv<6)return;e.slow=.6;
 if(c===0)e.hot=LED.burn;else if(c===1){if(!(S.w.led.h>S.t)){S.w.led.h=S.t+LED.cap;S.p.hp=Math.min(B.maxhp,S.p.hp+LED.green)}}else if(!e.dead&&!E[e.k].boss&&!(e.lz>S.t)){e.lz=S.t+LED.rest;e.stun=Math.max(e.stun||0,LED.blue)}}
/* whoever stepped on red keeps burning for a while */
function embers(s){const w=S.w.led;if(w.f>S.t)return;w.f=S.t+.5;for(const e of S.en)if(e.hot>0&&!e.dead){e.hot-=.5;hurt(e,s.dmg*LED.red,'led');if(fx.length<340)puff(e.x,e.y-14,['*',"'"],C.fire,2,50,.5)}}
const within1=(l,x,y)=>{let c=false;for(let i=0,j=l.length-1;i<l.length;j=i++){const a=l[i],b=l[j];if((a.y>y)!==(b.y>y)&&x<(b.x-a.x)*(y-a.y)/(b.y-a.y)+a.x)c=!c}return c};
/* did this step cross your own strip? */
function closed(s,b){
 const n=b.length-1,q=b[n];let l=null;
 for(let j=n-1;j>=0&&!b[j].out&&b[j+1].i-b[j].i===1;j--){if(n-j<8||Math.hypot(b[j].x-q.x,b[j].y-q.y)>LED.near)continue;
  const c=b.slice(j);let a=0;for(let i=0;i<c.length;i++){const u=c[i],v=c[(i+1)%c.length];a+=u.x*v.y-v.x*u.y}if(Math.abs(a)/2>LED.least){l=c;break}}
 if(!l)return;
 const in1=S.en.filter(e=>!e.dead&&!E[e.k].still&&within1(l,e.x,e.y+3));if(!in1.length)return;
 let n1=0;for(const c of l){c.out=1;c.l=Math.min(c.l,.5)}S.bolts.push({x:q.x,y:q.y,t:-.3,s:0,ring:l.map(c=>[Math.round(c.x),Math.round(c.y)]),c:s.lv===6?1:0});
 for(const e of in1){const c=l[Math.floor(rnd(l.length))];if(n1++<12)spark1(c,e,s.lv===6?1+n1%3:0);if(!E[e.k].boss)e.stun=Math.max(e.stun||0,LED.stun);hurt(e,s.dmg*LED.ring/(E[e.k].boss?1:2),'led')}      // a stunned one takes twice as much anyway
 play('zap',q.x);play('burst',q.x);cam.sh=Math.max(cam.sh,in1.length>4?8:5);buzz('ding');const m=in1.filter(e=>e.dead).length;if(s.lv===6)S.p.hp=Math.min(B.maxhp,S.p.hp+Math.min(8,in1.length));
 if(m>=5)chain(COMBO.pal)}
/* snowmen, LED strips and how long the ice cream lasts */
function lasting(dt){
 for(const q of S.strip)q.l-=dt;S.strip=S.strip.filter(q=>q.l>0);
 for(const m of S.men){m.t+=dt;if((m.l-=dt)>0)continue;
  play('urn',m.x);cam.sh=Math.max(cam.sh,m.evo?5:3);S.bangs.push({x:m.x,y:m.y,t:0,r:m.r,c:2});puff(m.x,m.y-16,['*','o','.','O'],C.white,m.evo?34:20,150,.7);
  near(m.x,m.y,m.r,e=>{hurt(e,m.dmg,'snowman',110,m.x,m.y);if(E[e.k].still||e.dead)return;e.slow=2;if(m.evo&&!E[e.k].boss)e.stun=Math.max(e.stun||0,e.elite?.8:1.6)});if(m.shard)shards(m)}
 S.men=S.men.filter(m=>m.l>0);
 if(S.numb>0){S.numb-=dt;S.p.inv=Math.max(S.p.inv,.1)}
}
/* What each tool does when its timer runs out. s = {dmg, area, n, lv} */
/* Aiming for the weapons that shoot. auto: as each weapon does by itself. manual: at the mouse pointer, where the right thumb points,
   or, with only a keyboard, the way you walk. hand: you are the one aiming now. eye: the middle of the picture */
let aiming=store('aim')==='manual'?'manual':'auto',mouse=null,thumb=null,padAim=null;const eye={x:0,y:0};
const hand=()=>aiming==='manual'&&!!W[mainOf()]?.far;
function bearing(){
 const p=S.p;if(padAim)return{a:padAim.a,d:60+padAim.d*300};if(thumb&&thumb.d)return{a:thumb.a,d:60+thumb.d*300};
 if(mouse){const u=Render.vw/innerWidth,x=eye.x+(mouse.x-innerWidth/2)*u-p.x,y=eye.y+(mouse.y-innerHeight/2)*u-p.y+14;return{a:Math.atan2(y,x),d:Math.hypot(x,y)}}
 return{a:Math.atan2(p.fy,p.fx),d:240}}
const FIRE={
 shovel(s){const p=S.p,a=Math.atan2(p.fy,p.fx),r=74*s.area,evo=s.lv===6;play('swing');
  for(let i=0;i<(evo?1:s.n);i++){const q=a+i*Math.PI,half=evo?Math.PI:1.15;let c=0;S.sw.push({a:q,r,half,t:0,d:p.face*(i?-1:1)});
   near(p.x,p.y,r,e=>{let z=Math.abs(Math.atan2(e.y-p.y,e.x-p.x)-q)%6.2832;if(z>Math.PI)z=6.2832-z;if(z<half+.15||Math.hypot(e.x-p.x,e.y-p.y)<e.r+12){c++;hurt(e,s.dmg,'shovel',170)}});
   if(evo&&c)p.hp=Math.min(B.maxhp,p.hp+Math.min(3,c*.25));
   for(const m of S.men){if(m.off||m.t<.15||off(m,p.x,p.y)>r+48)continue;let z=Math.abs(Math.atan2(m.y-p.y,m.x-p.x)-q)%6.2832;if(z>Math.PI)z=6.2832-z;if(z<half+.3)headOff(m)}}},
 whip(s){const p=S.p,e=closest(p.x,p.y,250*s.area),a=e?Math.atan2(e.y-p.y,e.x-p.x):Math.atan2(p.fy,p.fx),len=136*s.area;play('lash');
  for(let i=0;i<s.n;i++){const q=a+i*6.283/s.n,c=Math.cos(q),n=Math.sin(q),live=S.w.led&&S.strip.some(o=>{const x=o.x-p.x,y=o.y-p.y,u=x*c+y*n;return!o.out&&u>26&&u<len&&Math.abs(y*c-x*n)<13})?stats('led').dmg*REACT.cable:0;S.lash.push({a:q,len,t:0,s:i%2?-1:1,live:live>0});
   ray(p.x,p.y,q,len,13,(e,u)=>{hurt(e,s.dmg*(u>len*.62?1.5:1),'whip',130);if(live&&!e.dead){hurt(e,live,'react');daze(e,.35);jumps(e,live*.6,1)}});if(live){play('zap');mixed('cable')}}},
 bones(s){play('bones');const p=S.p,m=hand()&&bearing(),e=m?null:closest(p.x,p.y,460),a=m?m.a:e?Math.atan2(e.y-p.y,e.x-p.x):Math.atan2(p.fy,p.fx);
  for(let i=0;i<s.n;i++){const q=a+(i-(s.n-1)/2)*.5;S.pr.push({k:'bones',x:p.x,y:p.y,vx:Math.cos(q)*400,vy:Math.sin(q)*400,l:2.4,dmg:s.dmg,r:8*s.area,z:s.area,left:W.bones.hops[s.lv-1],to:i?0:e&&e.id,fly:!!m,h:{}})}},
 candle(s){play('pop');const p=S.p,m=hand()&&bearing(),e=m?null:closest(p.x,p.y,430),a=m?m.a:e?Math.atan2(e.y-p.y,e.x-p.x):Math.atan2(p.fy,p.fx),d=m?Math.max(60,Math.min(420,m.d))-30:e?Math.hypot(e.x-p.x,e.y-p.y):240;
  for(let i=0;i<s.n;i++){const q=a+(i-(s.n-1)/2)*(s.n>3?.62:.34),v=330+i*14;S.pr.push({k:'candle',x:p.x,y:p.y,vx:Math.cos(q)*v,vy:Math.sin(q)*v,l:Math.min(1.1,(d+(i?rnd(70,-10):40))/v),dmg:s.dmg,r:7,b:44*s.area,c:Math.floor(rnd(4)),left:1,h:{}})}},
 laser(s){play('laser');const p=S.p,m=hand()&&bearing(),evo=s.lv===6,L=S.en.filter(e=>!e.dead&&e.k!=='urn'&&off(e,p.x,p.y)<330*s.area).sort((a,b)=>off(a,p.x,p.y)-off(b,p.x,p.y));
  for(let i=0;i<s.n;i++){const e=evo||(m&&!i)?0:L[i?Math.min(L.length-1,Math.floor(L.length*.5)):0];S.beams.push({a:evo?i*6.283/s.n+S.t*1.1:m&&!i?m.a:e?Math.atan2(e.y-p.y,e.x-p.x):Math.atan2(p.fy,p.fx)+i*.5,len:(evo?200:290)*s.area,dmg:s.dmg,w:evo?9:8,l:evo?1.5:.42,tick:0,spin:evo?1.1:0,c:evo?i:-1})}},
 disc(s){play('throw');const p=S.p,a=hand()?bearing().a:Math.atan2(p.fy,p.fx);
  for(let i=0;i<s.n;i++){const q=a+(s.n>3?i*6.283/s.n:[0,Math.PI,Math.PI/2][i]),v=s.lv===6?400:340;S.pr.push({k:'disc',x:p.x,y:p.y,vx:Math.cos(q)*v,vy:Math.sin(q)*v,l:s.lv===6?2.6:2.1,dmg:s.dmg,r:13*s.area,z:s.area,evo:s.lv===6,left:1e9,h:{}})}},
 salt(s){play('salt');const p=S.p,e=closest(p.x,p.y,460),a=e?Math.atan2(e.y-p.y,e.x-p.x):Math.atan2(p.fy,p.fx);
  for(let i=0;i<s.n;i++){const q=a+(i-(s.n-1)/2)*.17+(s.lv===6?rnd(.25,-.25):0);S.pr.push({k:'salt',x:p.x,y:p.y,vx:Math.cos(q)*390,vy:Math.sin(q)*390,l:1.1,dmg:s.dmg,r:6*s.area,left:s.lv>=6?3:s.lv>=4?2:1,h:{}})}
  const m=S.men.find(m=>(m.big||1)<REACT.fat&&m.t>.3&&off(m,p.x,p.y)<240);if(m&&!(S.w.salt.m>S.t)){const q=Math.atan2(m.y-p.y,m.x-p.x);S.w.salt.m=S.t+.45;S.pr.push({k:'salt',x:p.x,y:p.y,vx:Math.cos(q)*390,vy:Math.sin(q)*390,l:1.1,dmg:s.dmg,r:6*s.area,left:1,h:{}})}},      // and one for the snowman
 lantern(s){near(S.p.x,S.p.y,60*s.area,e=>{hurt(e,s.dmg,'lantern',22);if(s.lv===6)e.slow=.5});
  for(const f of S.smog){if(off(f,S.p.x,S.p.y)>f.r+60*s.area)continue;f.lit=.7;let n=0;near(f.x,f.y,f.r,e=>{if(e.dz>S.t||E[e.k].still)return;e.dz=S.t+2.6;n++;hurt(e,s.dmg*1.5,'react');daze(e,REACT.dazzle)});if(n)mixed('fog')}},
 bell(s){S.rings.push({x:S.p.x,y:S.p.y,r:10,max:140*s.area,dmg:s.dmg,evo:s.lv===6,h:{}});play(s.lv===6?'yard':'bell');const w=S.w.crows;
  if(w&&(w.on||w.lv===6)&&!(w.gone>S.t)){const c=stats('crows'),L=[];near(S.p.x,S.p.y,330,e=>{if(!E[e.k].still)L.push(e)});if(!L.length)return;w.gone=S.t+.9;play('crows');mixed('flock');
   for(let i=0;i<c.n;i++){const [x,y]=crowAt(i,c.n,c,w),e=L[Math.floor(i*L.length/c.n)],a=Math.atan2(e.y-y,e.x-x);S.pr.push({k:'dive',as:'react',x,y,vx:Math.cos(a)*390,vy:Math.sin(a)*390,l:.9,dmg:c.dmg*1.4,r:12,left:3,h:{}})}}},
 rod(s){const near2=S.en.filter(e=>!e.dead&&e.k!=='urn'&&Math.abs(e.x-S.p.x)<vw/2&&Math.abs(e.y-S.p.y)<vh/2);if(!near2.length)return;
  play('zap');for(let i=0;i<s.n;i++){const t=pick(near2),r=24*s.area;S.bolts.push({x:t.x,y:t.y,t:0,s:Math.floor(rnd(9999)),r});near(t.x,t.y,r,e=>hurt(e,s.dmg,'rod',40,t.x,t.y));
   for(const f of[...S.fires,...S.melt])if(off(f,t.x,t.y)<f.r+r*.5){if(!(f.live>0))f.zt=0;f.live=Math.max(f.live||0,REACT.plug);f.volt=Math.max(f.live>0&&f.volt||0,s.dmg*.25);f.c=0;mixed('plug')}}
  let c=0;for(const m of S.pr)if(m.k==='disc'&&c<3&&!(m.zap>0)){c++;m.zap=2.4;m.volt=s.dmg*.33;spark1(pick(near2),m);mixed('micro')}},
 snowman(s){play('salt');const p=S.p,a=Math.atan2(-p.fy,-p.fx);
  for(let i=0;i<s.n;i++){const q=a+(s.n>1?(i?.75:-.75):0),m={x:p.x+Math.cos(q)*64,y:p.y+Math.sin(q)*58,t:0,l:3.6*B.last,r:58*s.area,pull:150*Math.sqrt(s.area),dmg:s.dmg,evo:s.lv===6};
   blockers(m);for(let n=0;n<24&&UB.inside(m.x,m.y,8);n++){m.x+=(p.x-m.x)*.2;m.y+=(p.y-m.y)*.2}puff(m.x,m.y-12,['*','.','o'],C.white,12,60,.5);S.men.push(m)}},
 oil(s){play('glass');for(let i=0;i<s.n;i++){const near2=S.en.filter(e=>!e.dead&&(e.x-S.p.x)**2+(e.y-S.p.y)**2<230**2),t=near2.length&&Math.random()<.8?pick(near2):{x:S.p.x+rnd(150,-150),y:S.p.y+rnd(120,-120)};
  const f={x:t.x,y:t.y,r:36*s.area,l:(2.6+s.lv*.35)*B.last,dmg:s.dmg,t:0,s:Math.floor(rnd(999))};S.fires.push(f);thaw(f)}},
 wreath(s){play('throw');const p=S.p,e=closest(p.x,p.y,420),a=e?Math.atan2(e.y-p.y,e.x-p.x):Math.atan2(p.fy,p.fx);
  for(let i=0;i<s.n;i++){const q=a+i*6.283/s.n;S.pr.push({k:'wreath',x:p.x,y:p.y,vx:Math.cos(q)*330,vy:Math.sin(q)*330,l:3,age:0,dmg:s.dmg,r:17*s.area,z:s.area>1.6?1.7:s.area>1.25?1.3:1,left:1e9,h:{}})}},
};
/* who is on screen; and the one of a few of them with the most others around it */
const seen2=()=>S.en.filter(e=>!e.dead&&e.k!=='urn'&&Math.abs(e.x-S.p.x)<vw/2&&Math.abs(e.y-S.p.y)<vh/2);
const thick=(L,r)=>{let b=null,m=-1;for(let i=0;i<9&&L.length;i++){const e=pick(L);let n=0;near(e.x,e.y,r,()=>n++);if(n>m){m=n;b=e}}return b};
const WIND={x:15,y:-6};                          // which way the smoke goes, a second
Object.assign(FIRE,{
 cab(s){const L=seen2();if(!L.length){S.w.cab.t=.6;return}play('cab');const D=Math.hypot(vw,vh)/2+70,first=rnd(6.283);
  for(let i=0;i<s.n;i++){const e=thick(L,80),a=s.lv===6?first+i*6.283/s.n+rnd(.5,-.5):(i%2?Math.PI:0)+rnd(.42,-.42)+(first>Math.PI?Math.PI:0),c=Math.cos(a),n=Math.sin(a);S.cabs.push({x:e.x-c*D,y:e.y-n*D,a,c:Math.floor(rnd(PAINT.length)),l:2*D/560,dmg:s.dmg,r:27*s.area,z:Math.sqrt(s.area),h:{}})}},
 smog(s){play('smog');const L=seen2().filter(e=>off(e,S.p.x,S.p.y)<260);
  for(let i=0;i<s.n;i++){const e=thick(L,70)||{x:S.p.x+rnd(130,-130),y:S.p.y+rnd(110,-110)};S.smog.push({x:e.x,y:e.y,r:14,max:60*s.area,l:(3.6+s.lv*.2)*B.last,t:0,dmg:s.dmg,evo:s.lv===6,s:Math.floor(rnd(999))})}},
 ice(s){const L=seen2().sort((a,b)=>b.hp-a.hp);if(!L.length){S.w.ice.t=.4;return}
  for(let i=0;i<s.n;i++){const e=L[i%L.length];S.ices.push({id:e.id,x:e.x+(i<L.length?0:rnd(40,-40)),y:e.y+(i<L.length?0:rnd(30,-30)),t:-i*.07,dmg:s.dmg,r:26*s.area,z:s.area,evo:s.lv===6})}},
 print(s){play('sheet');const p=S.p,w=S.w.print;w.a=(w.a||rnd(6.283))+(s.lv===6?.31:.4);
  for(let i=0;i<s.n;i++){const q=w.a+i*6.283/s.n;S.pr.push({k:'print',x:p.x,y:p.y,vx:Math.cos(q)*270,vy:Math.sin(q)*270,l:1.05,dmg:s.dmg,r:8*s.area,z:s.area,left:s.lv>=4?2:1,h:{}})}},
});
/* ---- What you carry reacts with what else you carry, so it matters what you put together. MIXES is the whole list: a and b are the two
   (b 0: the ice on the ground), txt is what the book says about it, say is what you hear when it happens.
   Nobody tells you any of it. The first time it happens to you it goes into the book, and until then the book shows ???.
   volt: how hard the water shocks, as a share of the strip, every: how often, daze: for how long, boom: what is left of a cloud goes off at
   once, as times what it does in one breath, wide: how much further than the cloud, gust: how fast the fan takes it along, thick: how much
   faster it chokes then, melt: how much wider than the tea the ice melts, and thaw: seconds until it freezes again.
   head: how hard the snowman's head hits, as a share of his bang, shard: one piece of him, cable: how hard a live cable hits, as a share of the
   strip, slide: how much harder shagai hit on ice, lit: how much harder a burning page hits, stand: seconds an icicle stays up for the laser,
   prism: how far the split light goes, plug: seconds a spark keeps tea live, fat: how big a snowman gets, dazzle: seconds nobody in the smoke can see ---- */
const REACT={volt:.95,every:.42,daze:.22,boom:15,wide:1.35,gust:.62,thick:.2,melt:1.3,thaw:16,head:.85,shard:.34,cable:.9,slide:.6,lit:1.8,stand:4.5,prism:210,plug:2.2,fat:1.7,dazzle:.7};
const MIXES=[
 {k:'live',a:'led',b:'oil',name:'Live puddle',txt:'An LED strip through spilled tea electrifies the whole puddle',say:'The whole puddle is live!'},
 {k:'plug',a:'rod',b:'oil',name:'Do not touch',txt:'A spark that lands in tea keeps the puddle live for a while',say:'Extension lead, meet tea.'},
 {k:'splash',a:'cab',b:'oil',name:'Splash',txt:'A taxi through spilled tea soaks everyone on both sides',say:'The taxi splashed everyone!'},
 {k:'steam',a:'ice',b:'oil',name:'Steam',txt:'An icicle in hot tea makes steam that scalds and blinds',say:'Look out, steam!'},
 {k:'thaw',a:'oil',b:0,name:'Thaw',txt:'Hot tea melts the ice, and nobody slips there. The water conducts too',say:'The ice melts. Nobody slips there now.'},
 {k:'boom',a:'candle',b:'smog',name:'Smoke goes up',txt:'A firework into coal smoke blows the cloud up',say:'The smoke goes up!'},
 {k:'fan',a:'wreath',b:'smog',name:'Fan on',txt:'The case fan blows the smoke at them, and it chokes them faster',say:'The fan takes the smoke along.'},
 {k:'fog',a:'lantern',b:'smog',name:'High beams',txt:'Your torch lights up the smoke, and nobody in it can see',say:'They cannot see a thing!'},
 {k:'paper',a:'candle',b:'print',name:'Burning paper',txt:'Fireworks set the pages on fire, and burning pages light the smoke',say:'The pages are on fire!'},
 {k:'storm',a:'wreath',b:'print',name:'Paper storm',txt:'Pages that a case fan catches fly faster, further and harder',say:'Who is going to pick all that up?'},
 {k:'head',a:'shovel',b:'snowman',name:'Off with his head',txt:'Swing the keyboard at your snowman, and his head flies through everyone',say:'There goes his head!'},
 {k:'shards',a:'candle',b:'snowman',name:'Ice shards',txt:'A firework next to your snowman blows him into flying ice',say:'The snowman is in pieces!'},
 {k:'roll',a:'salt',b:'snowman',name:'Fatter and fatter',txt:'Snowballs stick to your snowman. The bigger he is, the harder he bursts',say:'He keeps getting fatter!'},
 {k:'cable',a:'whip',b:'led',name:'Live cable',txt:'A mouse cable that touches your LED strip shocks everyone it hits',say:'The cable is live!'},
 {k:'shagai',a:'bones',b:0,name:'Ice shagai',txt:'On ice, shagai hit harder and do not use up a bounce',say:'Just like on the river!'},
 {k:'prism',a:'laser',b:'ice',name:'Rainbow',txt:'An icicle splits the laser, and it finds three more',say:'The icicle splits the light!'},
 {k:'micro',a:'disc',b:'rod',name:'Microwave',txt:'Sparks jump onto your CDs, and then the CDs shock people',say:'Never put a CD in the microwave!'},
 {k:'static',a:'wrap',b:'rod',name:'Static',txt:'When the bubble wrap pops, sparks jump to everyone close by',say:'Static!'},
 {k:'siren',a:'bell',b:'cab',name:'The whole street',txt:'Your car alarm sets off the taxis that drive by',say:'Now the taxi is howling too!'},
 {k:'flock',a:'bell',b:'crows',name:'Startled',txt:'The car alarm scares your pigeons right at them',say:'The pigeons got a fright!'},
];
const slick=(x,y)=>{const v=Render.ice(x,y);if(v&&S)for(const m of S.melt)if((x-m.x)**2+(y-m.y)**2<m.r*m.r*.8)return 0;return v};
/* the first time it goes into the book, and you hear the page turn */
const mixesSeen=()=>store('mixed')||{};
function mixed(k,line){
 if(line){const n=mixesSeen();if(!n[k]&&!(S.mixT>S.t)){n[k]=1;store('mixed',n);S.mixT=S.t+3;say(line,2.6)}return}      // what the red ones can do is no secret: they say it once
 if((S.said??={})[k]>S.t)return;S.said[k]=S.t+2;const n=mixesSeen(),c=n[k]||0;if(c)return;
 n[k]=1;store('mixed',n);(S.learnt??=[]).push(k)}
function tellMix(){if(!S.learnt||!S.learnt.length||S.mixT>S.t)return;S.learnt.shift();S.mixT=S.t+3.4;play('page')}
const daze=(e,s)=>{if(!E[e.k].boss&&!E[e.k].still&&!e.dead)e.stun=Math.max(e.stun||0,e.elite?s*.5:s)};
function thaw(f){let n=0;for(const q of[0,.7,1])for(let i=0;i<(q?8:1);i++)if(slick(f.x+Math.cos(i*.785)*f.r*q,f.y+Math.sin(i*.785)*f.r*q)>.3)n++;
 if(n<2)return;if(S.melt.length>=8)S.melt.shift();S.melt.push({x:f.x,y:f.y,r:f.r*REACT.melt,l:REACT.thaw});puff(f.x,f.y-6,['~','o','.',"'"],C.white,14,46,1);mixed('thaw')}
/* is any of your strip lying in this water? */
const inWater=(f,b)=>b.some(q=>!q.out&&(q.x-f.x)**2+(q.y-f.y)**2<(f.r+5)**2);
function live(s,b){
 const all=[...S.fires,...S.melt],on=all.filter(f=>inWater(f,b));if(!on.length)return;
 for(let i=0;i<on.length;i++)for(const f of all)if(!on.includes(f)&&off(f,on[i].x,on[i].y)<f.r+on[i].r)on.push(f);
 for(const f of on){if(!(f.live>0))f.zt=0;f.live=Math.max(f.live||0,.3);f.led=S.t+.6;f.volt=s.dmg*REACT.volt;f.c=s.lv===6?1:0}}
function wet(f,dt){
 if(!(f.live>0))return 0;f.live-=dt;if((f.zt-=dt)>0)return 0;f.zt=REACT.every;let n=0;
 near(f.x,f.y,f.r,e=>{if(E[e.k].still||e.zp>S.t)return;e.zp=S.t+REACT.every*.9;n++;const a=rnd(6.28),r=f.r*rnd(.9,.3);if(n<8)spark1({x:f.x+Math.cos(a)*r,y:f.y+Math.sin(a)*r},e,f.c?1+n%3:0);if(!E[e.k].boss)e.stun=Math.max(e.stun||0,REACT.daze);hurt(e,f.volt*(E[e.k].boss?1:.5),'react')});      // stunned ones take twice as much anyway
 return n}
/* something went off at x,y. Smoke that is only just coming out does not catch yet */
function ignite(x,y,r){for(const f of S.smog)if(!f.fuse&&f.r>f.max*.45&&off(f,x,y)<f.r*.85+r)f.fuse=.04+off(f,x,y)/1400;for(const m of S.men)if(!m.shard&&m.t>.1&&off(m,x,y)<r+(r>8?44:18)){m.shard=1;m.l=Math.min(m.l,.05)}}
function goUp(f){
 f.l=0;const R=f.r*REACT.wide;let n=0;play('boom',f.x);play('burst',f.x);strike(.7);cam.sh=Math.max(cam.sh,f.r>70?12:9);hold=Math.max(hold,.04);buzz('shove');S.bangs.push({x:f.x,y:f.y,t:0,r:R,c:0,big:1},{x:f.x,y:f.y,t:-.07,r:R*.6,c:1});
 puff(f.x,f.y-16,['#','@','%','&'],C.fire,26,R*2.1,.7);puff(f.x,f.y-14,['*','+','.'],C.gold,18,R*2.6,.5);puff(f.x,f.y-26,['~','o','O'],C.stone,14,80,1.3);
 near(f.x,f.y,R,e=>{hurt(e,f.dmg*REACT.boom,'react',300,f.x,f.y);if(e.dead){n++;sent(f,140)}});ignite(f.x,f.y,R);
 if(n>=5){chain(COMBO.pal)}mixed('boom')}
/* the snowman without his head, and what becomes of the rest of him */
function headOff(m){const p=S.p,e=closest(m.x,m.y,330),a=e?Math.atan2(e.y-m.y,e.x-m.x):Math.atan2(m.y-p.y,m.x-p.x);m.off=1;
 S.pr.push({k:'head',as:'react',x:m.x,y:m.y,vx:Math.cos(a)*440,vy:Math.sin(a)*440,l:1.1,dmg:m.dmg*REACT.head,r:14*Math.sqrt(m.r/58),z:Math.sqrt(m.r/58),left:1e9,h:{}});play('urn',m.x);puff(m.x,m.y-30,['*','.','o'],C.white,8,90,.5);mixed('head')}
function shards(m){const n=m.evo?14:10,a=rnd(6.28);for(let i=0;i<n;i++){const q=a+i*6.283/n;S.pr.push({k:'shard',as:'react',x:m.x,y:m.y,vx:Math.cos(q)*360,vy:Math.sin(q)*360,l:.62,dmg:m.dmg*REACT.shard,r:9,left:3,h:{}})}play('drop',m.x);mixed('shards')}
/* the laser finds an icicle that stands in the snow */
function split(b){const c=Math.cos(b.a),n=Math.sin(b.a),p=S.p;for(const q of S.prisms){if(q.n>S.t)continue;const dx=q.x-p.x,dy=q.y-p.y,u=dx*c+dy*n;if(u<10||u>b.len+10||Math.abs(dy*c-dx*n)>b.w+13)continue;
 const to=[];near(q.x,q.y,REACT.prism,e=>{if(!E[e.k].still)to.push(e)});if(!to.length)continue;q.n=S.t+.6;to.sort((a,b)=>off(a,q.x,q.y)-off(b,q.x,q.y));
 for(let i=0;i<Math.min(3,to.length);i++){const e=to[Math.floor(i*to.length/3)];S.beams.push({x:q.x,y:q.y,a:Math.atan2(e.y-q.y,e.x-q.x),len:REACT.prism,dmg:b.dmg*.55,w:8,l:.32,tick:0,spin:0,c:-1,hue:1+i})}play('ting',q.x);mixed('prism')}}
/* a shock that jumps from one to the next few around them */
function jumps(e,dmg,n,r=86){const to=[];near(e.x,e.y,r,o=>{if(o!==e&&!E[o.k].still)to.push(o)});to.sort((a,b)=>off(a,e.x,e.y)-off(b,e.x,e.y));for(const o of to.slice(0,n)){spark1(e,o);hurt(o,dmg,'react');daze(o,.22)}}
const FALL=.44;                                  // seconds an icicle is in the air
/* taxis, smoke and icicles on their way */
function passing(dt){
 for(const c of S.cabs){c.l-=dt;const u=Math.cos(c.a),n=Math.sin(c.a);const v=c.micro?c.v=Math.min(560,c.v+620*dt):560;c.x+=u*v*dt;c.y+=n*v*dt;if(c.dmg)near(c.x,c.y,c.r,e=>{if(c.h[e.id])return;c.h[e.id]=1;hurt(e,c.dmg,c.micro?'kick':'cab',420,c.x-u*30,c.y-n*30)});
  for(const f of[...S.fires,...S.melt]){if(f.wave>S.t||off(f,c.x,c.y)>f.r+c.r*.6)continue;f.wave=S.t+1.2;const d=(f.dmg||0)*1.5+c.dmg*.2;play('glass',f.x);for(const k of[-1,1])for(let i=0;i<9&&fx.length<340;i++){const l=rnd(.7,.4);fx.push({ch:pick(['~','o',"'",'.']),col:f.dmg&&i%2?C.lamp:C.ice,x:f.x,y:f.y-8,vx:-n*k*rnd(230,90)+u*rnd(120),vy:u*k*rnd(200,70)-rnd(60),l,m:l,r:rnd(6.28),z:rnd(15,10)})}near(f.x,f.y,f.r*2.2,e=>{hurt(e,d,'react',190,f.x,f.y);if(!e.dead)e.slow=1.2});mixed('splash')}}S.cabs=S.cabs.filter(c=>c.l>0);
 for(const f of S.smog){f.l-=dt;if(f.lit>0)f.lit-=dt;const fan=f.vx||f.vy;f.x+=(WIND.x+(f.vx||0))*dt;f.y+=(WIND.y+(f.vy||0))*dt;if(fan){const k=Math.exp(-1.5*dt);f.vx*=k;f.vy*=k;if(Math.abs(f.vx)+Math.abs(f.vy)<12)f.vx=f.vy=0}f.r+=(f.max-f.r)*(1-Math.exp(-2.4*dt));if(f.fuse>0&&(f.fuse-=dt)<=0){goUp(f);continue}if((f.t-=dt)<=0){f.t=fan?REACT.thick:.4;near(f.x,f.y,f.r,e=>{hurt(e,f.dmg,'smog');if(f.evo)e.slow=.8})}}S.smog=S.smog.filter(f=>f.l>0);
 for(const f of S.ices){const e=f.t<FALL*.7&&S.en.find(e=>e.id===f.id&&!e.dead);if(e){f.x=e.x;f.y=e.y}if((f.t+=dt)<FALL)continue;f.t=9;play('drop',f.x);if(S.w.laser){if(S.prisms.length>5)S.prisms.shift();S.prisms.push({x:f.x,y:f.y,l:REACT.stand,z:f.z,n:0})}
  for(const q of S.fires)if(!q.cold&&q.dmg&&off(q,f.x,f.y)<q.r+f.r*.6){q.cold=1;q.l=Math.min(q.l,.5);if(S.steam.length>5)S.steam.shift();S.steam.push({x:q.x,y:q.y,r:q.r*.6,max:q.r*1.9,l:2.4,t:0,dmg:f.dmg*.11,s:Math.floor(rnd(999)),h:{}});play('smog',q.x);mixed('steam')}
  puff(f.x,f.y-8,['*',"'",'.','V'],C.ice,f.evo?7:10,110,.5);
  near(f.x,f.y,f.r,e=>{hurt(e,f.dmg*(e.id===f.id?1:.5),'ice',50,f.x,f.y);if(f.evo&&!e.dead&&!E[e.k].still&&!E[e.k].boss)e.stun=Math.max(e.stun||0,e.elite?.35:.8)})}S.ices=S.ices.filter(f=>f.t<9);
 for(const f of S.steam){f.l-=dt;f.x+=WIND.x*.6*dt;f.y+=WIND.y*dt;f.r+=(f.max-f.r)*(1-Math.exp(-4*dt));if((f.t-=dt)<=0){f.t=.4;near(f.x,f.y,f.r,e=>{hurt(e,f.dmg,'react');if(e.dead)return;e.slow=.6;if(!f.h[e.id]){f.h[e.id]=1;daze(e,.6)}})}}S.steam=S.steam.filter(f=>f.l>0);
 for(const q of S.prisms)q.l-=dt;S.prisms=S.prisms.filter(q=>q.l>0);tellMix();
}
/* TRAFFIC. After dark, cars drive along the real streets, on the right. Each has its whole way worked out before it starts: it comes from
   outside the picture, goes past you and is gone again. It runs over whoever stands in the road, the crowd and you alike.
   You see its lights first, then arrows on the road and the horn, if you are where it is going. Your box stops it.
   max: how many at once, every: seconds between two of them, wide: the narrowest kind of street they use, look: how far ahead it steers,
   dmg: what it costs you, crowd: share of an enemy's health, horn: seconds before it gets to you, stop: how long it stands when you stopped it,
   out: how far outside the picture it starts, clear: how far it keeps from a place where you have something to do, beside: the things to do during which there are cars at all. */
const ROAD={max:7,every:[3.4,1.5],from:15,wide:3,speed:[285,215],look:62,long:36,deep:18,dmg:17,crowd:.85,push:900,horn:1.5,stop:2.4,out:150,far:1500,clear:290,near:430,beside:{lost:1,dog:1,wires:1,clock:1,wheels:1,pigeons:1}};
const COATS=[[1,1,1,0],[.92,.93,.95,.55],[.60,.64,.72,.45],[.10,.11,.15,.60],[.16,.20,.34,.46],[.55,.12,.14,.42]];
const turnBy=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
let lanes=null,hornT=0;
/* the streets as points, each knowing the next ones. An end that only just misses another street is joined to it */
function streets(){
 if(lanes)return lanes;const at=new Map(),id=([x,y])=>{const k=x+','+y;let n=at.get(k);if(!n)at.set(k,n={x,y,to:[],h:99});return n};
 for(const r of UB.roads)if(r.c<=ROAD.wide)for(let i=1;i<r.p.length;i++){const a=id(r.p[i-1]),b=id(r.p[i]);if(a===b)continue;a.to.push(b);b.to.push(a);for(const n of[a,b])n.h=Math.min(n.h,UB.half(r.c))}
 const all=[...at.values()];for(const a of all)if(a.to.length===1){let b=null,d=130;for(const o of all)if(o!==a&&o!==a.to[0]){const q=Math.hypot(o.x-a.x,o.y-a.y);if(q<d){d=q;b=o}}if(b&&!b.to.includes(a)){a.to.push(b);b.to.push(a)}}
 lanes=[];for(const a of all)for(const b of a.to)lanes.push([a,b]);return lanes}
const inPicture=(x,y,m)=>Math.abs(x-S.p.x)<vw/2+m&&Math.abs(y-S.p.y)<vh/2+m;
/* one whole way through the street from a to b, as points in the right-hand lane. null if it would appear or end where you can see it */
function wayPast(a,b){
 const next=(f,t)=>{let b=null,m=9;for(const n of t.to){if(n===f)continue;const q=Math.abs(turnBy(Math.atan2(n.y-t.y,n.x-t.x),Math.atan2(t.y-f.y,t.x-f.x)));if(q>1.8)continue;const v=q+rnd(.6);if(v<m){m=v;b=n}}return b},
  on=(f,t,far)=>{const l=[t];for(let i=0;i<50&&inPicture(t.x,t.y,far);i++){const n=next(f,t);if(!n)break;f=t;t=n;l.push(t)}return l};
 const back=on(b,a,ROAD.out+60),to=on(a,b,ROAD.far),nodes=[...back.reverse(),...to],pts=[],stops=busStops(),o=UB.stops[S.stop],shy=S.job||S.early;
 for(let i=1;i<nodes.length;i++){const f=nodes[i-1],t=nodes[i],dx=t.x-f.x,dy=t.y-f.y,l=Math.hypot(dx,dy)||1,h=Math.min(f.h,t.h)*.42,n=Math.max(1,Math.round(l/46));
  for(let k=i>1?1:0;k<=n;k++){const x=f.x+dx*k/n,y=f.y+dy*k/n,side=stops.some(q=>!S.rode[q.i]&&Math.hypot(q.x-x,q.y-y)<210)?-1.2:1;if(shy&&off(o,x,y)<ROAD.clear)return null;pts.push([Math.round(x-dy/l*h*side),Math.round(y+dx/l*h*side)])}}      // round a trolleybus that is standing there
 const seen=q=>inPicture(q[0],q[1],ROAD.out),i=pts.findIndex(seen);if(i<1||seen(pts[pts.length-1]))return null;
 return pts.slice(i-1)}
function carIn(){
 const p=S.p;let way=S.convoy;S.convoy=null;
 if(!way||inPicture(way[0][0],way[0][1],90)){way=null;const l=streets().filter(([a,b])=>{const X=b.x-a.x,Y=b.y-a.y,t=Math.max(0,Math.min(1,((p.x-a.x)*X+(p.y-a.y)*Y)/(X*X+Y*Y)));return Math.hypot(p.x-a.x-t*X,p.y-a.y-t*Y)<ROAD.near});for(let n=0;n<7&&!way&&l.length;n++)way=wayPast(...pick(l))}
 if(!way||way.length<4||S.cars.some(c=>off(c,...way[0])<120))return;
 const[x,y]=way[0],q=way[1];S.cars.push({x,y,a:Math.atan2(q[1]-y,q[0]-x),v:200,top:rnd(...ROAD.speed),i:1,way,c:Math.floor(rnd(COATS.length)),stop:0,hit:0,warn:0,t:0,h:{}});if(Math.random()<.3){S.convoy=way;S.carT=rnd(1.1,.75)}}
function traffic(dt){
 const p=S.p;hornT-=dt;
 if(p.toss>0){p.toss-=dt;p.x+=p.tx*dt;p.y+=p.ty*dt;blockers(p)}
 if(!S.day&&S.t>ROAD.from&&!riding()&&(S.carT-=dt)<=0){S.carT=rnd(...ROAD.every);if(S.cars.length<ROAD.max&&(!S.job||ROAD.beside[doing()]))carIn()}
 for(const c of S.cars){
  c.t+=dt;while(c.i<c.way.length-1&&off(c,...c.way[c.i])<ROAD.look)c.i++;const q=c.way[c.i],da=turnBy(Math.atan2(q[1]-c.y,q[0]-c.x),c.a);c.a+=Math.max(-3.4*dt,Math.min(3.4*dt,da));
  const u=Math.cos(c.a),n=Math.sin(c.a),rel=o=>{const x=o.x-c.x,y=o.y-c.y;return[x*u+y*n,y*u-x*n]};
  let top=c.top*Math.max(.4,Math.cos(da));for(const o of[...S.cars,...S.en.filter(e=>e.k==='micro'&&!e.dead)]){if(o===c)continue;const[l,w]=rel(o);if(l>0&&l<c.v*.4+82&&Math.abs(w)<30&&(o.a===undefined||o.k||Math.abs(turnBy(o.a,c.a))<1.2))top=Math.min(top,Math.max(0,(o.k?0:o.v)-20))}
  if(c.stop>0){c.stop-=dt;top=0}c.v+=Math.max(-820*dt,Math.min(240*dt,top-c.v));c.x+=u*c.v*dt;c.y+=n*c.v*dt;
  if(inPicture(c.x,c.y,20))c.been=1;if((c.been?!inPicture(c.x,c.y,ROAD.out+20):c.t>14||off(c,p.x,p.y)>2200)||(c.i===c.way.length-1&&off(c,...q)<40))c.gone=1;
  if(c.v>70)near(c.x,c.y,ROAD.long,e=>{if(e.k==='micro'||c.h[e.id]>S.t)return;const[l,w]=rel(e);if(Math.abs(w)>ROAD.deep+e.r)return;c.h[e.id]=S.t+1.5;bash(e,ROAD.crowd,ROAD.push,c.x-u*30+n*(w>0?18:-18),c.y-n*30-u*(w>0?18:-18),'road');if(E[e.k].still)return;if(inPicture(e.x,e.y,0)){play('urn',e.x);puff(e.x,e.y-10,['*','#','.',"'"],C.ice,6,120,.4)}});
  for(const f of S.pals){if(f.down||f.lost)continue;const[l,w]=rel(f);if(l>-30&&l<c.v*.4+44&&Math.abs(w)<30){const s=(w<0?-1:1)*170*dt;f.x-=n*s;f.y+=u*s}}       // they hear it coming
  const[l,w]=rel(p),on=l>-24&&l<ROAD.long+9&&Math.abs(w)<ROAD.deep+7;c.warn-=dt;if(S.warm||p.sunk>0)continue;
  if(l>0&&l<c.v*ROAD.horn&&Math.abs(w)<31&&c.v>70&&!(c.hit>S.t)){c.warn=.18;if(hornT<=0){hornT=1.7;play('taxi',c.x)}if(!S.carTip){S.carTip=1;const k=store('cars')||0;store('cars',k+1);if(k<3)tip('cars','Cars at night do not stop.\nGet off the road, or stop one with the box.',3.2)}}
  if(c.v>120&&!(c.hit>S.t)&&Math.abs(l)<ROAD.long&&Math.abs(w)<ROAD.deep+COMBO.graze)c.shy=1;else if(c.shy&&l<-ROAD.long){c.shy=0;if(!(c.hit>S.t)&&!c.past){c.past=1;brushed()}}
  if(!on)continue;const s=w<0?-1:1;
  if(c.v<=70){if(Math.abs(w)<ROAD.deep+7){const m=(ROAD.deep+7-Math.abs(w))*s;p.x-=n*m*.5;p.y+=u*m*.5;blockers(p)}continue}
  if(c.hit>S.t)continue;
  if(p.guard>0||riding()){c.hit=S.t+ROAD.stop+1.2;c.stop=ROAD.stop;c.v=0;if(!riding())clash(c.x+u*30,c.y+n*30,true);play('smash',c.x);play('klid',c.x);cam.sh=Math.max(cam.sh,8);puff(c.x+u*34,c.y+n*30-8,['#','=','*','o','~'],C.steel,24,170,.7);near(p.x,p.y,120,e=>hurt(e,14+age()*.12,'shove',PARRY.push*1.3*Math.sqrt(E[e.k].m),c.x,c.y));continue}
  c.hit=S.t+1.6;c.v*=.35;p.toss=.26;p.tx=(u*.55-n*s*.9)*520;p.ty=(n*.55+u*s*.9)*520;if(!(p.inv>0)){wound(ROAD.dmg*HARDER.dmg(tough()),'ride');play('klid',c.x);cam.sh=Math.max(cam.sh,9);if(S.phase!=='play')return}
 }
 S.cars=S.cars.filter(c=>!c.gone)}
function drawTraffic(t){const R=Render,p=S.p;
 for(const c of S.cars){const u=Math.cos(c.a),n=Math.sin(c.a);if(c.warn>0){const l=(p.x-c.x)*u+(p.y-c.y)*n;for(let i=0;i<9;i++){const d=l-250+i*32+(nomove?0:t*120%32);if(d>46&&d<l+20)R.mark(ch('>'),c.x+u*d,c.y+n*d+4,30,c.a,C.blood,.95,1,1.3)}}
  if(!inPicture(c.x,c.y,260))continue;
  R.figure('ride',c.x,c.y+8,{yaw:c.a,scale:1.15,seed:.3,sort:inFront(c.x,c.y)+3,tint:COATS[c.c]});for(let i=0;i<5;i++)R.light(c.x+u*(42+i*44),c.y+8+n*(36+i*40),32+i*17,C.lamp,.78-.12*i);
  for(const s of[-1,1])R.halo(c.x+u*33-n*s*9,c.y-7+n*20+u*s*7,13,C.lamp,.75);R.halo(c.x-u*34,c.y-8-n*18,c.stop>0?17:11,C.blood,c.stop>0?.9:.45);
  if(c.stop>0){R.text('!',c.x,c.y-58,30,C.lamp);if(!nomove)R.char(ch('~'),c.x+u*26+Math.sin(t*6)*4,c.y-26-(t*30%22),19,0,C.stone,.6,1)}}}
function drawPassing(t){const R=Render;drawTraffic(t);
 for(const f of S.smog){const a=Math.min(1,f.l*1.2)*(f.evo?.30:.42),g=15,n=Math.ceil(f.r/g);R.light(f.x,f.y,f.r*1.25,[0,0,0],0,.26*a);if(f.lit>0){R.halo(f.x,f.y-14,f.r*.95,C.white,.16*Math.min(1,f.lit*3));R.light(f.x,f.y,f.r*1.2,C.white,.4*Math.min(1,f.lit*3))}
  for(let j=-n;j<=n;j++)for(let i=-n;i<=n;i++){const d=Math.hypot(i*g,j*g)/f.r;if(d>1)continue;const h=hash(i,j,f.s);if(h<.3+d*d*.4)continue;const u=t*(.5+h)+h*9,x=f.x+i*g+Math.sin(u)*6,y=f.y-14+j*(g-1)+Math.cos(u*.8)*5,k=Math.min(1,Math.max(0,Math.hypot(x-S.p.x,y-S.p.y+14)/52-.35));   // thinner around you, so you can still see yourself
   if(k>0)R.char(ch(h>.86?'@':h>.7?'%':h>.5?'o':'~'),x,y,17+h*9,Math.sin(u*.6)*.5,f.fuse>0?C.fire:f.lit>0&&h>.55?C.bone:h>.72?C.stone:h>.5?SMOKE[0]:SMOKE[1],a*k*(1-d*.5)*(.6+.4*h))}}
 for(const f of S.steam){const a=Math.min(1,f.l*1.1)*.5,g=17,n=Math.ceil(f.r/g);R.halo(f.x,f.y-12,f.r*.8,C.white,.10*a);for(let j=-n;j<=n;j++)for(let i=-n;i<=n;i++){const d=Math.hypot(i*g,j*g)/f.r,h=hash(i,j,f.s);if(d>1||h<.45)continue;const u=(t*.9+h*3)%1;R.char(ch(h>.8?'S':'~'),f.x+i*g+Math.sin(t*2+h*9)*4,f.y-6+j*(g-2)-u*20,14+h*8,(h-.7)*1.2,h>.7?C.white:C.ice,a*(1-d*.6)*Math.sin(u*3.14),4)}}
 for(const q of S.prisms){const a=Math.min(1,q.l*2),c=DISCO[Math.floor(t*3)%3];R.light(q.x,q.y+2,18*q.z,[0,0,0],0,.3*a);for(let i=0;i<3;i++)R.char(ch(i===2?'^':'|'),q.x,q.y-5-i*9*q.z,(i===2?19:17)*q.z,0,i%2?C.white:C.ice,.95*a,2);R.halo(q.x,q.y-12,13*q.z,q.n>S.t?C.white:c,(q.n>S.t?.7:.28)*a)}
 for(const f of S.ices){if(f.t<0)continue;const q=Math.min(1,f.t/FALL),z=(1-q*q)*190;R.light(f.x,f.y+2,f.r*(1.2-.5*q),[0,0,0],0,.2+.4*q);for(let i=0;i<4;i++)R.char(ch(i===3?'V':i?'|':'"'),f.x,f.y-10-z-(3-i)*10*f.z,(i===3?21:19-i)*f.z,0,i%2?C.white:C.ice,.95,1);R.halo(f.x,f.y-14-z,14*f.z,C.ice,.45)}
 for(const c of S.cabs){const u=Math.cos(c.a),n=Math.sin(c.a);R.figure(c.micro?'micro':'ride',c.x,c.y+(c.micro?0:8),{yaw:c.a,scale:c.z*(c.micro?1.24:1.15),seed:.3,sort:3,tint:hue(PAINT,c.c||0)});R.light(c.x+u*76,c.y+n*56,92*c.z,C.lamp,.5);R.halo(c.x+u*34,c.y-9+n*18,15,C.lamp,.6);for(let i=0;i<5;i++)R.char(ch('='),c.x-u*(46+i*15),c.y-6-n*(34+i*12)+(i%2?6:-6),17,c.a,i%2?C.blood:C.bone,.6-i*.11,1)}
}
function crowAt(i,n,s,w){const ring=s.lv===6&&i%2,a=w.a*(ring?-1:1)+i/n*6.283,r=82*s.area*(ring?.62:1);return[S.p.x+Math.cos(a)*r,S.p.y+Math.sin(a)*r*.92]}
const stats=k=>{const d=W[k],lv=S.w[k].lv,i=lv-1;return{dmg:d.dmg[i]*B.might,area:d.area[i]*B.area,n:(d.n?d.n[i]:1)+(d.extra?B.extra:0)+(THROWN.includes(k)?B.more:0),lv}};
function tools(dt){
 for(const k in S.w){
  const w=S.w[k],s=stats(k);w.t-=dt;
  if(k==='crows'){
   w.a=(w.a||0)+dt*2.7;
   if(s.lv<6&&w.t<=0){w.on=!w.on;if(w.on)play('crows');w.t=w.on?4.5*B.last:W.crows.cd[s.lv-1]*B.cool}
   if((w.on||s.lv===6)&&!(w.gone>S.t))for(let i=0;i<s.n;i++){const [x,y]=crowAt(i,s.n,s,w);near(x,y,11,e=>{if(e.hc<S.t){e.hc=S.t+.42;hurt(e,s.dmg,'crows',90)}})}
  }else if(k==='led'){                          // it lies where you walked
   const p=S.p,b=S.strip,z=b[b.length-1],g=z?Math.hypot(p.x-z.x,p.y-z.y):99;
   if(g>12){b.push({x:p.x,y:p.y+3,a:Math.atan2(p.fy,p.fx),l:W.led.secs[s.lv-1]*B.last,m:W.led.secs[s.lv-1]*B.last,i:(z?z.i:0)+(g>60?90:1)});closed(s,b)}
   if(w.t<=0){w.t=.12;for(const q of b)near(q.x,q.y,13*s.area,e=>{if(e.lc>S.t||E[e.k].still)return;e.lc=S.t+W.led.cd[s.lv-1]*B.cool;shocked(s,q,e)});live(s,b);if(s.lv===6)embers(s)}
  }else if(k==='wrap'){                         // layers grow back one at a time
   w.n||=0;if(w.n>=s.n)w.t=W.wrap.cd[s.lv-1]*B.cool;else if(w.t<=0){w.n++;w.t=W.wrap.cd[s.lv-1]*B.cool;puff(S.p.x,S.p.y-14,['o'],C.ice,8,40,.5)}
  }else if(w.t<=0){w.t=W[k].cd[s.lv-1]*B.cool;FIRE[k](s)}
 }
}

/* ---- A boss comes: the street stops, the picture goes over to them and their name comes up. The block button goes on at once.
   cue: who it is, and how long it has been going on, in real seconds. Nothing moves until it is over. ---- */
const ENTER={secs:2.2,over:.34,skip:.45,zoom:1.45};let cue=null;
function entrance(e){
 const d=E[e.k];cue={e,t:0,on:0};play(e.k);cam.sh=8;strike(.5);
 $('intro').innerHTML=`<div><b>${esc(T(d.boss))}</b><span>${esc(T(d.line))}</span></div>`;
}
function endCue(){cue=null;const e=$('intro');e.hidden=true;e.classList.remove('on');$('hud').classList.remove('cut')}
function showCue(dt){
 const e=$('intro');if(!cue.on){cue.on=1;e.hidden=false;$('hud').classList.add('cut');requestAnimationFrame(()=>e.classList.add('on'))}
 cue.t+=dt;cue.e.a+=dt;if(cue.t>=ENTER.secs)endCue()}
/* how far the picture has gone over to them, 0 to 1 */
const looking=()=>{if(!cue||!cue.on)return 0;if(nomove)return 1;const k=Math.max(0,Math.min(1,cue.t/ENTER.over,(ENTER.secs-cue.t)/ENTER.over));return k*k*(3-2*k)};
/* slow motion, for the big hits. secs are real ones; to: how fast everything still goes */
let tempo=1,slowFor=0;const slowly=(secs,to=.25)=>{if(secs<1&&karaoke())return;          // the song does not wait
 slowFor=Math.max(slowFor,secs);tempo=Math.min(tempo,to)};
const pace1=dt=>{if(slowFor>0)slowFor-=dt;else if(tempo<1){tempo+=(1-tempo)*(1-Math.exp(-9*dt));if(tempo>.985)tempo=1}};

/* ---- Once in every wave a friend does something big. They take turns: Monitor's screen, then every key on the keyboard. ---- */
const HELP={stun:4,boss:1.3,ring:340,secs:.55,share:.45,push:430},ROWS='QWERTYUIOPASDFGHJKLZXCVBNM';
const well=f=>!!f&&!f.down&&!f.lost,helper=()=>well(S.pals[S.turn])?S.pals[S.turn]:S.pals.find(well)||null;
function helpOut(){
 if(!S||mode!=='play'||S.phase!=='play'||S.warm||cue||(S.bus&&S.bus.st==='end'))return;
 if(!S.move){if(!(S.nope>S.t)){S.nope=S.t+3;play('block');say('They need a rest until the next wave.',1.4)}return}
 const f=helper();if(!f){say('Nobody is standing. Go and help them up.',1.8);return}
 const i=S.pals.indexOf(f),o=riding()?S.p:f;S.move=0;S.turn=1-i;store('helped',1);chain(COMBO.pal);cam.sh=Math.max(cam.sh,8);buzz('shove');regrid();
 if(i){S.burst={x:o.x,y:o.y,t:0,h:{}};play('type');return}
 S.glare={x:o.x,y:o.y-22,t:0};strike(1.3);play('glare');for(const s of S.shots)puff(s.x,s.y-10,['*','.'],C.white,3,60,.4);S.shots=[];
 for(const e of S.en){const d=E[e.k];if(e.dead||d.still||(!S.bus&&(Math.abs(e.x-S.p.x)>vw/2+20||Math.abs(e.y-S.p.y)>vh/2+20)))continue;if(e.st){if(e.st!=='sit'&&e.st!=='fly')e.stun=Math.max(e.stun||0,d.boss?1.6:3);continue}
  if(e.life!==undefined){hurt(e,e.max,'pals',60);continue}e.stun=Math.max(e.stun||0,d.boss?HELP.boss:HELP.stun);e.strike=e.warn=e.ai=0}
}
/* the letters fly out in a ring, and whoever they pass gets thrown back, once */
function helping(dt){
 if(S.glare&&(S.glare.t+=dt)>1.1)S.glare=null;const b=S.burst;if(!b)return;const u=Math.min(1,(b.t+=dt)/HELP.secs),r=HELP.ring*(1-(1-u)**2);
 near(b.x,b.y,r,e=>{if(b.h[e.id])return;b.h[e.id]=1;if(e.st){if(e.st!=='sit'&&e.st!=='fly')tap(e,2,Math.atan2(e.y-b.y,e.x-b.x),340)}else bash(e,HELP.share,HELP.push,b.x,b.y,'pals')});if(b.t>HELP.secs+.25)S.burst=null}

/* ---- Things lying about that slide when you walk into them, and further on the ice. drag: how quickly they slow down, share: how much of
   somebody's health they take, back: how well they come off a wall, last: how many people they knock over before they fall apart.
   big and boss: how much more of their health it takes from a red one and from a boss, grow: every one it runs into makes it hit harder,
   nice: from this many on each one leaves notes that fly to you. At strike and at ten what you kicked gives you something ---- */
const KICK={max:6,every:2.2,strike:5,ten:10,nice:3,grow:.07,big:2.6,boss:2.4,heal:10,rest:45,
 k:{kbin:{r:15,v:480,drag:1.05,share:1.15,push:620,back:.5,last:99},ktyre:{r:15,v:530,drag:.5,share:.85,push:480,back:.9,last:99,seek:1},klid:{r:14,v:560,drag:.42,share:1.25,push:640,back:.9,last:99,seek:1},kice:{r:16,v:500,drag:.36,share:.95,push:560,back:0,last:12,cold:1}}};
const LITTER=['kbin','ktyre','kice'];           // what lies about by itself; the lids come from the thief
function kick(o,a,hard=1){
 const d=KICK.k[o.k];let best=-9,to=a;for(const q of[0,.14,-.14,.28,-.28,.42,-.42]){let n=-Math.abs(q)*2.5;ray(o.x,o.y,a+q,330,18,e=>{if(!E[e.k].still)n+=E[e.k].boss?3:1});for(const r of[40,80,120])if(UB.inside(o.x+Math.cos(a+q)*r,o.y+Math.sin(a+q)*r,10))n-=2;if(n>best){best=n;to=a+q}}      // it goes where most of them are and no wall is, if that is nearly where you kicked it
 o.vx=Math.cos(to)*d.v*hard;o.vy=Math.sin(to)*d.v*hard;o.h={};o.n=0;o.go=1;o.a0=0;play(o.k,o.x);play('swing',o.x);cam.sh=Math.max(cam.sh,4);S.clash.push({x:o.x-Math.cos(to)*8,y:o.y-Math.sin(to)*8,t:0,clean:hard>1.3});puff(o.x,o.y,['.',"'",'*'],C.ice,16,120,.5);store('kicked')||store('kicked',1);
}
/* five with one kick, and ten. The bin had something in it, the tyre goes for the next lot, the ice takes everybody with it */
function bowled(o,d){
 const p=S.p,ten=o.n===KICK.ten;play('level');cam.sh=Math.max(cam.sh,ten?13:10);buzz('shove');S.bangs.push({x:o.x,y:o.y,t:0,r:ten?120:86,c:ten?1:0,big:ten?1:0});puff(o.x,o.y-20,['*','+','.','x'],C.gold,ten?46:26,ten?300:220,.8);points('foes',POINTS.strike*(ten?2:1),o.x,o.y-40);
 if(ten){slowly(.55,.25);strike(.8);if(S.t>=S.tenT){S.tenT=S.t+KICK.rest;shine(o.x,o.y)}return}
 slowly(.42,.3);p.hp=Math.min(B.maxhp,p.hp+KICK.heal);puff(p.x,p.y-20,['+'],C.lamp,8,46,.8);
 if(o.k==='kbin'){let q=rnd(Object.values(PILE).reduce((n,i)=>n+i.odds,0));S.items.push({k:Object.keys(PILE).find(k=>(q-=PILE[k].odds)<0)||'soup',x:o.x,y:o.y})}
 else if(d.seek)seek(o,560);else o.wide=1}
/* the tyre looks for somebody else to run into */
function seek(o,v){let t=null,m=300;for(const e of S.en){if(e.dead||E[e.k].still||o.h[e.id])continue;const q=off(e,o.x,o.y);if(q<m&&q>12&&!UB.inside((e.x+o.x)/2,(e.y+o.y)/2,10)){m=q;t=e}}if(!t)return false;const a=Math.atan2(t.y-o.y,t.x-o.x);o.vx=Math.cos(a)*v;o.vy=Math.sin(a)*v;return true}
function shatter(o){
 o.gone=1;play('smash',o.x);cam.sh=Math.max(cam.sh,5);puff(o.x,o.y-10,['*','#','+',"'",'%'],C.ice,30,190,.8);const r=o.wide?150:96;S.bangs.push({x:o.x,y:o.y,t:0,r,c:2,big:o.wide});if(o.wide)puff(o.x,o.y-10,['*','/','\\','+'],C.white,34,280,.9);
 near(o.x,o.y,r,e=>{if(E[e.k].still||e.dead)return;hurt(e,e.max*(E[e.k].boss?.01:e.elite?.12:o.wide?.6:.35),'kick',160,o.x,o.y);if(!e.dead)e.stun=Math.max(e.stun||0,E[e.k].boss?.8:2)})}
function kicks(dt){
 const p=S.p;if((S.kickT-=dt)<=0){S.kickT=KICK.every;if(S.kicks.length<KICK.max&&!S.warm){const[x,y]=edge(50);if(!UB.inside(x,y,22)){const o={k:pick(LITTER),x,y,vx:0,vy:0,a:0,n:0,h:{},go:0};blockers(o);S.kicks.push(o)}}}
 for(const o of S.kicks){
  const d=KICK.k[o.k];let v=Math.hypot(o.vx,o.vy);
  if(v<150&&!S.warm)for(const w of S.duo&&well(S.pals[0])?[p,S.pals[0]]:[p]){
   const q=off(o,w.x,w.y),two=w!==p;if(w.guard>0&&q<d.r+38){kick(o,w.aim,1.45);break}
   if(q<d.r+10&&(two?w.w!==w.w0:Math.hypot(p.vx,p.vy)>30)){const h=two?w.a:Math.atan2(p.vy,p.vx),n=Math.atan2(o.y-w.y,o.x-w.x);if(Math.cos(n-h)>-.2){kick(o,h+Math.atan2(Math.sin(n-h),Math.cos(n-h))*.35,two?1:1+Math.min(.5,Math.max(0,Math.hypot(p.vx,p.vy)/PLAYER.speed-1)*.5));break}}}
  v=Math.hypot(o.vx,o.vy);if(!o.go){if(Math.abs(o.x-p.x)>vw*.9||Math.abs(o.y-p.y)>vh)o.gone=1;continue}
  const icy=slick(o.x,o.y),f=Math.exp(-d.drag*(1-.8*icy)*dt),nx=o.x+o.vx*dt,ny=o.y+o.vy*dt;let wall=0;o.vx*=f;o.vy*=f;o.a+=Math.hypot(o.vx,o.vy)*dt/60*(o.vx<0?-1:1);
  if(UB.inside(nx,o.y,d.r*.7)){o.vx*=-d.back;wall=1}else o.x=nx;if(UB.inside(o.x,ny,d.r*.7)){o.vy*=-d.back;wall=1}else o.y=ny;
  if(wall){if(d.cold&&v>120){shatter(o);continue}if(v>90){play(o.k,o.x);cam.sh=Math.max(cam.sh,3);puff(o.x,o.y-8,['*','.'],C.bone,9,100,.4)}o.h={};if(d.seek&&v>150)seek(o,v*.94)}
  if(v>260&&(o.a0+=dt)>.03&&fx.length<360){o.a0=0;fx.push({ch:d.cold?'*':o.n>=KICK.strike?'#':"'",col:d.cold?C.ice:o.n>=KICK.strike?C.fire:o.n>1?C.gold:C.bone,x:o.x+rnd(8,-8),y:o.y-8+rnd(8,-8),vx:-o.vx*.12+rnd(30,-30),vy:-o.vy*.12-rnd(40),l:.45,m:.45,r:rnd(6),z:rnd(18,11)})}
  if(v>80)near(o.x,o.y,d.r,e=>{
   if(o.h[e.id]||o.gone)return;o.h[e.id]=1;const s=E[e.k];if(s.still){hurt(e,999,'kick');return}chain(COMBO.hit);
   if(!o.n){hold=Math.max(hold,.05);buzz('ding')}o.n++;const hit=d.share*Math.max(.7,Math.min(1.3,v/d.v))*(1+KICK.grow*Math.min(12,o.n-1))*(s.boss?KICK.boss:e.elite?KICK.big:1);
   bash(e,hit,d.push,o.x-o.vx*.05,o.y-o.vy*.05,'kick');if(e.dead)sent(o,150);play(o.n%2?'punch':'bones',e.x);cam.sh=Math.max(cam.sh,4+Math.min(4,o.n*.5));puff(e.x,e.y-14,['*','#','.','+'],o.n>=KICK.strike?C.fire:C.lamp,7+Math.min(8,o.n),130,.45);
   if(o.n>=KICK.nice)S.gems.push({x:e.x,y:e.y,v:1+Math.floor(o.n/3),on:true});
   if(!e.dead)e.stun=Math.max(e.stun||0,s.boss?.7:d.cold?1.8:.6);if(s.boss||e.elite){o.vx*=-.4;o.vy*=-.4}else{o.vx*=.97;o.vy*=.97}
   if(o.n===KICK.strike||o.n===KICK.ten)bowled(o,d);
   if(o.n>=d.last)shatter(o)});
  if(v<24){o.vx=o.vy=o.go=0;if(d.cold&&o.n)shatter(o)}
 }
 S.kicks=S.kicks.filter(o=>!o.gone);if(S.duo)S.pals[0].w0=S.pals[0].w;
}

/* ---- The trolleybus. It stands somewhere on the way; you pay at the door and it takes you two stops. Everybody on it gets up.
   Inside there is no room to swing anything on a cable, so what you carry stays in the box: the block button hits, the third hit throws, and
   hitting somebody who is just about to hit you (an exclamation mark) stuns them. The street outside waits: S.t stands still.
   on: which part of each walk has one, at: how far along it if not at the beginning. L, up, low, wall: half its length, how far up and down the aisle you can go, and where the far wall is.
   x and y of everybody inside go along with the bus, down Peace Avenue; whoever leaves through a window does not. ---- */
const BUS={on:{home:[1,4],gandan:[1],square:[1],granny:[0],third:[1]},at:{granny:.6},fare:{min:300,at:.5},pay:1.1,near:46,
 L:320,up:-24,low:32,wall:-44,speed:235,zoom:1.5,from:11400,to:-5400,late:200,doors:[2,7],pieces:10,rounds:4,
 reach:64,every:.23,miss:.36,chain:1,wind:.5,early:.08,fumble:.34,hp:3};
/* The conductor. With her bag up a hit does nothing but push you back, and after patience of them she hits at once. The bag is down while she
   throws tickets, when she has missed, when a hit of hers was sent back, and when somebody was thrown at her.
   late: only this many seconds before she strikes can you hit back, winds: how long she takes, never the same twice, again: the second one
   when she does two, fine: that one cannot be sent back, only stepped aside from, open and stun: how long the bag stays down, cap: the share
   of her health she loses before she shakes you off, bag and sore: how long your arm hurts after hitting the bag, and how much longer each time
   if you go on doing it, take: what a fine costs, as a share of what a khuushuur does */
const COND={hp:24,more:14,late:.38,winds:[.7,.95,1.3],again:.55,fine:1.1,toss:.85,open:1.15,stun:1.15,cap:.165,near:215,take:1.5,patience:3,bag:.48,sore:.2};
const NEON=[rgb('#ff3fa4'),rgb('#35d6ff'),rgb('#ffb23d'),rgb('#7a5cff')],TUBE=rgb('#d9fbff');
const fare=()=>price(BUS.fare);
/* ---- The karaoke. One warm doorway on every walk is one: you go in to warm up, and the older brothers do not let you out until you have sung.
   It is the fight from the trolleybus in a room that stands still, only here everything keeps time. S.bus.beat counts the beats of the song that
   is playing (js/sound.js knows where it is); whatever somebody starts lands on a beat, and a hit of yours on the beat counts double.
   on: which part of each walk can have one, from: not this close to the start, L and low: half its length and how far down you can go,
   doors, tv: which pieces of the wall are the door and the screen, near and thumb: how many seconds off the beat still count, off: how much
   the oldest brother feels of a hit that is not on it, lag: how long after the beat they really hit, so that you can hit on it, wave: how far
   a hit on the beat shakes the others, line: how much health four beats in a row are worth, pay: what the machine pays for a hundred points, as a share of what a khuushuur costs ---- */
const KAR={on:{home:[3,0],gandan:[0],square:[0,2],granny:[1],third:[2,3,0]},from:900,L:256,low:38,pieces:8,doors:[7],tv:[3,4],late:170,rounds:3,near:.125,thumb:.16,off:.3,lag:.11,wave:86,heal:7,wait:4.2,pay:7,hp:84,more:44,cap:.3,free:.3,line:5};
const BPS=Sound.STAGE.bpm*Sound.STAGE.rate/60,karaoke=()=>!!S&&!!S.bus&&S.bus.kind==='song';
/* the room you are in: the trolleybus is as long as it always was */
const LEN=()=>S.bus.L||BUS.L,LOW=()=>S.bus.low||BUS.low,PIECES=()=>karaoke()?KAR.pieces:BUS.pieces,GATES=()=>karaoke()?KAR.doors:BUS.doors;
/* the count goes on by itself and leans on the song, so it is right even without sound */
function count(b,dt){const was=Math.floor(b.beat);b.beat+=dt*BPS;const a=Sound.beat();if(a!==null){let d=a-b.beat;const m=b.st==='go'?4:1;d-=m*Math.round(d/m);b.beat+=d*Math.min(1,dt*7)}b.tick=Math.floor(b.beat)>was?1:0}
const inTime=()=>{const q=S.bus.beat;return Math.abs(q-Math.round(q))/BPS<=(thumbs()?KAR.thumb:KAR.near)};
/* whatever they start in here ends just after a beat */
const onTime=e=>{const b=S.bus;if(b.kind!=='song')return;e.due=Math.max(Math.floor(b.beat+.3)+1,Math.round(b.beat+e.w*BPS));e.w=(e.due-b.beat)/BPS+KAR.lag};
/* you hit somebody: how much it counts. A beat counts once */
function sung(o,t){
 const b=S.bus;if(b.kind!=='song')return 1;const m=Math.round(b.beat);b.hits++;
 if(!inTime()||o.beat===m){b.row=0;if(t.k!=='singer'||t.stun>0)return 1;if(!b.told){b.told=1;tip('beat','He only feels the beat.\nHit when the ring at your feet closes.',3.2)}play('block',t.x);return KAR.off}
 o.beat=m;o.lit=.3;b.good++;b.row++;b.sung=[...b.sung.slice(-7),m];play('ting',o.x);nums.push({s:'x2',x:t.x+rnd(8,-8),y:t.y-52,l:.8,pts:1});if(b.row%4===0){S.p.hp=Math.min(B.maxhp,S.p.hp+KAR.line);play('soup',o.x);puff(S.p.x,S.p.y-26,['+','d','b','+'],C.gold,10,60,.8)}
 for(const e of stood())if(e!==t&&!E[e.k].boss&&e.st==='come'&&off(e,o.x,o.y)<KAR.wave){e.reel=Math.max(e.reel||0,.5);e.kx+=(e.x<o.x?-1:1)*130}
 return 2}
/* the machine's points, out of a hundred. Nobody hits every beat, and nobody hits none */
const marks100=b=>Math.max(1,Math.min(100,Math.round((b.good/Math.max(1,b.hits)-.12)/.8*100)));
/* where they stand on this walk: on the road nearest to the way, early in that part of it, and where they let you out */
let parked=null,standsOf='';
function busStops(){
 if(standsOf===UB.route)return parked;standsOf=UB.route;const want=BUS.at[UB.route]||.22;
 return parked=BUS.on[UB.route].map(i=>{
  const w=UB.way(i),at=[0];for(let j=1;j<w.length;j++)at.push(at[j-1]+Math.hypot(w[j][0]-w[j-1][0],w[j][1]-w[j-1][1]));const L=at[at.length-1];let b=null,m=1e9,to=null,far=1e9;
  for(let j=1;j<w.length-1;j++){const u=at[j]/L,[x,y]=w[j],z=Math.abs(u-.86);if(u>.6&&z<far&&!UB.inside(x,y,22)&&UB.reach(x,y)){far=z;to=[x,y]}
   if(at[j]<600||u>want+.23)continue;const n=UB.onto(x,y,5);if(!n||n.d>170)continue;const s=n.d+230*Math.abs(Math.sin(n.a))+260*Math.abs(u-want);if(s<m){m=s;b={i,x:n.x,y:n.y,a:n.a,c:n.c,wx:x,wy:y}}}
  if(!b||!to)return null;
  let a=b.a;if(Math.cos(a)<0)a+=Math.PI;const c=Math.cos(a),n=Math.sin(a),s=(b.wx-b.x)*-n+(b.wy-b.y)*c<0?-1:1,o=UB.half(b.c)*.42;       // at the side of the road you come along, with the door towards you
  const side=Math.abs(c)>.75?1:s,x=b.x-n*s*o,y=b.y+c*s*o;return{i,x,y,a,c,n,dx:x-n*side*40+c*20,dy:y+c*side*36+n*20,to}}).filter(Boolean)}
/* you cannot walk through it */
function bodywork(o,b){const x=o.x-b.x,y=o.y-b.y,u=x*b.c+y*b.n,v=-x*b.n+y*b.c,a=78-Math.abs(u),e=24-Math.abs(v);if(a<=0||e<=0)return;if(e<a){const q=(v<0?-1:1)*e;o.x-=b.n*q;o.y+=b.c*q}else{const q=(u<0?-1:1)*a;o.x+=b.c*q;o.y+=b.n*q}}
/* the trolleybus takes you to the next stop, so never past one that is not finished. -1: not yet, 1: get on, 0: no longer */
const letOn=b=>S.stop<b.i?-1:S.stop>b.i||S.job||S.early?0:1;
let paying=0,stoodX=0,stoodY=0;
function stand(p,dt){
 const still=Math.hypot(p.x-stoodX,p.y-stoodY)<40*dt;stoodX=p.x;stoodY=p.y;let at=null;for(const b of busStops()){if(S.rode[b.i]||off(b,p.x,p.y)>700)continue;bodywork(p,b);if(S.duo)bodywork(S.pals[0],b);if(Math.hypot(p.x-b.dx,p.y-b.dy)<BUS.near)at=b}
 if(!at||riding()||S.warm||S.box||S.t<0||!letOn(at)){paying=0;return}
 const f=fare(),no=letOn(at)<0?T('First finish at {}.\nThen the driver opens the doors.',T(UB.stops[S.stop].n)):S.dark>0?'No electricity, no trolleybus.':S.en.some(e=>E[e.k].boss&&!e.dead)?'The driver sees who is behind you\nand keeps the doors shut.':S.cash<f?T('The trolleybus is {}. You have {}.',tug(f),tug(S.cash)):'';
 if(no){paying=0;if(!(S.shutT>S.t)){S.shutT=S.t+7;say(no,2.4);play('block')}return}
 if(!still){paying=Math.max(0,paying-dt*2);return}     // only for somebody who stops for it, not for a fight that passes the door
 if((paying+=dt)>=BUS.pay){paying=0;getOn(at)}
}
/* everything of the street that is still in the air is left behind */
/* you go in there with your friends behind you */
function seat(o,x,y){const p=S.p;p.x=x;p.y=y;p.fx=-1;p.fy=0;p.face=-1;p.vx=p.vy=p.guard=p.shove=p.wait=p.hitT=p.n=0;p.last=-9;p.free=p.fum=p.buf=0;S.pals.forEach((f,i)=>{f.free=f.fum=f.buf=0;f.x=p.x+34*(i+1);f.y=o.y+(i?14:-2);f.a=Math.PI;f.hitT=f.n=f.shove=f.dash=0;f.last=-9;f.rest=1.5})}
function singIn(d){
 const p=S.p,no=S.dark>0?'No electricity, no singing.':S.job||S.early||S.t<0?'Not now. First finish what you came for.':S.en.some(e=>E[e.k].boss&&!e.dead)?'They see who is behind you\nand hold the door shut.':'';
 if(no){if(!(S.shutT>S.t)){S.shutT=S.t+7;say(no,2.4);play('block')}return false}
 d.used=1;S.move=1;for(const g of S.gems)if(Math.abs(g.x-p.x)<vw/2&&Math.abs(g.y-p.y)<vh/2)note(g.v);
 const left=S.items,at=[d.x,d.y+24];clearAway();S.numb=0;
 const o=S.bus={kind:'song',L:KAR.L,low:KAR.low,i:S.stop,to:at,from:at,x:d.x,y:d.y,v:0,road:0,t:0,q:0,st:'go',n:0,hard:Math.max(0,Math.min(1,S.t/SHIFT)),holes:{},door:1,open:1,hurt:0,jolt:0,brake:0,spark:9,more:0,moreT:0,left,bag:[],fast:0,out:0,won:0,beat:4,tick:0,hits:0,good:0,row:0,sung:[],score:0,crack:0};
 seat(o,o.x+KAR.L-52,o.y-4);p.beat=-1;p.lit=0;
 [-208,-176,-144,-112,-80,82,116,150].forEach((x,n)=>rider(n%4===3&&o.hard>.35?'skeleton':'zombie',o.x+x,o.y-32,'sit'));
 fade=0;flagT=0;$('wave').classList.remove('on');play('open');cam.sh=0;return true}
const AIR=['steam','prisms','pr','shots','sw','lash','beams','fires','bolts','rings','strip','men','cabs','smog','ices','melt','bangs','kicks','clash','bombs'];
const clearAway=()=>{for(const e of S.en)handBack(e);for(const k of[...AIR,'en','gems','items'])S[k]=[];S.fake=S.glare=S.burst=null;S.holes=[];S.p.sunk=S.p.tug=0;fx=[];nums=[];fallen=[];chips=[];prints=[];powder=[];air=[];feet=[]};
function getOn(b){
 const p=S.p,hard=Math.min(1,S.t/SHIFT);S.cash-=fare();S.rode[b.i]=1;S.move=1;for(const g of S.gems)if(Math.abs(g.x-p.x)<vw/2&&Math.abs(g.y-p.y)<vh/2)note(g.v);
 const left=S.items;clearAway();S.numb=0;
 S.bus={i:b.i,to:b.to,from:[b.dx,b.dy],x:BUS.from,y:UB.avenue(BUS.from),v:0,road:0,t:0,q:0,st:'go',n:0,hard,holes:{},door:1,open:0,hurt:0,jolt:0,brake:0,spark:4,more:0,moreT:0,left,bag:[],fast:0,out:0,won:0};
 const o=S.bus;seat(o,o.x+100,o.y-6);
 const seats=[];for(let i=0;i<BUS.pieces;i++)if(!BUS.doors.includes(i))for(const e of[-15,15])if(Math.abs(i*64-288+e-100)>50)seats.push(i*64-288+e);
 for(let n=0;n<11;n++){const x=seats.splice(Math.floor(rnd(seats.length)),1)[0];rider(n%4===3?hard>.3?'skeleton':'zombie':n%4===2?'zombie':'hare',o.x+x,o.y-32,'sit')}
 fade=0;flagT=0;$('wave').classList.remove('on');play('coins');play('tramo');cam.sh=0;}
const rider=(k,x,y,st)=>{const e=spawn(k,x,y,{st,q:rnd(.3),rest:rnd(1.3,.4),stun:0,reel:0});e.hp=e.max=k==='conductor'?COND.hp+COND.more*S.bus.hard:k==='singer'?KAR.hp+KAR.more*S.bus.hard:k==='skeleton'?6:k==='zombie'?4:BUS.hp;return e};
/* everything inside goes along with it */
function haul(dx,dy){
 const m=o=>{if(o&&!o.out){o.x+=dx;o.y+=dy}};m(S.p);S.pals.forEach(m);m(S.glare);m(S.burst);for(const l of[S.en,S.shots,S.gems,S.items,S.clash,S.bangs,nums,fx,fallen,chips])l.forEach(m)}
const within=o=>{const b=S.bus;o.x=Math.max(b.x-LEN()+20,Math.min(b.x+LEN()-(b.kind==='song'?26:14),o.x));o.y=Math.max(b.y+BUS.up,Math.min(b.y+LOW(),o.y))};
const stood=()=>S.en.filter(e=>!e.dead&&e.st!=='sit'&&e.st!=='fly');
/* it drives, and brakes */
function roll(b,p,dt){
 const halt=b.st==='stop'||b.st==='end',want=halt?0:b.jolt>0?70:BUS.speed;b.v+=(want-b.v)*(1-Math.exp(-(want<b.v?2.8:1.2)*dt));if(halt&&b.v<5)b.v=0;
 let x=b.x-b.v*dt;if(x<BUS.to){x=BUS.from;fade=0;for(const l of[fx,fallen,chips])for(const o of l)if(o.out)o.l=0}      // the end of the wires: the lights blink, and it is at the other end of the avenue
 const y=UB.avenue(x);haul(x-b.x,y-b.y);b.road+=b.v*dt;b.x=x;b.y=y;b.open+=((b.door?1:0)-b.open)*(1-Math.exp(-7*dt));
 if((b.spark-=dt)<=0&&b.v>90){b.spark=rnd(9,4);b.arc=.35;strike(.22);play('zap',b.x+260)}if(b.arc>0)b.arc-=dt;
 /* he brakes: everybody goes to the front, and only you saw it coming */
 if(b.brake>0&&(b.brake-=dt)<=0){b.jolt=.75;cam.sh=9;play('urn');p.kx=-300;for(const e of stood())if(!E[e.k].boss){e.kx-=430;e.reel=1;e.n0=0}}}
function ride(dt){
 const b=S.bus,p=S.p;b.t+=dt;b.q+=dt;if(b.kind==='song'){count(b,dt);b.open+=((b.door?1:0)-b.open)*(1-Math.exp(-7*dt))}else roll(b,p,dt);
 regrid();walkers(dt);
 b.jolt-=dt;
 for(const e of S.en)if(!e.dead)rough(e,dt);
 tickets(dt);helping(dt);crewIn(dt);S.en=S.en.filter(e=>!e.dead);
 for(const s of S.sw)s.t+=dt;S.sw=S.sw.filter(s=>s.t<.24);for(const c of S.clash)c.t+=dt;S.clash=S.clash.filter(c=>c.t<.32);for(const o of S.bangs)o.t+=dt;S.bangs=S.bangs.filter(o=>o.t<.5);
 for(const g of S.gems)g.on=true;const keep=S.items;S.items=[];gather(dt);S.items=keep;dust(dt);
 for(const i of S.items){const q=off(i,p.x,p.y);if(b.won&&q>12){i.x+=(p.x-i.x)/q*330*dt;i.y+=(p.y-i.y)/q*330*dt}if(q<24){i.bag=1;b.bag.push(i);play('coins')}}S.items=S.items.filter(i=>!i.bag);      // into the pocket: you look at it when you are off the bus
 if(S.phase!=='play'||!S.bus)return;
 b.kind==='song'?verses(dt):rounds(dt)}
function walkers(dt){
 const p=S.p,b=S.bus,two=S.duo&&S.pals[0];
 for(const o of two?[p,two]:[p]){
  if(o.down||o.lost)continue;let[mx,my]=o===p?steer():steer2();if(o===p&&S.fizz>0&&karaoke()){S.fizz-=dt;const a=Math.sin(b.t*2.6)*.6,c=Math.cos(a),s=Math.sin(a);[mx,my]=[mx*c-my*s,mx*s+my*c]}if(o.lit>0)o.lit-=dt;const q=Math.hypot(mx,my),v=B.speed*(o.hitT>.08?.35:1)*(b.st==='go'?.8:1);o.kx=(o.kx||0)*Math.exp(-6*dt);o.x+=o.kx*dt;
  if(q>.12){o.x+=mx/Math.max(1,q)*v*dt;o.y+=my/Math.max(1,q)*v*.8*dt;if(o===p){p.fx=mx/q;p.fy=my/q;if(Math.abs(mx)>.1)p.face=mx<0?-1:1;p.walk+=dt*v/PLAYER.speed*1.75}else{o.a=Math.atan2(my,mx);o.w+=dt*v/PLAYER.speed*1.6}}
  o.hitT-=dt;if(o.buf&&o.hitT<=0)punch(o);o.guard-=dt;o.shove-=dt;o.wait=0;if(o===p)o.inv-=dt;
  for(const e of S.en){if(e.dead||e.st==='sit'||e.st==='fly')continue;const dx=o.x-e.x,dy=o.y-e.y,d=Math.hypot(dx,dy)||1,m=E[e.k].boss?26:17;if(d<m){const f=(m-d)*.5;o.x+=dx/d*f;o.y+=dy/d*f;if(!E[e.k].boss){e.x-=dx/d*f;e.y-=dy/d*f}}}
  within(o)}
 p.hp=Math.min(B.maxhp,p.hp+B.regen*dt)}
/* the two of them stay close behind you and join in now and then */
function crewIn(dt){
 const p=S.p,b=S.bus;S.pals.forEach((f,i)=>{
  if(f.lost)return;f.inv-=dt;f.rest-=dt;const mate=S.duo&&!i;
  if(f.down){f.down+=dt;const by=off(p,f.x,f.y)<40||(S.duo&&i&&well(S.pals[0])&&off(S.pals[0],f.x,f.y)<40);f.help=by?f.help+dt:Math.max(0,f.help-dt*2);if(f.help>=PAL.help){raise(f);play('soup')}within(f);return}
  if(f.dash>0&&(f.dash-=dt)>0&&!mate){beside(f);within(f);return}if(mate)return;
  const tx=p.x+p.face*-34*(i+1)*(S.duo?1:1),ty=b.y+(i?18:-8),dx=tx-f.x,dy=ty-f.y,q=Math.hypot(dx,dy);if(q>7){const v=Math.min(150,q*4);f.x+=dx/q*v*dt;f.y+=dy/q*v*dt;f.w+=dt*v/80;f.a=Math.atan2(dy,dx)}
  if(f.rest<=0){const e=stood().find(e=>off(e,f.x,f.y)<50&&!(e.reel>0));if(e){f.rest=rnd(3.4,2.2);f.a=Math.atan2(e.y-f.y,e.x-f.x);f.shove=.2;f.aim=f.a;if(bagUp(e))play('block',e.x);else tap(e,.8,f.a,170)}}within(f)})}

const bagUp=e=>e.k==='singer'?!(e.stun>0)&&e.act==='fine'&&(e.st==='wind'||e.st==='hit'):!!E[e.k].boss&&!(e.stun>0)&&(e.st==='come'||e.act==='fine'&&(e.st==='wind'||e.st==='hit')||e.st==='wind'&&e.q<e.w-COND.late);
/* you hit the bag */
function clank(o,t,a){
 o.clk=S.bus.t-(o.clkT??-9)<1.8?Math.min(4,o.clk+1):1;o.clkT=S.bus.t;o.n=0;o.hitT=COND.bag+COND.sore*(o.clk-1);o.kx=-Math.cos(a)*240;t.mad=(t.mad||0)+1;play('block',o.x);cam.sh=Math.max(cam.sh,3);S.clash.push({x:t.x-Math.cos(a)*14,y:t.y-Math.sin(a)*14,t:0});puff(t.x-Math.cos(a)*14,t.y-22,['=','-',"'"],C.steel,6,90,.3);
 if(t.k==='singer'){if(!S.bus.told2){S.bus.told2=1;tip('hug','"X": he wants a hug.\nStep aside.',2.6)}return}
 if(!S.bus.told){S.bus.told=1;tip('bag','Her bag stops every hit.\nHit "!" back, or wait until she misses.',3.2)}}
/* she has had enough and pushes everybody away */
function shrug(e){e.took=0;e.stun=e.reel=0;e.st='come';e.q=0;e.mad=0;e.rest=.5;cam.sh=Math.max(cam.sh,8);play('metal',e.x);S.clash.push({x:e.x,y:e.y,t:0});puff(e.x,e.y-20,['=','#','-'],C.gold,16,170,.5);for(const o of S.duo?[S.p,S.pals[0]]:[S.p])if(off(o,e.x,e.y)<100)o.kx=(o.x<e.x?-1:1)*340}
/* the bag is down */
const opened=e=>{e.st='open';e.q=0;e.warn=0;e.left=0;e.took=0};
function conduct(e,dt,p,dx,dy,q,busy){
 const b=S.bus,mad=e.hp<e.max*.5,him=e.k==='singer',wind=(act,w)=>{e.st='wind';e.act=act;e.w=him?(act==='toss'?1:act==='hit'&&w===COND.again?1:2)/BPS:w;onTime(e);e.q=0;e.got=0;e.n=0;e.took=0};
 if(e.st==='open'){e.warn=0;if(e.q>(mad?COND.open*.8:COND.open)){e.st='come';e.q=0;e.rest=rnd(.7,.3)}within(e);return}
 if(e.st==='wind'){
  if(him&&e.act==='toss'&&q<120){e.x-=dx/q*190*dt;e.y-=dy/q*120*dt;within(e)}      // a step back first, so that you see the notes coming
  if(e.q<e.w-(e.act==='fine'?.45:.2)){e.dx=dx/q;e.dy=dy/q}e.warn=e.act==='fine'?3:e.act==='toss'?2:e.q>e.w-COND.late?1:.5;
  if(e.q>=e.w&&him&&e.act==='toss'&&q<75){wind('hit');return}      // no room to step back: he swings instead
  if(e.q>=e.w){e.st=e.act==='toss'?'toss':'hit';e.q=0;e.warn=0;play('swing',e.x)}return}
 if(e.st==='hit'){
  const fine=e.act==='fine',v=fine?560:440,had=S.p.hp;e.x+=e.dx*v*dt;e.y+=e.dy*v*.7*dt;
  if(!e.got&&q<(fine?31:36)){e.got=1;e.left=0;biff(p,e);if(fine&&him){if(p===S.p&&S.p.hp<had)S.fizz=2.4}else if(fine&&p===S.p&&S.p.hp<had){const n=Math.min(S.cash,Math.round(price(SHOP[0])*COND.take/100)*100);S.cash-=n;play('coins');}}
  if(e.q>(fine?.42:.46)){if(e.got){e.st='come';e.q=0;e.rest=rnd(1,.6)}else if(e.left>0){e.left--;wind('hit',COND.again)}else opened(e)}within(e);return}
 if(e.st==='toss'&&him){if(e.q>=e.n*.5/BPS){e.n++;const a=Math.atan2(dy,dx)+(mad&&e.n%2?rnd(.3,-.3):0);S.shots.push({x:e.x+Math.cos(a)*22,y:e.y+Math.sin(a)*12,vx:Math.cos(a)*235,vy:Math.sin(a)*235,l:3,ch:'n',by:e.k,from:e.id});play('throw',e.x)}if(e.n>=(mad?8:5)){e.st='come';e.q=0;e.rest=rnd(1,.6)}return}
 if(e.st==='toss'){if(e.q>e.n*(mad?.13:.16)){e.n++;const a=Math.atan2(dy,dx)+rnd(.14,-.14);S.shots.push({x:e.x+Math.cos(a)*20,y:e.y+Math.sin(a)*12,vx:Math.cos(a)*265,vy:Math.sin(a)*265,l:3,ch:'t',by:e.k,from:e.id});play('throw',e.x)}if(e.n>=(mad?7:5)){e.st='come';e.q=0;e.rest=rnd(1,.6)}return}
 e.warn=0;if(!him)e.took=0;if(e.mad>=COND.patience){e.mad=0;e.left=0;wind('hit',.5);return}
 if((e.rest-=dt)<=0&&busy<3&&q<COND.near&&S.phase==='play'){
  const n=e.turn=(e.turn||0)+1,act=n<4?['hit','toss','fine'][n-1]:pick(['hit','two','two','toss','fine',...(mad?['two','fine']:[])].filter(k=>k!==e.was));e.was=act;e.left=act==='two'?1:0;
  if(act==='fine'){wind(act,mad?COND.fine*.85:COND.fine);if(!b.told2){b.told2=1;tip('x',him?'"X": he wants a hug.\nStep aside.':'"X": she wants to fine you.\nStep aside.',2.6)}}else if(act==='toss')wind(act,COND.toss);else wind('hit',pick(COND.winds));
  if(n%4===0&&b.more<=0&&stood().length<4)b.more=2+Math.round(b.hard);return}
 const v=q>79?1:q<61?-.5:0,sp=(mad?74:60)*(1+.35*b.hard);if(v){e.x+=dx/q*sp*v*dt;e.a+=dt*1.2}else e.a+=dt*.15;e.y+=Math.max(-1,Math.min(1,(p.y-4-e.y)/8))*sp*.55*dt;within(e)}
/* one of them, for one step. st: sit, up (getting up), come, wind (about to hit), hit, toss (tickets), fly. reel: too shaken to do anything */
function rough(e,dt){
 const b=S.bus,d=E[e.k],p=S.duo&&e.id%3===1&&well(S.pals[0])?S.pals[0]:S.p;e.fl-=dt;if(e.st==='sit')return;if(e.st==='fly'){flying(e,dt);return}
 e.x+=e.kx*dt;e.y+=e.ky*dt;const f=Math.exp(-7*dt);e.kx*=f;e.ky*=f;
 if(e.stun>0||e.reel>0){e.stun-=dt;e.reel-=dt;e.warn=0;e.st='come';e.q=0;within(e);return}
 e.q+=dt;if(b.kind==='song'&&e.st==='wind'&&e.due)e.q=e.w-KAR.lag-(e.due-b.beat)/BPS;const dx=p.x-e.x,dy=p.y-e.y,q=Math.hypot(dx,dy)||1,busy=S.en.reduce((n,o)=>n+(!o.dead&&(o.st==='wind'||o.st==='hit'||o.st==='toss')),0);
 if(e.st==='up'){e.y+=(b.y-10-e.y)*Math.min(1,5*dt);if(e.q>.5){e.st='come';e.q=0}return}
 if(d.boss){conduct(e,dt,p,dx,dy,q,busy);return}
 if(e.st==='wind'){if(e.q<BUS.wind*.7){e.dx=dx/q;e.dy=dy/q}if(e.q>=(b.kind==='song'?e.w:BUS.wind)){e.st='hit';e.q=0;e.warn=0;e.got=0;e.n=0;play('swing',e.x)}return}
 if(e.st==='hit'){e.x+=e.dx*240*dt;e.y+=e.dy*168*dt;if(!e.got&&q<28){e.got=1;biff(p,e)}if(e.q>.2){e.st='come';e.q=0;e.rest=rnd(1.7,.8)-b.hard*.4}within(e);return}
 e.rest-=dt;if(e.rest<=0&&busy<(b.hard>.4||b.n===3?3:2)&&q<46&&S.phase==='play'&&(b.kind!=='song'||b.tick)){e.st='wind';e.w=BUS.wind;onTime(e);e.q=0;e.warn=1;return}
 /* the first two come close, the rest wait behind them for their turn */
 const rank=S.en.reduce((n,o)=>n+(!o.dead&&o!==e&&o.st!=='sit'&&o.st!=='fly'&&(o.x-p.x)*(e.x-p.x)>0&&Math.abs(o.x-p.x)<Math.abs(e.x-p.x)),0),want=rank<1?35:50+rank*22,ty=p.y+(rank%2?13:-9)*(rank?1:.5);let v=0;
 if(q>want+5)v=1;else if(q<want-9)v=-.5;const sp=(e.k==='hare'?96:e.k==='zombie'?66:e.k==='skeleton'?72:58)*(1+.35*b.hard);
 if(v){e.x+=dx/q*sp*v*dt;e.a+=dt*1.2}else e.a+=dt*.15;e.y+=Math.max(-1,Math.min(1,(ty-e.y)/8))*sp*.55*dt;
 for(const o of S.en){if(o===e||o.dead||o.st==='sit'||o.st==='fly')continue;const x=e.x-o.x,y=e.y-o.y,z=Math.hypot(x,y)||1;if(z<18){e.x+=x/z*(18-z)*.2;e.y+=y/z*(18-z)*.3}}
 within(e)}
/* they got you, or Monitor when that is player two */
function biff(p,e){
 if(p.free>S.bus.t)return; const k=E[e.k].boss?.175:e.k==='skeleton'?.16:.12;if(p!==S.p){if(p.inv<=0){knock(p,1);buzz('hit',2);if(!p.down)p.inv=TWO.safe;within(p)}return}
 const had=S.p.hp;wound(B.maxhp*k*(karaoke()?.68+.35*S.bus.hard:.8+.6*S.bus.hard),e.k);if(S.p.hp<had){S.bus.hurt=1;S.p.n=0;S.p.kx=Math.sign(S.p.x-e.x)*150}S.pals.forEach(within)}
/* a hit: n is how hard, a: which way. The conductor goes the whole length of the bus and out at the back, whichever way you stand */
function tap(e,n,a,push){
 if(e.dead)return;const d=E[e.k];n*=(1+Math.min(1.6,(B.might-1)*.3))*(e.stun>0?1.5:1);S.dealt.shove=(S.dealt.shove||0)+n*12;e.hp-=n;e.fl=.1;if(e.st==='up')e.st='come';if(d.boss&&(e.took=(e.took||0)+n)>=e.max*(e.k==='singer'?KAR.cap:COND.cap)&&e.hp>0)shrug(e);if(!d.boss&&e.st!=='wind'&&e.st!=='hit'){e.reel=Math.max(e.reel||0,.36);e.warn=0}
 e.kx+=Math.cos(a)*push/(d.boss?3:1);e.ky+=Math.sin(a)*push*.5/(d.boss?3:1);play('punch',e.x);puff(e.x-Math.cos(a)*6,e.y-26,['*','#','+'],C.lamp,7,130,.3);cam.sh=Math.max(cam.sh,3);
 if(e.hp>0)return;e.hp=0;if(d.boss){launch(e,1,0,'rear');slowly(1.1,.16);return}drop(e);calmed()}
/* they go down. What they leave stays on the bus until you get off */
function drop(e,out){
 const b=S.bus,g=S.gems.length,i=S.items.length,n=fallen.length,m=fx.length,c=chips.length;e.kx=Math.max(-300,Math.min(300,e.kx||0));slay(e);for(const l of[S.gems.slice(g),S.items.slice(i)])for(const o of l){o.x=Math.max(b.x-LEN()+30,Math.min(b.x+LEN()-30,o.x));o.y=Math.max(b.y-20,Math.min(b.y+30,o.y))}
 if(out){b.out++;for(const l of[fallen.slice(n),fx.slice(m),chips.slice(c)])for(const o of l)o.out=1;for(const f of fallen.slice(n))Object.assign(f,{l:1.9,vx:0,vy:0,air:out})}}
const calmed=()=>{if(!stood().length&&!S.bus.more){slowly(.6,.2);cam.sh=8;S.bus.punch=.7}};
/* through a window, or along the aisle into everybody else */
function launch(e,vx,vy,way){e.st='fly';e.way=way;e.q=0;e.stun=e.reel=0;e.warn=0;e.hit={};e.n=0;e.vx0=vx*(way==='rear'?640:way==='along'?480:70);e.vy0=vy*340}
const pane=x=>Math.max(0,Math.min(PIECES()-1,Math.floor((x-S.bus.x+LEN())/64)));
function flying(e,dt){
 const b=S.bus;e.q+=dt;e.a+=dt*3;e.x+=e.vx0*dt;e.y+=e.vy0*dt;const lx=e.x-b.x,ly=e.y-b.y;
 if(e.way==='along'){
  for(const o of stood())if(!e.hit[o.id]&&Math.abs(o.x-e.x)<26&&Math.abs(o.y-e.y)<24){e.hit[o.id]=1;e.n++;chain(COMBO.hit);const boss=E[o.k].boss;tap(o,boss?2:2.2,Math.atan2(0,e.vx0),boss?120:320);if(boss&&!o.dead&&!(o.stun>0)&&o.took)opened(o);if(!o.dead&&!boss)o.reel=1;e.vx0*=boss?-.2:.86;if(e.n===3){play('level');points('foes',POINTS.strike,e.x,e.y-50)}}
  if(e.q>.62||Math.abs(lx)>LEN()-24){e.kx=e.vx0*.5;cam.sh=Math.max(cam.sh,5);play('urn',e.x);e.st='come';drop(e);calmed()}return}
 if(e.way==='rear'){if(Math.abs(lx)>LEN()-22){smash(e,lx<0?'l':'r')}return}
 if(ly<BUS.wall+8)smash(e,'u'+pane(e.x));else if(ly>LOW()+(b.kind==='song'?4:12))smash(e,'d'+pane(e.x))}
/* the room has no windows: into the screen, onto the sofa, against the wall */
function crashed(e,k){
 const b=S.bus,end=k==='l'||k==='r',tv=k[0]==='u'&&KAR.tv.includes(+k.slice(1)),boss=E[e.k].boss;play(tv||end?'smash':'urn',e.x);if(tv){b.crack=1;b.fizz=.8;play('zap',e.x)}cam.sh=Math.max(cam.sh,end?13:tv?9:6);hold=Math.max(hold,.04);
 for(let i=0,n=end?34:tv?26:12;i<n&&fx.length<420;i++){const a=rnd(6.28),v=rnd(200,40);fx.push({ch:pick(tv?['/','\\','*',"'"]:['#','=',"'",'^']),col:tv?i%3?C.ice:C.white:pick(NEON),x:e.x+rnd(20,-20),y:e.y-26,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.6,l:rnd(.9,.4),m:.9,r:rnd(6),z:rnd(16,9)})}
 e.kx=e.ky=0;within(e);e.st='come';drop(e);if(!boss)calmed();else{b.punch=1;S.shots=[];for(const o of stood()){o.kx=rnd(200,-200);drop(o)}}}
/* glass */
function smash(e,k){
 if(S.bus.kind==='song'){crashed(e,k);return}
 const b=S.bus,up=k[0]==='u',end=k==='l'||k==='r',s=up?-1:1;b.holes[k]=1;play('smash',e.x);cam.sh=Math.max(cam.sh,end?13:9);hold=Math.max(hold,.05);
 for(let i=0;i<34&&fx.length<420;i++){const a=rnd(6.28),v=rnd(230,40);fx.push({ch:pick(['/','\\','^','<','*',"'"]),col:i%3?C.ice:C.white,x:e.x+rnd(22,-22),y:e.y-30,vx:Math.cos(a)*v+(end?e.vx0*.5:0),vy:Math.sin(a)*v*.6+(end?0:s*130),l:rnd(1.1,.5),m:1.1,r:rnd(6),z:rnd(17,9),out:i%3>0?1:0})}
 e.kx=end?e.vx0*.5:e.vx0+rnd(60,-60);e.ky=end?0:s*260;e.y+=up?-10:end?0:12;const boss=E[e.k].boss;e.st='come';drop(e,end?[e.vx0*.4,0,150]:up?[rnd(50,-50),-110,250]:[rnd(50,-50),95,130]);slowly(end?.7:.22,.3);if(!boss)calmed();else{b.punch=1;b.rear=1.3;S.shots=[];for(const o of stood()){o.kx=rnd(200,-200);drop(o)}}}

/* what the block button does in here. o: you, or Monitor when that is player two */
function punch(o){
 const b=S.bus;if(!b||mode!=='play'||S.phase!=='play'||o.down||o.lost||b.st==='end')return;
 if(o.hitT>0){if(o.hitT<BUS.early)o.buf=1;else{o.fum=b.t+BUS.fumble;o.hitT=Math.max(o.hitT,Math.min(.4,o.hitT+.06));if(++b.fast===9&&!store('rhythm')){store('rhythm',1);say('Not so fast.\nOne hit, then the next.',2.6)}}return}      // whoever hammers the button only gets in their own way
 o.buf=0;const two=o!==S.p,who=two?2:1,[ix,iy]=two?steer2():steer(),head=Math.hypot(ix,iy)>.2?Math.atan2(iy,ix):two?o.a:Math.atan2(o.fy,o.fx);let t=null,m=1e9;
 for(const e of stood()){const x=e.x-o.x,y=e.y-o.y,q=Math.hypot(x,y),far=BUS.reach+(E[e.k].boss?16:0)+(e.st==='hit'?14:0);if(q>far)continue;const g=Math.atan2(y,x)-head,s=q+Math.abs(Math.atan2(Math.sin(g),Math.cos(g)))*13-(e.st==='wind'||e.st==='hit'?70:0)-(e.stun>0?14:0);if(s<m){m=s;t=e}}
 let back=0;for(const s of S.shots)if(!s.back&&off(s,o.x,o.y)<54){const c=S.en.find(e=>e.id===s.from&&!e.dead),g=c?Math.atan2(c.y-s.y,c.x-s.x):Math.atan2(-s.vy,-s.vx);s.back=1;s.vx=Math.cos(g)*460;s.vy=Math.sin(g)*460;s.l=2;back++}
 o.hitT=BUS.every;const a=t?Math.atan2(t.y-o.y,t.x-o.x):head;if(two)o.a=a;else{o.fx=Math.cos(a);o.fy=Math.sin(a);if(Math.abs(o.fx)>.1)o.face=o.fx<0?-1:1}
 if(back){S.clash.push({x:o.x+Math.cos(a)*18,y:o.y+Math.sin(a)*18,t:0,clean:true});play('parry',o.x);slowly(.12,.4);cam.sh=Math.max(cam.sh,5);buzz('ding',who);chain(COMBO.clean);points('blocks',POINTS.block*worth(),o.x,o.y-52)}
 if(b.t-(o.last??-9)>BUS.chain)o.n=0;o.last=b.t;
 const swing=big=>{o.side=-(o.side||1);if(two){o.shove=.2;o.aim=a}else S.sw.push({a,r:big?58:48,half:big?1.5:1.1,t:0,d:o.side});play('swing',o.x)};
 if(!t){if(!back){o.n=0;o.hitT=BUS.miss;swing()}return}
 const q=Math.hypot(t.x-o.x,t.y-o.y),step=Math.max(0,Math.min(36,q-28));o.x+=Math.cos(a)*step;o.y+=Math.sin(a)*step;within(o);
 /* at the karaoke you can only stop them on the very beat they hit on */
 const big=!!E[t.k].boss,now1=(t.st==='wind'||t.st==='hit'&&!t.got)&&(b.kind!=='song'||inTime()&&!(t.st==='wind'&&t.due-Math.round(b.beat)>0));if(big&&(bagUp(t)||now1&&o.fum>b.t)){clank(o,t,a);swing();return}
 const k2=sung(o,t);
 if(!(o.fum>b.t)&&now1){                  // just before they do
  if(big&&t.left>0){t.left--;t.st='wind';t.act='hit';t.w=COND.again;t.q=t.got=0;o.free=b.t+.3;S.clash.push({x:t.x-Math.cos(a)*10,y:t.y-Math.sin(a)*10,t:0,clean:true});play('parry',o.x);buzz('ding',who);cam.sh=Math.max(cam.sh,5);chain(COMBO.clean);if(!two)points('blocks',POINTS.block*worth(),o.x,o.y-52);swing(1);return}      // she does two: this was only the first
  t.took=0;t.stun=big?COND.stun:1.6;t.st='come';t.q=0;t.warn=0;t.got=1;o.n=2;o.free=b.t+(b.kind==='song'?KAR.free:.6);S.clash.push({x:t.x-Math.cos(a)*10,y:t.y-Math.sin(a)*10,t:0,clean:true});play('parry',o.x);buzz('ding',who);cam.sh=Math.max(cam.sh,7);
  slowly(.3,.22);hold=Math.max(hold,.05);chain(COMBO.clean);if(!two){if((S.row=(S.row||0)+1)===10)award('ten');S.p.hp=Math.min(B.maxhp,S.p.hp+PARRY.heal);points('blocks',POINTS.block*worth(),o.x,o.y-52)}swing(1);tap(t,k2,a,60);return}
 chain(COMBO.hit);o.n=(o.n||0)+1;if(o.n<3&&!(t.stun>0&&!E[t.k].boss)){swing();tap(t,k2,a,E[t.k].boss?60:120);return}
 /* the third one */
 o.n=0;o.shove=.26;o.aim=a;o.met=2;o.hitT=BUS.every*1.5;buzz('shove',who);play('throw',o.x);cam.sh=Math.max(cam.sh,7);
 if(E[t.k].boss){swing(1);slowly(.16,.35);tap(t,3*k2,a,300);return}
 const x=Math.abs(ix)>.4&&Math.abs(ix)>=Math.abs(iy)?Math.sign(ix):0,y=!x&&Math.abs(iy)>.4?Math.sign(iy):0,dir=x||(Math.cos(a)<0?-1:1),row=stood().filter(e=>e!==t&&(e.x-t.x)*dir>0&&Math.abs(e.x-t.x)<190).length,k=pane(t.x);
 if(x||(!y&&(row>1||GATES().includes(k)||b.holes['u'+k])))launch(t,dir,0,'along');else launch(t,Math.cos(a),y||-1,y>0?'low':'up');
 slowly(t.way==='along'?.2:.36,.22);hold=Math.max(hold,.04);
}
/* the conductor throws tickets. Hit them and they go back */
function tickets(dt){
 const p=S.p;for(const s of S.shots){s.x+=s.vx*dt;s.y+=s.vy*dt;s.l-=dt;
  if(s.back){for(const e of stood())if(off(e,s.x,s.y)<24){s.l=0;tap(e,E[e.k].boss?.9:1.6,Math.atan2(s.vy,s.vx),120);break}continue}
  if(!(p.free>S.bus.t)&&off(s,p.x,p.y)<14){s.l=0;const had=p.hp;wound(B.maxhp*.08*(karaoke()?.68+.35*S.bus.hard:.8+.6*S.bus.hard),s.by);if(p.hp<had)S.bus.hurt=1}else if(S.duo&&well(S.pals[0])&&S.pals[0].inv<=0&&off(s,S.pals[0].x,S.pals[0].y)<14){s.l=0;knock(S.pals[0],1);if(!S.pals[0].down)S.pals[0].inv=TWO.safe;within(S.pals[0])}
  if(Math.abs(s.x-S.bus.x)>LEN()-8||s.y<S.bus.y-44||s.y>S.bus.y+LOW()+12)s.l=0}
 S.shots=S.shots.filter(s=>s.l>0)}
const riseUp=n=>{const l=S.en.filter(e=>e.st==='sit').sort((x,y)=>Math.abs(x.x-S.p.x)-Math.abs(y.x-S.p.x)).slice(0,n);for(const e of l){e.st='up';e.q=-rnd(.5);e.rest=rnd(1.1,.3)}play('groan')};
/* the karaoke: you warm up, the door falls shut, two verses with the brothers and the last one with the oldest of them. Then the machine counts */
function verses(dt){
 const b=S.bus,p=S.p,door=b.x+KAR.L-32;
 if(b.fizz>0)b.fizz-=dt;
 if(b.t>KAR.late&&b.st!=='end'&&b.st!=='win'){b.st='end';b.q=0;b.more=0;S.en=S.en.filter(e=>e.st==='sit');S.shots=[];return}
 if(b.more>0&&(b.moreT-=dt)<=0){b.moreT=.6;b.more--;const e=rider(b.more%3===2&&b.hard>.2?'skeleton':'zombie',door,b.y-36,'up');e.rest=rnd(1.5,.6);b.door=b.more?1:0;if(!b.more)play('shut',door)}
 const clear=!b.more&&!stood().length&&!S.en.some(e=>e.st==='fly');
 if(b.st==='go'){
  p.hp=Math.min(B.maxhp,p.hp+KAR.heal*dt);S.phone=Math.min(100,S.phone+COLD.warm*dt);if(Math.random()<dt*5)puff(p.x+rnd(9,-9),p.y-30,['+'],C.lamp,1,16,.9);
  if(b.door&&b.q>KAR.wait-1.4){b.door=0;play('shut',door);cam.sh=4;}
  if(b.q>KAR.wait){b.st='fight';b.q=0;b.n=1;riseUp(4)}return}
 if(b.st==='fight'){
  if(b.n===1&&b.q>1.6&&!b.tip){b.tip=1;const n=store('sang')||0;store('sang',n+1);if(n<3)tip('sing',thumbs()?'Tap when the ring at your feet closes.\nOn the beat, a hit counts double.':T('{} when the ring at your feet closes.\nOn the beat, a hit counts double.',keyIs(1)),4.6)}
  if(!clear){b.gap=0;return}if((b.gap=(b.gap||0)+dt)<.9)return;b.gap=b.q=0;b.n++;
  if(b.n===2){riseUp(4);b.door=1;b.more=3+Math.round(b.hard*2);b.moreT=.8;play('open',door);}
  else{b.st='boss';const e=rider('singer',b.x+KAR.L-40,b.y-4,'come');e.rest=1.2;b.door=0;b.more=2;b.moreT=9;for(const o of S.duo?[p,S.pals[0]]:[p])if(o.x>door-80)o.kx=-420;play('urn',door);entrance(e)}      // he comes in through the door, whoever stands behind it
  return}
 if(b.st==='boss'){if(!S.en.some(e=>E[e.k].boss&&!e.dead)){b.st='win';b.q=0;b.won=1;b.more=0;b.score=marks100(b);play('burst')}return}
 if(b.st==='win'){
  if(b.q>2&&!b.paid){const k=b.score/100;b.paid=1;play('level');p.hp=Math.min(B.maxhp,p.hp+B.maxhp*(.15+.5*k));if(!S.dead)S.phone=100;const v=Math.max(100,Math.round(price(SHOP[0])*KAR.pay*k/100)*100);S.cash+=v;play('coins');points('foes',b.score*50,p.x,p.y-60);
   if(b.score>=40)S.items.push({k:'chest',x:p.x-30,y:p.y+6,n:b.score>=75?3:2});const best=Math.max(store('sangbest')||0,b.score);store('sangbest',best);
   say(T('{} points. {}',b.score,tug(v)),2.6)}
  if(b.q>4.8){b.st='end';b.q=0;S.en=S.en.filter(e=>e.st==='sit')}return}
 if(b.st==='end'){if(!b.door){b.door=1;b.q=0;play('open',door)}else if(b.q>.9)alight()}}
/* who gets up when. Two lots of passengers, a stop where more of them get on, and then the conductor */
function rounds(dt){
 braking(dt);
 const b=S.bus;
 if(b.t>BUS.late&&b.st!=='end'&&b.st!=='win'){b.st='end';b.q=0;S.en=S.en.filter(e=>e.st==='sit');S.shots=[];return}
 if(b.more>0&&(b.moreT-=dt)<=0){b.moreT=.5;b.more--;const i=BUS.doors[b.more%2],e=rider(b.more%3===2&&b.hard>.2?'skeleton':b.more%2?'zombie':'hare',b.x+i*64-288,b.y-36,'up');e.rest=rnd(1.5,.6)}
 const clear=!b.more&&!stood().length&&!S.en.some(e=>e.st==='fly');
 if(b.st==='go'){
  if(b.t>.6&&b.door){b.door=0;play('trams')}
  if(b.q>2.8){b.st='fight';b.q=0;b.n=1;riseUp(5);const n=store('rode')||0;store('rode',n+1);if(n<3)tip('ride',thumbs()?'Tap with a second finger to hit. The third one throws.\nWhen you see "!", hit first.':T('{} hits. The third one throws.\nWhen you see "!", hit first.',keyIs(1)),4);}return}
 if(b.st==='fight'){
  if(!clear){b.gap=0;return}if((b.gap=(b.gap||0)+dt)<.9)return;b.gap=b.q=0;if(b.n===2){b.st='stop';b.warn=0;return}
  b.n++;if(b.n===2){riseUp(6);b.warn=2.6}
  else{b.st='boss';b.n=4;const e=rider('conductor',b.x-BUS.L+34,b.y-4,'come');e.rest=1.4;entrance(e);b.warn=9}
  return}
 if(b.st==='stop'){if(!b.v&&!b.door&&b.q>.5&&!b.got){b.door=1;b.got=1;b.q=0;play('tramo');b.n=3;b.more=7+Math.round(b.hard*3);b.moreT=.4}
  else if(b.got&&!b.more&&b.q>1){b.door=0;play('trams');b.st='fight';b.q=0;b.warn=4}return}
 if(b.st==='boss'){if(!S.en.some(e=>E[e.k].boss&&!e.dead)){b.st='win';b.q=0;b.won=1;b.more=0}return}
 if(b.st==='win'){if(b.q>1.8){b.st='end';b.q=0;S.en=S.en.filter(e=>e.st==='sit');}return}
 if(b.st==='end'&&!b.v){if(!b.door){b.door=1;b.q=0;play('tramo')}else if(b.q>.9)alight()}}
/* the braking comes with a word first; called every step of a fight */
function braking(dt){const b=S.bus;if(!(b.warn>0)||b.st==='go'||(b.warn-=dt)>0)return;if(b.v<150){b.warn=1;return}b.warn=b.st==='boss'?rnd(11,8):0;b.brake=.75;play('taxi')}
function alight(){
 const b=S.bus,p=S.p,[x,y]=b.to,got=[...b.bag,...S.items],g=S.gems.reduce((n,o)=>n+o.v,0);clearAway();S.bus=null;S.items=b.left;p.x=x;p.y=y;p.vx=p.vy=p.kx=0;p.wait=p.guard=p.shove=p.hitT=0;p.inv=Math.max(p.inv,2);line(x,y);if(g)note(g);
 got.forEach((i,n)=>{const a=n*2.4+.6;i.x=x+Math.cos(a)*46;i.y=y+Math.sin(a)*38;delete i.bag;S.items.push(i)});S.offT=.8;S.rodeBy=1;S.spawnT=2.2;S.urnT=3;aim=null;aimT=0;fade=0;regrid();play('step');
 }

/* Ice. You, the dogs and the drunk guys keep sliding the way you were going; off the ice, feet hold at once. */
const fond=e=>(S.who==='dog'||S.sausage>0)&&(e.k==='rat'||e.k==='ghoul')&&!e.elite;   // dogs that leave you alone
const SLIPS={rat:1,ghoul:1,zombie:1},grip=(icy,hold,dt)=>icy>.05?1-Math.exp(-(30*(1-icy)+hold*icy)*dt):1;
function step(dt){
 const p=S.p;S.endT+=dt;
 if(S.phase==='dawn'){                       // home: nothing comes in under the arch after you
  const r=S.endT*330;for(const e of S.en)if(!e.dead&&Math.hypot(e.x-p.x,e.y-p.y)<r){const n=fx.length;e.dead=true;topple(e,1e9);puff(e.x,e.y-12,['*','.','0','^','8'],pick([C.fire,C.lamp,C.stone]),E[e.k].boss?50:8,60,1.2)}
  S.en=S.en.filter(e=>!e.dead);for(const g of S.gems)g.on=true;
  gather(dt);dust(dt);if(S.stage==='square'&&!S.shot&&S.endT>1.7){S.shot=1;strike(1.3);play('click');play('ting')}if(S.endT>(S.eve?EVE.last:S.stage==='home'?3.4:4.4))homeward();return;
 }
 if(S.phase==='dead'){if(!S.gone){S.gone=1;dropWalk()}dust(dt);if(S.endT>1.7)finish(false);return}
 chaining(dt);
 if(S.bus){ride(dt);return}
 S.t+=dt;S.pts.walk=gone()/S.far*UB.ROUTES[S.stage].km*1000*POINTS.metre;
 if(S.t>=S.due&&home()){S.phase='dawn';for(const e of S.en)handBack(e);S.endT=0;S.dark=0;S.men=[];S.cabs=[];S.cars=[];S.smog=[];S.ices=[];S.strip=[];S.numb=0;S.shots=[];S.pr=[];S.lash=[];S.beams=[];S.fires=[];S.melt=[];S.steam=[];S.prisms=[];S.sup={};S.bangs=[];S.bombs=[];S.holes=[];S.fake=null;for(const k of['count','snap'])if(S.en.some(e=>e.k===k&&!e.dead))keepIt(k);arrived();say((!S.box?'':!S.pals[0].down?'Monitor caught the box.\n':!S.pals[1].down?'Keyboard caught the box.\n':'You ran back for the box.\n')+(S.eve?'Happy New Year!\n':'')+course().there,S.eve?6:4);S.box=null;S.warm=null;play(S.eve||S.stage==='gandan'?'gandan':'level');if(S.eve||S.stage!=='home'){play('flare');skyT=0}return}

 let [mx,my]=steer();if(porch(dt,my))mx=my=0;if(S.bus)return;if(p.sunk>0){mx=my=0;climb(dt)}
 if(S.fizz>0){S.fizz-=dt;const a=Math.sin(S.t*2.6)*.5,c=Math.cos(a),s=Math.sin(a);[mx,my]=[mx*c-my*s,mx*s+my*c]}
 if(S.eve&&S.early&&S.due-S.t<10&&Math.ceil(S.due-S.t)!==S.tick){S.tick=Math.ceil(S.due-S.t);play('click')}
 if(S.duo&&S.t-began()>4.5&&!S.told){S.told=1;say(T('Player two is Monitor: {} to walk, {} to shove.',walkIs(2),keyIs(2)),4.5)}
 const ml=Math.hypot(mx,my);
 const icy=riding()?0:slick(p.x,p.y),go=ml>.12,pace=B.speed*(S.tea>0?1.25:1)*(riding()?2.2:1)*(S.box?1.15:1)*(p.wait>0&&!p.met&&p.guard<=0?PARRY.slow:1);S.tea-=dt;S.sausage-=dt;
 if(go||(icy>.05&&Math.hypot(p.vx,p.vy)>4)){
  const q=Math.max(1,ml),ox=p.x,oy=p.y,k=grip(icy,2.2,dt),tx=go?mx/q*pace:0,ty=go?my/q*pace:0;p.vx+=(tx-p.vx)*k;p.vy+=(ty-p.vy)*k;p.x+=p.vx*dt;p.y+=p.vy*dt;
  if(icy>.5&&Math.hypot(tx-p.vx,ty-p.vy)>60&&Math.random()<.35)puff(p.x,p.y,["'",',','.','-'],C.ice,1,26,.4);
  slide(p,ox,oy,Math.hypot(p.vx,p.vy)*dt);if(icy>.05){p.vx=(p.x-ox)/dt;p.vy=(p.y-oy)/dt}
  if(go){p.fx=mx/ml;p.fy=my/ml;if(Math.abs(mx)>.1)p.face=mx<0?-1:1;p.walk+=dt*pace/PLAYER.speed*1.75;if(Math.floor(p.walk*2)!==p.foot){p.foot=Math.floor(p.walk*2);if(!riding())play('step')}}
 }else p.vx=p.vy=0;
 p.inv-=dt;p.guard-=dt;p.pop=p.wait>0&&p.wait<=dt?.5:p.pop-dt;p.wait-=dt;p.shove-=dt;p.hp=Math.min(B.maxhp,p.hp+B.regen*dt);
 if(!knows&&!S.hint&&S.t-began()>18){S.hint=1;say(matchMedia('(pointer: coarse)').matches?'Tap Block, or tap with a second finger.\nThe box stops them.':T('Press {} to block with the box.',keyIs(1)),4)}

 wayhome(dt);if(S.phase!=='play')return;
 spawner(dt);power(dt);regrid();if(!S.warm){tools(S.sup.card>0?dt*2:dt);team(dt)}lasting(dt);kicks(dt);speakers(dt);helping(dt);supers(dt);phone(dt);wheels(p,dt);boxLoose(dt);if(S.phase!=='play')return;
 if(p.tug>0)tugged(dt);strangers(dt);lying(dt);wells(dt);traffic(dt);if(S.phase!=='play')return;
 tricks();
 for(const e of S.en){
  if(e.dead)continue;const d=E[e.k];e.fl-=dt;e.a+=dt;
  if(d.still){if(Math.abs(e.x-p.x)>vw||Math.abs(e.y-p.y)>vh)e.dead=true;continue}
  const dx=p.x-e.x,dy=p.y-e.y,q=Math.hypot(dx,dy)||1;
  let sp=d.spd*(e.elite?.92:1)*(d.boss?1:HARDER.spd(tough()));
  if(e.slow>0){e.slow-=dt;sp*=.6}
  let icy=0;
  if(e.life!==undefined){e.x+=e.vx*dt;e.y+=e.vy*dt;e.life-=dt;if(e.life<0){e.dead=true;continue}}
  else{
   let ux=dx/q,uy=dy/q,pull;
   if(e.stun>0){e.stun-=dt;sp=0}
   else if(d.ai)[ux,uy,sp]=boss(e,d,dt,ux,uy,sp,q);
   else if(e.trick==='thief')[ux,uy,sp]=robber(e,dt,ux,uy,q);
   else if(e.elite)[ux,uy,sp]=lunge(e,dt,ux,uy,sp,q);
   else if(e.lob&&!(S.box&&S.box.by===e.id))[ux,uy,sp]=lob(e,dt,ux,uy,sp,q);
   if(e.dead)continue;const b=S.box,mine=b&&b.by===e.id,thief=mine||e.away>0;
   if(mine){ux=-ux;uy=-uy;sp=Math.min(sp,74)}
   else if(b&&!b.by&&e.id%3===0&&TAKERS[e.k]&&!e.elite){const x=b.x-e.x,y=b.y-e.y,l=Math.hypot(x,y)||1;if(l<260){ux=x/l;uy=y/l}}
   else if(S.bombs.length&&!d.ai&&!e.elite&&(pull=called(e))){[ux,uy]=pull;e.warn=0;sp=e.stun>0||pull[2]<e.r+12?0:Math.max(95,sp*BOMB.run)}
   else if(S.men.length&&!d.ai&&!e.elite&&!e.warn&&(pull=lure(e))){[ux,uy]=pull;if(pull[2]<e.r+15)sp=0}
   else if(S.duo&&e.id%3===1&&!d.ai&&!e.elite&&!e.warn){const f=S.pals[0],x=f.x-e.x,y=f.y-e.y,l=Math.hypot(x,y)||1;if(!f.down&&!f.lost&&l<360){ux=x/l;uy=y/l}}
   if(S.warm&&!thief){const a=.35+hash(e.id,7)*2.45,r=DOOR.crowd+hash(e.id,3)*95+e.r,x=p.x+Math.cos(a)*r-e.x,y=p.y+8+Math.sin(a)*r*.84-e.y,l=Math.hypot(x,y)||1;ux=x/l;uy=y/l;sp=e.stun>0||l<4?0:Math.max(sp,55)*Math.min(1,l/24)}      // they stand round the door and wait
   if(SLIPS[e.k]){icy=slick(e.x,e.y);const k=grip(icy,1.3,dt);e.ix+=(ux*sp-e.ix)*k;e.iy+=(uy*sp-e.iy)*k;e.x+=e.ix*dt;e.y+=e.iy*dt}
   else{e.x+=ux*sp*dt;e.y+=uy*sp*dt}
   if(e.k!=='ghost'){const a=grid.get(cell(e.x,e.y));if(a)for(const o of a){if(o===e||o.dead)continue;const ex=e.x-o.x,ey=e.y-o.y,z=ex*ex+ey*ey,m=(e.r+o.r)*.82;if(z<m*m&&z>.01){const l=Math.sqrt(z),f=(m-l)*.22*Math.min(1,(o.r/e.r)**2);e.x+=ex/l*f;e.y+=ey/l*f}}}
   if(!thief&&(Math.abs(dx)>vw/2+130||Math.abs(dy)>vh/2+130))[e.x,e.y]=edge(40);
  }
  e.x+=e.kx*dt;e.y+=e.ky*dt;const f=Math.exp((icy*3.5-7)*dt);e.kx*=f;e.ky*=f;
  const cry=CRY[e.k];if(cry&&q<cry.near&&!(cry.once&&e.said)){e.said=1;play(cry.cue,e.x)}
  if(p.guard>0&&q<e.r+20)block(e);
  else if(e.trick==='thief'&&(e.away>0||q<e.r+8&&!(e.stun>0)&&!(p.inv>0)&&rob(e))){}
  else if(q<e.r+8&&!(e.stun>0)&&!d.soft&&!fond(e))wound(d.dmg*(e.elite?1.5:1)*HARDER.dmg(tough()),e.k);
  if(e.strike&&!(e.stun>0)){e.shy=Math.min(e.shy??1e9,q-e.r);e.shyT??=S.t}      // how close its charge came
  else if(e.shy!==undefined){if(e.shy<COMBO.graze&&!(e.stun>0)&&!e.dead&&!(S.hurtAt>=e.shyT))brushed();delete e.shy;delete e.shyT}
  if(e.k==='mimic')swallow(e);if(e.k==='micro'&&!e.dead)roundit(e);
 }
 missiles(dt);gather(dt);dust(dt);
 S.en=S.en.filter(e=>!e.dead);
 if(S.phase!=='play')return;
 if(S.chest)openChest();
 else if(S.pend){if(!(S.offT>0&&(S.offT-=dt)>0))openLevel()}
 else if(!riding()&&!S.warm){kiosks(p);if(mode==='play')stand(p,dt)}
}
/* the photographer. from: seconds into his round when he starts counting, count: how long, still: how long before the flash the others stop, and you should too */
const BIG={meter:{z:2.05}};                     // drawn larger than its picture
const SNAP={from:3,count:1.8,still:.7};
function boss(e,d,dt,ux,uy,sp,q){
 e.ai+=dt;if(d.ai==='micro')return minibus(e,dt);if(d.ai==='lid')return lidman(e,dt,ux,uy,q);if(d.ai==='mimic')return gobble(e,dt,ux,uy,sp,q);const shot=(a,v,ch)=>S.shots.push({x:e.x,y:e.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:6,dmg:d.dmg*.7,ch,by:e.k});
 const aim=Math.atan2(S.p.y-e.y,S.p.x-e.x);
 if(d.ai==='charge'){
  if(e.ai>4.2)e.ai=0;
  if(e.ai>2.7&&e.ai<3.4){e.warn=1;e.dx=ux;e.dy=uy;return[0,0,0]}
  e.warn=0;e.strike=e.ai>=3.4?1:0;if(e.strike)return[e.dx||ux,e.dy||uy,340];
 }else if(d.ai==='snap'){                       // three, two, one: whoever still moves when it flashes gets hurt. Everybody else in the picture stands still for it too
  if(e.ai>5.6)e.ai=0;const u=e.ai-SNAP.from;
  if(u>=0&&u<SNAP.count){if(!e.warn)play('click',e.x);e.warn=1;e.shot=0;if(u>SNAP.count-SNAP.still)for(const o of S.en)if(o!==e&&!E[o.k].still)o.stun=Math.max(o.stun||0,.12);if(Math.ceil(SNAP.count-u)!==e.n){e.n=Math.ceil(SNAP.count-u);play('click',e.x)}return[ux,uy,0]}
  e.warn=0;e.n=0;if(u>=SNAP.count&&!e.shot){e.shot=1;e.lit=S.t;strike(1);play('ting',e.x);near(S.p.x,S.p.y,Math.hypot(vw,vh)/2,o=>{if(o!==e)o.stun=Math.max(o.stun||0,1)});if(Math.hypot(S.p.vx,S.p.vy)>22&&S.p.guard<=0&&!riding()&&!S.warm)wound(d.dmg*HARDER.dmg(tough()),e.k)}
 }else if(d.ai==='shoot'){
  if(e.ai>2.3){e.ai=0;e.sp=(e.sp||0)+.2;for(let i=0;i<14;i++)shot(i/14*6.283+e.sp,105,'o')}
 }else{
  if(e.ai>2.6){e.ai=0;e.turn=((e.turn||0)+1)%3;
   if(e.turn===0)for(let i=-3;i<=3;i++)shot(aim+i*.2,170,'*');
   if(e.turn===1){puff(e.x,e.y,['v','^','~'],C.mauve,24,130,.7);const a=rnd(6.28);e.x=S.p.x+Math.cos(a)*230;e.y=S.p.y+Math.sin(a)*200;puff(e.x,e.y,['v','^','~'],C.mauve,24,130,.7)}
   if(e.turn===2)for(let i=0;i<8;i++)spawn('bat',e.x+rnd(50,-50),e.y+rnd(50,-50));}
 }
 return[ux,uy,sp];
}
/* a ball from the Roman candle goes off, once */
function burst(m){if(!m.b)return;const r=m.b;m.b=0;m.l=0;ignite(m.x,m.y,r);for(const q of S.pr)if(q.k==='print'&&!q.fire&&off(q,m.x,m.y)<r+26){q.fire=1;q.dmg*=REACT.lit;q.l+=.4;q.left++;mixed('paper')}S.bangs.push({x:m.x,y:m.y,t:0,r,c:m.c});play('burst',m.x);near(m.x,m.y,r,e=>hurt(e,m.dmg,'candle',95,m.x,m.y))}
function missiles(dt){
 const p=S.p;
 for(const m of S.pr){
  if(!m.on){m.on=1;if(W[m.k]&&m.left<90)m.left+=B.thru}
  m.l-=dt;
  if(m.k==='wreath'){m.age+=dt;if(m.age<=.55)for(const f of S.smog){if(off(f,m.x,m.y)>f.r+m.r)continue;const k=1-Math.exp(-14*dt);f.vx=(f.vx||0)+(m.vx*REACT.gust-(f.vx||0))*k;f.vy=(f.vy||0)+(m.vy*REACT.gust-(f.vy||0))*k;if(!f.fan){f.fan=1;puff(f.x,f.y-14,['~','-',')'],C.steel,8,90,.5);mixed('fan')}}for(const q of S.pr)if(q.k==='print'&&!q.blown&&off(q,m.x,m.y)<m.r+22){const a=Math.atan2(m.vy,m.vx)+rnd(.4,-.4);q.blown=1;q.vx=Math.cos(a)*450;q.vy=Math.sin(a)*450;q.dmg*=1.4;q.left+=2;q.l+=.45;mixed('storm')}if(m.age>.55){const dx=p.x-m.x,dy=p.y-m.y,q=Math.hypot(dx,dy)||1,f=1-Math.exp(-4.5*dt);m.vx+=(dx/q*430-m.vx)*f;m.vy+=(dy/q*430-m.vy)*f;if(q<20)m.l=0}}
  if(m.k==='bones'){                            // looks for the next one it has not just hit
   let e=m.to&&S.en.find(e=>e.id===m.to&&!e.dead);if(!e&&m.left>0&&!m.fly){let d=230*230;for(const o of S.en){if(o.dead||o.k==='urn'||m.h[o.id]>S.t)continue;const q=(o.x-m.x)**2+(o.y-m.y)**2;if(q<d){d=q;e=o}}m.to=e?e.id:0}
   if(e){const dx=e.x-m.x,dy=e.y-m.y,q=Math.hypot(dx,dy)||1,f=1-Math.exp(-11*dt);m.vx+=(dx/q*400-m.vx)*f;m.vy+=(dy/q*400-m.vy)*f}
  }
  if(m.k==='disc'){                             // off a wall, or off the edge of the picture
   const nx=m.x+m.vx*dt,ny=m.y+m.vy*dt,a=vw/2-12,b=vh/2-16;let hit=0;
   if((nx-p.x)*Math.sign(m.vx)>a||UB.inside(nx,m.y,3)){m.vx=-m.vx;hit=1}if((ny-p.y)*Math.sign(m.vy)>b||UB.inside(m.x,ny,3)){m.vy=-m.vy;hit=1}
   if(hit){m.h={};play('ting',m.x);puff(m.x,m.y-10,['*','.',"'"],C.ice,3,60,.3)}
  }
  if(m.k==='salt')for(const q of S.men){if(q.t<.3||(q.big||1)>=REACT.fat||off(q,m.x,m.y)>24)continue;q.big=(q.big||1)*1.06;q.r*=1.06;q.dmg*=1.07;q.pull*=1.03;q.l+=.08;m.l=m.left=0;puff(q.x,q.y-20,['.','*'],C.white,2,40,.3);mixed('roll');break}
  if(m.fire&&(S.smog.length||S.men.length))ignite(m.x,m.y,3);if(m.zap>0)m.zap-=dt;
  m.x+=m.vx*dt;m.y+=m.vy*dt;
  near(m.x,m.y,m.r,e=>{if(m.left>0&&!(m.h[e.id]>S.t)){m.h[e.id]=S.t+(m.k==='wreath'?.4:m.k==='disc'?.5:m.k==='bones'?.55:9);m.left--;if(m.k==='bones'){m.to=0;m.fly=false;const a=rnd(6.28);m.vx=m.vx*.4+Math.cos(a)*190;m.vy=m.vy*.4+Math.sin(a)*190;play('bones',m.x)}if(m.b){burst(m,e);return}if(m.k==='bones'&&(m.slid||0)<8&&slick(m.x,m.y)>.3){m.slid=(m.slid||0)+1;m.left++;hurt(e,m.dmg*REACT.slide,'react');puff(m.x,m.y-6,['*',"'"],C.ice,3,60,.3);mixed('shagai')}
   if(m.zap>0)jumps(e,m.volt,2);hurt(e,m.k==='shove'&&E[e.k].boss?e.max*.012:m.dmg,m.as||m.k,m.k==='salt'?70:60,m.x,m.y);if(m.left<=0)m.l=0}});
 }
 for(const m of S.pr)if(m.b&&m.l<=0)burst(m);
 S.pr=S.pr.filter(m=>m.l>0);
 for(const w of S.lash)w.t+=dt;S.lash=S.lash.filter(w=>w.t<.3);
 for(const b of S.beams){b.l-=dt;b.a+=b.spin*dt;if((b.tick-=dt)<=0){b.tick=.14;const own=b.x===undefined;ray(own?p.x:b.x,own?p.y:b.y,b.a,b.len,b.w,e=>hurt(e,b.dmg,own?'laser':'react',own?26:10));if(own&&S.prisms.length)split(b)}}S.beams=S.beams.filter(b=>b.l>0);
 for(const s of S.sw)s.t+=dt;S.sw=S.sw.filter(s=>s.t<.24);
 for(const b of S.bolts)b.t+=dt;S.bolts=S.bolts.filter(b=>b.t<.22);
 for(const r of S.rings){r.r+=dt*330;const at=r.at||p;r.x=at.x;r.y=at.y;if(!r.at)for(const c of S.cabs)if(!c.rang&&off(c,r.x,r.y)<r.max+40){c.rang=1;S.rings.push({at:c,x:c.x,y:c.y,r:10,max:r.max*.8,dmg:r.dmg*.8,h:{}});play('bell',c.x);mixed('siren')}
  near(r.x,r.y,r.r,e=>{if(r.h[e.id])return;r.h[e.id]=1;hurt(e,r.dmg,r.at?'react':'bell',300,r.x,r.y);if(r.evo&&!e.dead&&!E[e.k].boss&&!e.elite&&e.hp<e.max*.5){e.hp=0;slay(e)}})}
 S.rings=S.rings.filter(r=>r.r<r.max);
 passing(dt);
 for(const f of S.fires){f.l-=dt;f.t-=dt;if(f.t<=0){f.t=.4;near(f.x,f.y,f.r,e=>hurt(e,f.dmg,'oil'))}}
 {let n=0,l=0;for(const f of[...S.fires,...S.melt]){const k=wet(f,dt);n+=k;if(k&&f.led>S.t)l=1}if(n&&!(S.zapT>S.t)){S.zapT=S.t+.8;play('zap',p.x)}if(l)mixed('live')}
 S.fires=S.fires.filter(f=>f.l>0);for(const m of S.melt)m.l-=dt;S.melt=S.melt.filter(m=>m.l>0);
 for(const s of S.shots){s.x+=s.vx*dt;s.y+=s.vy*dt;s.l-=dt;const q=(s.x-p.x)**2+(s.y-p.y)**2;if(p.guard>0&&q<1600)sendBack(s);else if(q<196){s.l=0;wound(s.dmg,s.by)}else if(q<COMBO.graze**2&&q>(s.shy??1e9)&&!s.past){s.past=1;brushed()}else for(const f of S.pals)if(!f.down&&f.inv<=0&&(s.x-f.x)**2+(s.y-f.y)**2<170){s.l=0;knock(f,1);break}s.shy=q}
 S.shots=S.shots.filter(s=>s.l>0);
 for(const c of S.clash)c.t+=dt;S.clash=S.clash.filter(c=>c.t<.32);
}
/* Khuushuur is for all three: health for you, all their hearts back for your friends. Somebody lying in the snow gets up and catches up with you. */
function feast(hp){
 const p=S.p;p.hp=Math.min(B.maxhp,p.hp+hp);puff(p.x,p.y-20,['+'],C.lamp,8,46,.8);
 S.pals.forEach((f,i)=>{if(f.lost)return;
  if(f.down){raise(f);f.x=p.x-26*(i+1);f.y=p.y;for(let n=0;n<12&&UB.inside(f.x,f.y,5);n++){f.x+=(p.x-f.x)*.3;f.y+=(p.y-f.y)*.3}}
  f.hearts=PAL.hearts;f.mend=0;puff(f.x,f.y-18,['+'],C.lamp,8,46,.8)});
}
/* a note in your hand: taxi money, and something learned. At the top there is nothing left to learn, so it is worth twice the money. */
function note(v){
 const p=S.p;S.cash+=Math.round(v*(S.lv<TOP?10:20)*(1+thanked('taxi')));if(S.lv>=TOP)return;S.xp+=v;
 while(S.lv<TOP&&S.xp>=need(S.lv)){S.xp-=need(S.lv);S.lv++;S.rise={t:0,n:S.lv};p.hp=Math.min(B.maxhp,p.hp+8);if(S.phase==='play')S.pend++}
 if(S.lv===TOP){S.xp=0;p.hp=B.maxhp;say('Level 50, the last one.\nFrom now on every note is worth double.',4);play('flare');strike(1);cam.sh=8;salvo(p)}
}
function gather(dt){
 const p=S.p,two=S.duo&&!S.pals[0].down&&!S.pals[0].lost?S.pals[0]:null;                  // player two picks things up as well
 for(const g of S.gems){
  const dx=p.x-g.x,dy=p.y-g.y,q=Math.hypot(dx,dy);
  if(!g.on&&(q<B.reach||(two&&off(two,g.x,g.y)<B.reach))){g.on=true;g.s=-90}
  if(g.on){g.s=Math.min(620,(g.s||0)+dt*900);const m=Math.min(g.s*dt,q);g.x+=dx/(q||1)*m;g.y+=dy/(q||1)*m;if(q<14){g.v0=g.v;g.v=0;play('soul');note(g.v0)}}
 }
 S.gems=S.gems.filter(g=>g.v>0);
 for(const i of S.items)if(!i.laid){i.laid=1;blockers(i);for(let n=0;n<24&&UB.inside(i.x,i.y,6);n++){i.x+=(p.x-i.x)*.2;i.y+=(p.y-i.y)*.2}}      // enemies walk through buildings and you cannot, so what they drop comes out on your side
 for(const i of S.items)if(off(i,p.x,p.y)<26||(two&&off(i,two.x,two.y)<26)){
  i.got=1;
  if(i.sup)grab(i.sup);if(i.keep)keepIt(i.keep);
  if(i.k==='chest')S.chest+=i.n;
  if(i.k==='soup'){feast(30);play('soup')}
  if(i.k==='wallet'){const n=Math.round(price(SHOP[0])*rnd(...PILE.wallet.share)/100)*100;S.cash+=n;play('soul');play('chest')}
  if(i.k==='cone'){S.numb=PILE.cone.secs;play('soup')}
  if(i.k==='bucket'){const o=PILE.bucket;play('glass');play('salt');cam.sh=5;puff(p.x,p.y-26,['*',"'",'.','+','*'],C.ice,60,230,1);S.bangs.push({x:p.x,y:p.y,t:0,r:o.r*.8,c:2});
   near(p.x,p.y,o.r,e=>{if(E[e.k].still)return;e.stun=Math.max(e.stun||0,E[e.k].boss?o.secs/3:o.secs);e.fl=.2;e.strike=e.warn=0})}
  if(i.k==='speaker')toss1(p);
  if(i.k==='magnet'){for(const g of S.gems)g.on=true;play('magnet')}
  if(i.k==='flare'){play('flare');strike(1);cam.sh=9;salvo(p);ignite(p.x,p.y,vw/2);for(const e of S.en)if(!e.dead&&Math.abs(e.x-p.x)<vw/2&&Math.abs(e.y-p.y)<vh/2)hurt(e,120+age()*.4,'flare',120)}
 }
 S.items=S.items.filter(i=>!i.got);
}
function dust(dt){
 settle(dt);tread(dt);
 for(const f of fx){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vx*=.95;f.vy=f.vy*.95+20*dt;f.l-=dt}fx=fx.filter(f=>f.l>0);
 for(const n of nums){n.y-=34*dt;n.l-=dt}nums=nums.filter(n=>n.l>0);
 if(shoutT>0&&(shoutT-=dt)<=0)$('shout').textContent='';
 if(flagT>0&&(flagT-=dt)<=0)$('wave').classList.remove('on');
}

/* ------------------------------------------------------------------
   4. PICTURE: tells render.js where everything is
   ------------------------------------------------------------------ */
const cam={x:0,y:0,sh:0};
let zt=0;
/* A daytime walk: you leave at three with the sun out. It sinks as you get closer, and the street lamps come on when you are home.
   day: how much daylight, low: how low the sun is, lamps: the street lamps, 0 off to 1 on */
const DAY={from:15*60,mins:120},sun={day:0,low:0,lamps:1,of:null},ease=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
const dayMin=()=>S.phase==='dawn'||(S.early&&S.t>=S.due)?DAY.mins:Math.min(DAY.mins-1,Math.floor(DAY.mins*Math.min(1,gone()/(S.far-.06))));
function daylight(dt){
 if(!S){const want=lib?(lib.day?1:0):scene.shop||scene.at[0]==='s'?+byDay():scene.day;sun.day=nomove?want:sun.day+(want-sun.day)*(1-Math.exp(-4*dt));if(Math.abs(want-sun.day)<.004)sun.day=want;sun.low=.12;sun.lamps=1-sun.day;sun.of=null;return}
 if(!S.day){sun.day=0;sun.low=0;sun.lamps=1;return}
 const q=Math.min(1,gone()/S.far),u=S.phase==='dawn'?Math.min(1,S.endT/2.4):0,low=ease(.30,1,q)*(1-.45*u),k=sun.of===S?1-Math.exp(-1.6*dt):1;sun.of=S;
 sun.low+=(low-sun.low)*k;sun.day=(1-.16*ease(.8,1,q))*(1-.80*ease(0,1,u));sun.lamps=u>.45?(u<.62&&Math.sin(zt*60)>0?.3:1):0;
}
/* warm light at the foot of a building when the street lamps are on: colour, how strong, how wide, how far in front, and its shine in the air */
const EMBER=rgb('#ff5a14'),GILD=rgb('#ff8420'),GLOW={ger:[EMBER,.85,104,20,24],house:[EMBER,.62,98,20,0],gandan:[GILD,.68,320,46,0],gandanyellow:[GILD,.68,205,36,0],gandangate:[GILD,.68,230,30,0],prayerwheels:[GILD,.80,150,22,40],stupa:[GILD,.58,115,18,30]};
let fade=1;const w0=()=>Render.vw*zoomNow;      // fade: the picture comes up out of the dark when you get on or off, w0: how much of the street fits in at zoom 1
let murk=0;                                   // stove smoke, thicker where the gers are
function scenery(cx,cy,w,h){if(karaoke()){murk*=.96;return}let g=0;around(cx-w/2-70,cx+w/2+70,cy-h/2-10,cy+h/2+460,o=>{if(S&&S.bus&&hides(o,S.bus))return;
 if(!Models.sheet[o.n])return;Render.figure(o.n,o.x,o.y,{kind:o.k,seed:o.s,scale:o.q,z:o.z,yaw:o.a,tint:o.n==='lamp'&&juice<1?[.04,.05,.09,.88*(1-juice)]:o.t||undefined,sort:o.flat?-1e6:0});
 if(o.L)Render.light(o.x,o.y+20,o.L,C.lamp,.17);
 if(sun.lamps&&GLOW[o.n]){const g=GLOW[o.n],f=(calm?1:.94+.06*Math.sin(zt*(2+o.s*3)+o.s*40))*(g[0]===EMBER?1:juice);Render.light(o.x,o.y+g[3],g[2]*Math.sqrt(o.q),g[0],g[1]*f*sun.lamps);if(g[4])Render.halo(o.x,o.y-g[4]*.4,g[4],g[0],.26*f*sun.lamps)}
 if(o.n==='lamp'){const f=(calm?.94:o.s<.12?(Math.sin(zt*17+o.s*90)>-.4?1:.25):.94+.06*Math.sin(zt*11+o.s*9))*sun.lamps*juice;if(f)Render.light(o.x+16,o.y+8,130,C.sodium,.46*f);if(f)Render.halo(o.x+17,o.y-70,26,C.sodium,.55*f)}
 else if(o.n==='kiosk'||o.n==='busstop')Render.light(o.x,o.y+14,70,C.lamp,(S&&S.shut[shopKey(o)]?.06:.28)*(.35+.65*juice));
 else if((o.n==='car1'||o.n==='car2')&&juice<.98&&o.s<CUT.cars){const k=1-juice,a=o.a||0,c=Math.cos(a),n=Math.sin(a);for(let i=1;i<5;i++)Render.light(o.x+c*(16+i*30),o.y+4+n*(12+i*26),24+i*17,C.lamp,k*(.62-.11*i));Render.halo(o.x+c*24,o.y-7+n*10,15,C.lamp,.8*k)}
 else if(o.n==='trafficlight'&&S&&(S.t<S.green||UB.stops[S.stop].k==='cross')){const g=UB.stops[S.stop].k!=='cross';Render.halo(o.x+34,o.y-(g?42:54),g?26:18,g?C.soul:C.blood,(g?.9:.6)*juice)}
 else if(o.n==='newyeartree'){if(juice<.1)return;Render.light(o.x,o.y+16,250,C.lamp,.5*juice);Render.light(o.x,o.y+40,150,C.gold,.35*juice);const at=(x,y)=>[o.x+x*o.q,o.y-y*o.q*.79];
  for(let i=0;i<20;i++){const f=((i*7)%20)/20,r=37*(1-f*.94),a=i*2.4,b=calm?.6:.5+.5*Math.sin(zt*(2+i%3)+i*1.7);Render.halo(...at(Math.sin(a)*r,14+f*110),13*o.q/1.75,[C.blood,C.gold,C.ice,C.soul3][i%4],.75*b)}Render.halo(...at(0,133),46,C.lamp,calm?.8:.65+.25*Math.sin(zt*3))}
 else if(o.n==='palacemid'){Render.light(o.x,o.y+30,330,C.lamp,.30*juice);Render.halo(o.x,o.y-70,120,C.lamp,.16*juice)}
 else if(o.n==='ovoo'){Render.light(o.x,o.y+10,120,BLUE,.30);Render.light(o.x,o.y-30,60,C.lamp,.25)}
 else if(o.n==='ger'||o.n==='house')g++;
 else if(o.n==='arch'&&S&&S.t>=S.due){Render.light(o.x,o.y+20,190,C.lamp,.7);Render.halo(o.x,o.y-40,70,C.lamp,.6)}});
 if(S)for(const d of S.doors){if(Math.abs(d.x-cx)>w/2+60||Math.abs(d.y-cy)>h/2+90)continue;const on=!d.used||(S.warm&&S.warm.x===d.x&&S.warm.y===d.y);Render.figure(d.song?on&&!(S.dark>0)?'entrysong':'entrydark':on?'entry':'entryshut',d.x,d.y+3,{});if(d.song){if(on)neonSign(d);continue}
  if(on){Render.light(d.x+4,d.y+34,95,C.lamp,.62*(.5+.5*juice));Render.light(d.x,d.y+12,46,C.lamp,.5);Render.halo(d.x-2,d.y-18,30,C.lamp,.34+.06*Math.sin(zt*3+d.x))}}
 murk+=((S&&S.job&&(S.stage==='home'?S.stop===2:/lost|smoke/.test(doing()))?1.15:Math.min(.9,g/13))-murk)*.04}
/* the karaoke from the street: the sign over the door keeps time with what is on inside. In a power cut it is dark */
function neonSign(d){
 const R=Render,n=zt*BPS,q=n-Math.floor(n),k=S.dark>0?0:calm?.7:.5+.5*(1-q)**2,s='KAPAOKE',c=NEON[Math.floor(n/4)%2];if(!k){R.text(s,d.x,d.y-74,17,C.stone,.6);return}
 R.light(d.x+2,d.y+34,125,NEON[0],.75*k);R.light(d.x,d.y+12,56,NEON[1],.55*k);R.halo(d.x,d.y-74,58,c,.45*k);for(let i=0;i<7;i++)R.char(ch(s[i]),d.x+(i-3)*11,d.y-74-(calm?0:Math.max(0,1-Math.abs(n%7-i))*3),18,0,i%2?C.white:c,.7+.3*k,2);
 for(const s of[-1,1])for(let i=0;i<3;i++){const z=(q+i)/3;R.char(ch(i%2?'d':'b'),d.x+s*(20+z*16),d.y-26-z*40,13,s*.2,NEON[(i+1)%4],(1-z)*.9*k,2)}}
/* the people on the square, only on New Year's Eve; they step aside for you */
function revellers(cx,cy,w,h){if(cx<UB.square.x-1900)return;const p=S?S.p:demo;for(const c of UB.crowd){if(Math.abs(c.x-cx)>w/2+40||c.y<cy-h/2-10||c.y>cy+h/2+80)continue;const dx=c.x-p.x,dy=c.y-p.y,q=Math.hypot(dx,dy)||1,m=q<74?(74-q)*.8:0,x=c.x+dx/q*m,y=c.y+dy/q*m;
 Render.figure(c.n,x,y,{t:nomove?c.s:zt*(.35+c.s*.3)+c.s*9,seed:c.s,scale:1.02+c.s*.12,tint:c.s<.4?undefined:[[.95,.62,.30,.26],[.35,.62,.95,.24],[.90,.90,.95,.22]][Math.floor(c.s*50)%3]});Render.light(x,y,14,[0,0,0],0,.36)}}
/* somebody standing inside a wall is drawn in front of it, so nothing can hide there */
const inFront=UB.front;
/* Monitor and Keyboard keep a few steps behind you, never on top of you. The title screen has its own pair. */
const pals=crew('hood'),line=(x,y)=>(S?S.pals:pals).forEach((f,i)=>{f.x=x-40*(i+1);f.y=y+(i?7:-5);f.a=0});
function follow(p,g){
 let l=p;for(const f of g){if(f.down||f.lost||f.dash>0||(S&&S.duo&&f.n==='pal1'))continue;const dx=l.x-f.x,dy=l.y-f.y,q=Math.hypot(dx,dy)||1,m=q>f.k?q-f.k:q<f.k*.78?q-f.k*.78:0;
  if(m){f.x+=dx/q*m;f.y+=dy/q*m;f.w+=Math.abs(m)/70;f.a=Math.atan2(dy,dx)}
  if(q>400){f.x=l.x-f.k;f.y=l.y}l=f}
}
function friends(g){
 for(const f of g){
  if(f.down){const n=6,c=Math.min(n,Math.floor(f.help/PAL.help*n)),b=.5+.5*Math.sin(zt*5);Render.figure(f.look+'down',f.x,f.y,{edge:1,scale:1.05,sort:inFront(f.x,f.y)});Render.light(f.x,f.y,75,C.lamp,.26+.14*b);
   if(!S||S.phase==='play')Render.text('['+'+'.repeat(c)+'-'.repeat(n-c)+']',f.x,f.y-30,16,C.gold);continue}
  const two=S&&S.duo&&f.n==='pal1';if(two){const k=f.shove>0?Math.sin(Math.min(1,f.shove/.26)*Math.PI)*11:0;Render.figure(f.look,f.x+Math.cos(f.aim)*k,f.y+Math.sin(f.aim)*k*.8,{edge:1,yaw:f.shove>0?f.aim:f.a,t:f.w,seed:.38,scale:1.1,hit:f.inv>TWO.safe-.18&&f.inv<=TWO.safe||(f.inv>0&&Math.floor(f.inv*12)%2)?.8:0,sort:3,...(f.shove>0?0:stands(1,f.look))});
   Render.light(f.x,f.y,70,C.soul2,.3);Render.text('2',f.x,f.y-74,20,C.soul2);if(f.guard>0)for(let i=0;i<14;i++){const a=i/14*6.283,r=40-f.guard/PARRY.open*14;Render.char(ch(i%2?'[':']'),f.x+Math.cos(a)*r,f.y-10+Math.sin(a)*r*.94,16,0,C.soul2,.8,1)}
   Render.text('['+'#'.repeat(f.hearts)+'-'.repeat(PAL.hearts-f.hearts)+']',f.x,f.y+12,12,C.soul2);continue}
  Render.figure(f.look,f.x,f.y,{edge:1,yaw:f.a,t:f.w,seed:f.k*.01,scale:f.dash>0?1.14:1,hit:f.inv>PAL.safe-.18?1:0,sort:f.dash>0?4:inFront(f.x,f.y),...(S?stands(S.pals.indexOf(f)+1,f.look):0)});
  if(!S)continue;if(f.n==='pal1'&&f.rest<=0)Render.halo(f.x+Math.cos(f.a)*11,f.y-24,15,C.soul2,.4);   // the screen lights up when Monitor is ready to step in
  if(f.hearts<PAL.hearts)Render.text('['+'#'.repeat(f.hearts)+'-'.repeat(PAL.hearts-f.hearts)+']',f.x,f.y+11,11,f.n==='pal1'?C.soul2:C.lamp);
 }
}
/* Each stop has a night of its own, all about as bright as plain night: lilac at the crossroads, green and icy blue windows in the two
   khoroolols. Where the light is warm (Gandan, the ger streets, the arch) the night only loses its blue, and the gold and the orange come
   from the temples, the stoves and the windows themselves. In between it is the ordinary blue. */
const NIGHT={cross:[1.20,.86,1.26],gandan:[1.34,1.00,.90],gers:[1.36,.96,.80],fourth:[.64,1.13,1.02],third:[.64,.97,1.44],fixer:[.64,.97,1.44],arch:[1.36,1.02,.84],beatles:[1.26,.90,1.14],post:[.66,1.02,1.36],statue:[1.32,1.02,.86],tengis:[1.12,.80,1.36],ovoo:[.68,1.00,1.40],granny:[1.38,.96,.78],enebish:[.70,1.12,1.06]},REACH={cross:2100,gandan:1750,gers:1550,fourth:1900,third:1900,fixer:1900,arch:1250,beatles:1800,post:1700,statue:1800,tengis:1800,ovoo:1700,granny:1400,enebish:1700};
function tone(x,y){const c=[1,1,1],w=UB.stops.map(s=>{if(!NIGHT[s.k])return 0;const q=Math.max(0,Math.min(1,1.35*(1-Math.hypot(s.x-x,s.y-y)/REACH[s.k])));return q*q*(3-2*q)}),sum=Math.max(1,w.reduce((a,b)=>a+b));
 w.forEach((q,i)=>{if(q)for(let j=0;j<3;j++)c[j]+=(NIGHT[UB.stops[i].k][j]-1)*q/sum});return c}
/* on the other walks the smoke comes with the Chimney */
let fume=0;const fumes=dt=>fume+=((S.en.some(e=>e.k==='widow'&&!e.dead)?.9:0)-fume)*(1-Math.exp(-.9*dt));
/* where the walk ends: a ring on the snow, pale while it is still shut, gold and bright when you can go in. The arch has its lamp instead */
function finishLine(t){
 const o=goal();if(S.stop<lastStop()||o.k==='arch'||S.phase!=='play')return;const on=S.t>=S.due,c=on?C.gold:C.stone,b=calm?1:.85+.15*Math.sin(t*5);
 Render.light(o.x,o.y,on?190:120,on?C.lamp:C.ice,on?.75*b:.22);if(o.door){Render.figure(on?'entry':'entryshut',o.door[0],o.door[1]+3,{});if(on)Render.light(o.door[0]+4,o.door[1]+30,110,C.lamp,.8)}
 ringOf(o.x,o.y,GOAL,c,on?.95:.45,t*(on?.5:.08));if(on){ringOf(o.x,o.y,GOAL-20,C.lamp,.5,-t*.4);if(!atGoal(S.p))beacon(o,t,40,30,C.gold)}}
function env(x,y,o){const e={x,y,power:juice,t:zt,flash:storm.f,dawn:0,day:sun.day,rain:1,lx:0,ly:0,lr:150,glow:1,dim:1,smoke:0,...o};if(calm){e.calm=1;e.rain*=.6}return e}
function zoomStep(dt){if(Math.abs(zoomNow-zoomTo)>.002){zoomNow+=(zoomTo-zoomNow)*(nomove?1:1-Math.exp(-(cue?8:3.2)*dt));Render.zoom(zoomNow)}else if(zoomNow!==zoomTo)Render.zoom(zoomNow=zoomTo)}
const ch=s=>s.charCodeAt(0);

/* The three of you leave footprints that slowly fill with snow, kick up a little powder, and breathe: a cloud at every breath, and
   when you stop you stand properly instead of freezing in the middle of a step. Pictures only, like the falling. */
const TREAD={gap:20,secs:17,max:330,wheel:11},PUFF={every:2.7,walk:1.5,stand:.25};
let prints=[],powder=[],air=[],feet=[];
const fluff=(l,x,y,vx,vy,secs,z,c)=>{if(l.length<150)l.push({x,y,vx,vy,l:secs,m:secs,z,c,r:hash(x|0,y|0,7)*6})};
function tread(dt){
 const p=S.p,ride=riding(),out=!S.warm&&S.phase==='play';
 [p,...S.pals].forEach((o,i)=>{
  const f=feet[i]||(feet[i]={x:o.x,y:o.y,s:1,n:0,still:0,b:i*.9,sx:o.x,sy:o.y}),on=out&&!S.bus&&!o.down&&!o.lost&&!(i&&ride),d=Math.hypot(o.x-f.x,o.y-f.y),v=Math.hypot(o.x-f.sx,o.y-f.sy)/dt;f.sx=o.x;f.sy=o.y;
  f.still=Math.max(0,Math.min(1,f.still+(v<9?dt/PUFF.stand:-dt*9)));
  if(!on||d>130){f.x=o.x;f.y=o.y}
  else if(d>=(ride?TREAD.wheel:TREAD.gap)){
   const a=Math.atan2(o.y-f.y,o.x-f.x),nx=-Math.sin(a),ny=Math.cos(a);f.x=o.x;f.y=o.y;f.s=-f.s;f.n++;
   if(slick(o.x,o.y)<.2){const road=UB.road(o.x,o.y)<-3;if(prints.length>=TREAD.max)prints.shift();
    if(ride)for(const s of[-1,1])prints.push({x:o.x+nx*s*11,y:o.y+6+ny*s*8,a,t:0,k:road?.5:1,w:1});
    else{prints.push({x:o.x+nx*f.s*4.6,y:o.y+1+ny*f.s*3.4,a,t:0,k:road?.45:1});
     if(!road||ride)for(let j=0;j<2;j++){const h=hash(f.n,i,j),g=hash(f.n,i,j+5);fluff(powder,o.x+nx*f.s*4+(h-.5)*8,o.y,-Math.cos(a)*(8+22*h)+(g-.5)*22,-Math.sin(a)*(5+10*h)-10-16*g,.32+.25*g,9+4*h,j?'.':"'")}}}
  }
  if(!on||(ride&&!i)){f.b=0;return}
  const was=f.b;f.b+=dt/(f.still>.5?PUFF.every:PUFF.walk);if(Math.floor(f.b)===Math.floor(was))return;
  const a=i?o.a:Math.atan2(p.fy,p.fx),c=Math.cos(a),n=Math.sin(a),up=i?39:45;                        // out it comes
  if(n>-.75)for(let j=0,m=f.still>.5?7:4;j<m;j++){const h=hash(f.b|0,i,j),g=hash(f.b|0,i,j+9);fluff(air,o.x+c*(9+j*1.6),o.y-up+n*3,c*(10+17*h)+WIND.x*.35,n*5-4-8*g+WIND.y*.2,1+.8*h,7+4*g,'o~.oO~.'[j])}
 });
 for(const m of prints)m.t+=dt;while(prints.length&&prints[0].t>TREAD.secs)prints.shift();
 for(const f of powder){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=90*dt;f.vx*=.95;f.l-=dt}powder=powder.filter(f=>f.l>0);
 for(const f of air){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vx*=.975;f.l-=dt}air=air.filter(f=>f.l>0);
}
/* the pose of somebody who stands still, chest going up and down; undefined while they walk */
const stands=(i,n)=>{const f=feet[i];if(!f||f.still<1||!Models.sheet[n])return;const q=Math.sin(f.b*Math.PI*2);return{t:(POSE+.5)/Models.sheet[n].n,fall:nomove?undefined:[0,1-.012*q,1+.026*q,0]}},POSE=0;
function ground(){
 const day=sun.day,shade=day>.5?C.print:C.dent;
 for(const m of prints){const q=m.t/TREAD.secs,a=(1-q*q)*m.k;if(Math.abs(m.x-S.p.x)>vw/2+20||Math.abs(m.y-S.p.y)>vh/2+20)continue;
  Render.mark(ch(m.w?'=':'!'),m.x,m.y,m.w?17:15,m.w?m.a:m.a+Math.PI/2,shade,(day>.5?.55:.62)*a,0,m.w?1:1.25)}
 for(const f of powder)Render.mark(ch(f.c),f.x,f.y,f.z,f.r,day>.5?C.white:C.ice,Math.min(1,f.l/f.m*1.5)*(day>.5?.95:.7),0);
}
function breath(){const day=sun.day>.5;for(const f of air){const q=1-f.l/f.m,a=Math.min(1,q*6)*(1-q);Render.halo(f.x,f.y,f.z*(.9+1.5*q),C.breath,a*(day?.6:.17));Render.char(ch(f.c),f.x,f.y,f.z*(.8+.9*q),f.r+q,day?C.white:C.breath,a*.95,4)}}
/* one falling enemy: a jolt, over it goes, a small bounce, then it comes apart */
function settle(dt){for(const f of fallen){f.t+=dt;if(f.t<f.l*.5){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vx*=.93;f.vy*=.93}}fallen=fallen.filter(f=>f.t<f.l);
 for(const f of chips){if(f.wait>0){f.wait-=dt;continue}f.x+=f.vx*dt;f.y+=f.vy*dt;f.vx*=.95;f.vy=f.vy*.95+20*dt;f.l-=dt}chips=chips.filter(f=>f.l>0)}
function downed(f){
 if(f.air){tumble(f);return}
 if(f.well){const q=f.t/f.l;Render.figure(f.n,f.x,f.y+q*3,{edge:1,yaw:f.yaw,t:f.f+f.t*3,scale:f.z*(1-.3*q),seed:f.s,sort:-6,fall:[nomove?0:f.side*q*.5,1-.25*q,1-.92*q*q,0]});return}
 const q=f.t/f.l,o=(a,b)=>Math.max(0,Math.min(1,(q-a)/(b-a))),jolt=q<.16&&!nomove?Math.sin(q/.16*Math.PI):0,rise=TIP.rise[f.k],sink=TIP.sink[f.k],roll=TIP.roll[f.k];let a=0,w=1+.14*jolt,h=1-.18*jolt,z=0,c=o(.46,1);
 if(rise){a=f.side*.16*q;w=1-.28*q;h=1+.4*q;z=30*q*q;c=o(.05,.95)}else if(sink){w=1+.35*o(.05,.5);h=1-.75*o(.05,.55);c=o(.2,1)}
 else if(roll){const u=o(.08,.46);h*=Math.cos(Math.PI*u*u);a=nomove?0:f.side*.14*Math.sin(o(.46,.66)*Math.PI);z=Models.sheet[f.n].frames[0][0].ay*f.z*Math.max(0,-h)+(nomove?0:14*Math.sin(u*Math.PI))}
 else{const u=o(.08,.46);a=f.side*(1.48*u*u-(nomove?0:.15*Math.sin(o(.46,.62)*Math.PI)))}
 Render.figure(f.n,f.x,f.y,{edge:1,yaw:f.yaw,t:f.f,scale:f.z,z,hit:q<.12?1:0,kind:rise?2:0,seed:f.s,sort:inFront(f.x,f.y)-4,tint:f.elite?[1,.12,.2,.20]:undefined,fall:[a,w,h,c]});
 Render.light(f.x+f.side*f.r*(a?1:0)*o(.2,.46),f.y,f.r*1.7,[0,0,0],0,.42*(1-c));
}
/* the trolleybus in the street, with what it costs over the door, and a bar while you pay */
function standing(t){
 const R=Render;for(const b of busStops()){
  if(S.rode[b.i]||Math.abs(b.x-S.p.x)>vw/2+130||Math.abs(b.y-S.p.y)>vh/2+140)continue;const lit=!(S.dark>0),go=letOn(b),on=lit&&go>0,k=paying/BUS.pay,n=8;
  R.figure('trolley',b.x,b.y,{yaw:b.a,seed:.3,sort:inFront(b.x,b.y)+4,tint:lit?undefined:[.04,.05,.09,.55]});R.light(b.x,b.y+4,120,[0,0,0],0,.35);
  if(on)R.light(b.dx,b.dy,95,C.lamp,.62);
  if(lit){R.halo(b.x+b.c*66,b.y+b.n*50-10,18,C.lamp,.5);for(let i=1;i<4;i++)R.light(b.x+b.c*(66+i*34),b.y+b.n*(56+i*30),30+i*15,C.lamp,.34-.07*i)}
  if(!go)continue;ringOf(b.dx,b.dy,24,on?C.gold:C.stone,on?.8:.35,t*.4);if(go>0)R.text(num(fare())+' T',b.dx,b.dy-58,17,on?C.gold:C.stone);
  if(k>0){const v=Math.ceil(k*n);R.text('['+'='.repeat(v)+' '.repeat(n-v)+']',b.dx,b.dy-76,18,C.gold)}
 }
}
/* what must not be drawn while you are inside: whatever is where the bus is, and everything on this side of it */
const hides=(o,b)=>o.flat?Math.abs(o.x-b.x)<BUS.L+70&&Math.abs(o.y-b.y)<64:o.y>b.y-62&&o.y<b.y+520;
/* the inside: the walls with their windows, the driver, the lights, and the town going by */
function interior(t){
 const R=Render,b=S.bus,u=calm?0:b.jolt>0?6*Math.min(1,b.jolt*2):0,blink=!calm&&b.arc>.2&&Math.floor(b.arc*40)%2?.25:1,lamps=(.62+.10*Math.sin(t*37)*(calm?0:.4))*blink;
 R.light(b.x,b.y+70,330,[0,0,0],0,.5);
 for(let i=0;i<BUS.pieces;i++){const x=b.x+i*64-288,door=BUS.doors.includes(i);R.figure(door?b.open>.5?'tb_open':'tb_door':b.holes['u'+i]?'tb_hole':'tb_wall',x,b.y+BUS.wall,{sort:-4});
  R.figure(i===1||i===8?'tb_wheel':'tb_side',x,b.y+46,{t:-b.road/88,sort:4});if(b.holes['d'+i])for(let j=0;j<5;j++)R.char(ch('^'),x-24+j*12,b.y+42,12+j%3*3,0,C.ice,.8,2)}
 R.figure('tb_wall',b.x-352,b.y+BUS.wall,{sort:-5});R.figure('tb_side',b.x-352,b.y+46,{sort:4});R.light(b.x-352,b.y+4,80,TUBE,lamps*.5);R.figure('tb_front',b.x-BUS.L-14,b.y+22,{sort:-50});R.figure('tb_back',b.x+BUS.L,b.y+22,{sort:-50,alpha:1});for(const x of[-200,-72,72,200])R.figure('tb_pole',b.x+x,b.y-16,{sort:-1});
 /* the tubes along the ceiling, and the signs and headlights that go by outside */
 for(let i=0;i<8;i++)R.light(b.x-294+i*84,b.y+4,88,TUBE,lamps*(b.holes['u'+(i+1)]?.75:1));
 for(let i=0;i<5;i++){const x=((i*236+b.road)%1180+1180)%1180-590,c=NEON[(i+Math.floor((b.road-x)/1180)+40)%4];if(Math.abs(x)<BUS.L+90){R.light(b.x+x,b.y-16,120,c,.62*(1-.55*sun.day));if(Math.abs(x)<BUS.L-10)R.halo(b.x+x,b.y-68,24,c,.30)}}
 for(let i=0;i<21;i++){const x=b.x-290+i*29,s=Math.sin(t*2.3+i*.8)*1.3-u;R.char(ch('|'),x+s*.5,b.y-74,13,-s*.05,C.stone,.75);R.char(ch('O'),x+s,b.y-65,12,0,C.gold,.8,2)}
 /* how fast it goes: snow and lights in streaks, over and under it */
 const v=b.v/BUS.speed;if(v>.1)for(let i=0;i<34;i++){const h=hash(i,3,5),x=((h*1500+b.road*(1.1+h*.7))%1500+1500)%1500-750,y=i%2?88+hash(i,4,5)*150:-118-hash(i,4,6)*120;for(let j=0;j<2+v*3;j++)R.char(ch('-'),b.x+x-j*9,b.y+y,12+h*5,0,h>.8?C.lamp:C.ice,(.42-j*.08)*v,1)}
 for(const s of[-1,1])for(let i=0;i<60;i++){const x=b.x-590+i*20;R.char(ch('-'),x,b.y-168+s*4+Math.abs(((x+b.road)%240+240)%240-120)*.05,11,0,C.stone,.45)}
 if(b.arc>0){R.halo(b.x+270,b.y-166,60*b.arc/.35,C.white,1);R.light(b.x+270,b.y-60,300,C.ice,b.arc*2.4);for(let i=0;i<9;i++)R.char(ch(i%2?'*':"'"),b.x+270+Math.cos(i*2.4)*(.35-b.arc)*150,b.y-166+Math.sin(i*2.4)*(.35-b.arc)*110+(.35-b.arc)*70,14,i,i%2?C.white:C.ice,b.arc*2.8,2)}
}
/* the room: padded walls, the sofas, the screen that sings along, and lights that keep time */
function parlour(t){
 const R=Render,b=S.bus,n=Math.floor(b.beat),q=b.beat-n,on=b.st!=='end',k=!on?0:calm?.4:(1-q)**2,L=KAR.L,wall=b.y+BUS.wall,y=b.y+b.low+14;
 for(let i=0;i<KAR.pieces;i++){const x=b.x+i*64-L+32;if(i===KAR.tv[0])R.figure('kr_tv',b.x,wall,{sort:-4});else if(!KAR.tv.includes(i))R.figure(KAR.doors.includes(i)?b.open>.5?'kr_open':'kr_door':i%2?'kr_sofa':'kr_sofa2',x,wall,{sort:-4});R.figure('kr_side',x,y,{sort:4})}
 for(const s of[-1,1]){R.figure('kr_end',b.x+s*(L+2),b.y+22,{sort:-50});R.figure('kr_box',b.x+s*(L-24)-(s>0?64:0),b.y-34,{sort:-3,scale:1+.05*k})}
 R.light(b.x,b.y+10,340,C.lamp,on?.30:.8);for(let i=0;i<9;i++)R.light(b.x-L+28+i*57,b.y-10+(i%2)*26,84,NEON[(i+n)%4],on?.30+.62*k:.1);
 if(b.open>.4&&b.door)R.light(b.x+L-32,b.y-18,70,C.lamp,.8*b.open);
 /* the ball, and its spots going round the room */
 const bx=b.x-L*.62,by=b.y-92;for(let i=0;i<4;i++)R.char(ch('|'),bx,by-14-i*10,12,0,C.stone,.7);for(let r=0;r<4;r++)for(let i=-2;i<3;i++){const w=Math.sqrt(Math.max(0,1-((r-1.5)/2.1)**2));if(Math.abs(i)<=2*w+.3)R.char(ch(':#*+'[(i+r+Math.floor(t*4)+40)%4]),bx+i*4.6*w,by-7+r*5,9,0,(i+r+Math.floor(t*3))%3?C.steel:C.white,.95,1)}R.halo(bx,by,20,C.white,.25+.3*k);
 if(on)for(let i=0;i<16;i++){const u=((hash(i,2,9)+t*.035*(i%2?1:-1))%1+1)%1,v=hash(i,5,9);R.light(b.x-L+20+u*(2*L-40),b.y-26+v*62,11+hash(i,7,9)*7,i%3?NEON[i%4]:C.white,.55+.4*k)}
 /* what is on the screen: a syllable for every beat. The ones you hit are gold, and next to them how many in a row */
 const sy=wall-31;R.light(b.x,wall+20,100,C.soul2,on?.55:.2);
 if(b.fizz>0)for(let i=0;i<26;i++)R.char(ch('#%=*'[Math.floor(hash(i,Math.floor(t*30),3)*4)]),b.x-50+hash(i,Math.floor(t*30),4)*100,sy-11+hash(i,Math.floor(t*30),5)*24,12,0,i%2?C.white:C.ice,.8,1);
 else if(b.st==='win'){const u=Math.min(1,b.q/1.9),s=String(Math.round(b.score*u*u));R.text(s,b.x,sy,u<1?28:32+4*k,b.score>=65?C.gold:C.white);R.halo(b.x,sy,70,C.gold,u<1?.2:.5);for(let i=0;i<5;i++)R.char(ch('*'),b.x-52+i*26,sy-18,13,0,b.score*u>=i*20+10?C.gold:C.off,1,2)}
 else if(b.st==='end')R.text('0:00',b.x,sy,22,C.stone);
 else if(b.st==='go')for(let i=0;i<7;i++)R.char(ch('KAPAOKE'[i]),b.x+(i-3)*14,sy-(i===n%7?3:0),21,0,NEON[(i+n)%4],.95,2);
 else{const bar=n-n%4;for(let i=0;i<4;i++){const g=b.sung.includes(bar+i),now=n%4===i;R.text('LA',b.x-41+i*27.5,sy-6-(now&&!calm?3*k:0),now?19:16,g?C.gold:now?C.white:C.mauve,g||now?1:.6)}R.text(b.row>1?'x'+b.row:'- - - -',b.x,sy+11,b.row>1?15:11,b.row>1?C.gold:C.mauve,b.row>1?1:.6)}
 if(b.crack&&!(b.fizz>0))for(let i=0;i<9;i++)R.char(ch('/\\'[i%2]),b.x+22+i*3.4,sy-14+i*3.1+(i%2)*2,11,0,C.steel,.75,1)}
/* the ring at your feet: it closes on every beat, and a hit that was on it turns it gold */
function metronome(o){
 const b=S.bus;if(!o||o.down||o.lost||b.st==='go'&&b.q<1||b.st==='end'||b.st==='win')return;const q=b.beat-Math.floor(b.beat),near=Math.min(q,1-q)/BPS<=KAR.near;
 ringOf(o.x,o.y,19,near?C.white:C.led,near?.95:.4,0);ringOf(o.x,o.y,19+44*(1-q),C.led,.12+.7*q*q,0);if(o.lit>0){ringOf(o.x,o.y,22+(.3-o.lit)*190,C.gold,o.lit/.3,0);Render.light(o.x,o.y,90,C.gold,o.lit*2.6)}}
/* out of the window: up over the roof, or down in front of it, and then they lie in the snow while the bus drives on */
function tumble(f){
 const t=f.t,g=640,[vx,vy,vz]=f.air,z0=26,land=(vz+Math.sqrt(vz*vz+2*g*z0))/g,k=Math.min(t,land),z=Math.max(0,z0+vz*k-g*k*k/2),s=vx<0?-1:1,x=f.x+vx*k,y=f.y+vy*k,a=nomove?1.45:t<land?1.45+k/land*6.283:1.45+6.283,c=Math.max(0,Math.min(1,(t-f.l+.5)/.5));
 Render.figure(f.n,x,y,{edge:1,yaw:f.yaw,t:f.f,scale:f.z,z:z+(t<land?0:4),seed:f.s,sort:vy<0?-30:30,fall:[s*a,1,1,c]});Render.light(x,y,f.r*1.7,[0,0,0],0,.4*(1-c));
 if(t<land)for(let i=1;i<5;i++)Render.char(ch("'"),x-vx*.02*i,y-z-20+(vz-g*k)*.012*i,17-i*2,i,C.ice,.7-i*.13,1);else if(t-land<.4)for(let i=0;i<8;i++){const q=i/8*6.283,r=(t-land)*90;Render.char(ch('*'),x+Math.cos(q)*r,y+Math.sin(q)*r*.5-6,14,q,C.ice,.9-(t-land)*2.2,1)}
}
/* a shock that jumps from one to the next, and a circle that has just been closed */
function strips(b){
 const R=Render,a=Math.max(0,Math.min(1,1-b.t/.22)),c=b.c?RGB3[(b.c-1)%3]:C.led;
 if(b.ring){const l=b.ring;let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const[x,y]of l){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
  R.light((x0+x1)/2,(y0+y1)/2,Math.max(x1-x0,y1-y0)*.9,b.c?C.white:C.led,.75*a);const p=l.map(([x,y])=>({x,y}));let k=0;
  for(let y=y0;y<=y1;y+=15)for(let x=x0+(k++%2)*8;x<=x1;x+=16)if(within1(p,x,y)){const h=hash(Math.round(x/8),Math.round(y/8),Math.floor(b.t*(calm?5:24))+30);if(h<.55)R.char(ch('#=+*:'[Math.floor(h*9)]),x,y,17,0,b.c?RGB3[Math.floor(h*97)%3]:h<.2?C.white:C.led,a*.9,1)}return}
 const n=Math.max(2,Math.round(Math.hypot(b.x-b.x0,b.y-b.y0)/12));let x=b.x0,y=b.y0-14;
 for(let i=1;i<=n;i++){const k=i/n,j=i<n?1:0,nx=b.x0+(b.x-b.x0)*k+(hash(i,b.s,5)-.5)*16*j,ny=b.y0-14+(b.y-b.y0)*k+(hash(i,b.s,6)-.5)*16*j,g=Math.atan2(ny-y,nx-x);R.char(ch('|'),(x+nx)/2,(y+ny)/2,17,g+Math.PI/2,i%2?C.white:c,a,2);x=nx;y=ny}
 R.halo(b.x,b.y-14,22,c,.8*a);R.light(b.x,b.y,40,c,.5*a)}
/* what the conductor is about to do: a small ! while she gets ready, a big one when you can hit back, tickets, or a red X down the aisle */
function telling(e,t){
 const R=Render,y=e.y-96,w=e.warn;
 if(w===1){R.halo(e.x,y,50,C.blood,.8);R.text('!!!',e.x,y,42,!calm&&Math.floor(t*18)%2?C.white:C.blood)}else if(w===2)R.text(e.k==='singer'?'d b':'[=]',e.x,y,30,C.gold);else if(w)R.text(w===3?'X':'!',e.x,y,w===3?50:22,w===3?C.blood:C.stone);
 if(w===3||e.st==='hit'&&e.act==='fine')for(let i=1;i<10;i++)R.char(ch('X'),e.x+e.dx*i*24,e.y+e.dy*i*17,17+(i+Math.floor(t*12))%3*2,0,C.blood,.75-i*.05,2);
 if(bagUp(e)&&e.st!=='hit'){const a=Math.atan2(S.p.y-e.y,S.p.x-e.x);for(let i=-3;i<4;i++)R.char(ch(')'),e.x+Math.cos(a+i*.24)*34,e.y-20+Math.sin(a+i*.24)*30,21,a+i*.24,C.steel,.8,2)}}
/* everybody in there */
function riders(t){
 const R=Render,p=S.p;for(const e of S.en){
  const d=E[e.k],n=S.eve&&e.k==='zombie'?'party':e.k,to=e.st==='fly'?(e.vx0<0?Math.PI:0):Math.atan2(p.y-e.y,p.x-e.x),s=Math.cos(to)<0?-1:1,big=d.boss?1.12:1.18,o={edge:1,yaw:to,t:e.a*1.6,scale:big*e.z,hit:struck(e),seed:e.id*.137%1,sort:0};
  if(e.st==='sit'){R.figure(n,e.x,e.y+6,{...o,t:.1,yaw:e.id%2?.5:Math.PI-.5,fall:[0,1,.74,0],z:2,edge:0,sort:-6});continue}
  if(e.st==='fly'){const k=Math.min(1,e.q/.3),h=e.way==='up'||e.way==='low'?30*Math.sin(k*1.6):14+8*Math.sin(e.q*5);R.figure(n,e.x,e.y,{...o,z:h,fall:[s*(nomove?1.2:Math.min(1.7,e.q*7)),1,1,0],sort:e.way==='low'?20:4});R.light(e.x,e.y,e.r*1.7,[0,0,0],0,.4);for(let i=1;i<6;i++)R.char(ch('='),e.x-e.vx0*.016*i,e.y-24-h-e.vy0*.016*i,17-i,Math.atan2(e.vy0,e.vx0),C.lamp,.7-i*.12,1);continue}
  const lean=e.st==='open'?-.34:e.reel>0?-.42*Math.min(1,e.reel*3):e.st==='wind'?-.26*Math.min(1,e.q*4):e.st==='hit'?.42:0;
  R.figure(n,e.x,e.y,{...o,fall:[s*lean,1,1,0],tint:e.warn>=1?[1,.16,.2,.38+(calm?.12:.25*Math.sin(t*34))]:undefined});R.light(e.x,e.y,e.r*(d.boss?1.6:1.7),[0,0,0],0,.42);
  if(d.boss)telling(e,t);else if(e.warn)R.text('!',e.x,e.y-66,30,C.blood);
  if(e.stun>0||e.st==='open')for(let i=0;i<5;i++){const a=i/5*6.283+t*5;R.char(ch('*'),e.x+Math.cos(a)*e.r*(d.boss?.8:1.2),e.y-(d.boss?90:60)+Math.sin(a)*5,16,a,C.lamp,.95,2)}
 }
}
/* what a friend does, once a wave */
function helped(t){
 const R=Render,g=S.glare,b=S.burst;
 if(g){const u=g.t/1.1,a=(1-u)**2,D=Math.hypot(vw,vh)*.62;R.light(g.x,g.y+20,D,C.white,(calm?.7:1.7)*a);R.halo(g.x,g.y,170*(1-u*.4),C.white,a);for(let i=0;i<30;i++){const q=i/30*6.283+.1,c=Math.cos(q),s=Math.sin(q);for(let j=0;j<9;j++){const r=26+j*30+u*150;R.char(ch('|#=|-'[(i+j)%5]),g.x+c*r,g.y+s*r*.9,15+j*1.5,q+Math.PI/2*((i+j)%5%3?0:1),i%3?C.white:C.soul2,a*(1-j/10),1)}}}
 if(b){const u=Math.min(1,b.t/HELP.secs),r=HELP.ring*(1-(1-u)**2),a=Math.max(0,1-Math.max(0,b.t-HELP.secs*.6)/(HELP.secs*.4+.25));R.light(b.x,b.y,r*1.2,C.gold,.5*a);
  for(let k=0;k<2;k++)for(let i=0;i<26;i++){const q=i/26*6.283+(k?.12:0)+b.t*(k?-1.2:1.2),z=Math.max(12,r-k*26);R.char(ROWS.charCodeAt((i*7+k*5)%26),b.x+Math.cos(q)*z,b.y-12+Math.sin(q)*z*.94,k?21:30,0,k?C.lamp:C.gold,a*(k?.7:1),2)}}
}
/* the speaker: up in an arc, then its ring, its light and the notes */
function songs(t){
 const R=Render;for(const b of S.bombs){const k=Math.min(1,b.t/BOMB.fly),z=k<1?70*Math.sin(k*Math.PI):0,u=Math.max(0,(b.t-BOMB.fly)/BOMB.secs),on=b.lit>0;
  R.figure('speaker',b.x,b.y,{edge:1,scale:1.3+(on?.12:0),z:z+(k<1?6:0),fall:k<1&&!nomove?[k*9.4,1,1,0]:undefined,hit:on?.6:0,sort:inFront(b.x,b.y)});R.light(b.x,b.y+2,22,[0,0,0],0,.42);
  if(k<1){for(let i=1;i<6;i++)R.char(ch('.'),b.x-(b.x1-b.x0)*.035*i,b.y-z-14+i*2,17-i*2,0,C.soul2,.8-i*.13,1);continue}
  R.light(b.x,b.y,on?190:110,on?C.blood:C.soul2,on?.75:.3);if(on)R.halo(b.x,b.y-14,46,C.blood,.85);ringOf(b.x,b.y,BOMB.r,C.blood,.25+.55*u*(on?1:.55),t*.5);
  for(let i=0;i<3;i++){const q=((b.t*.9+i/3)%1),r=20+q*120;ringOf(b.x,b.y,r,C.soul2,(1-q)*.5)}
  R.text('!'.repeat(1+Math.min(2,Math.floor(u*3))),b.x,b.y-52-(on?4:0),20+10*u,on?C.white:C.blood)}
}
function loose(t){
 const R=Render;for(const o of S.kicks){if(Math.abs(o.x-S.p.x)>vw/2+50||Math.abs(o.y-S.p.y)>vh/2+70)continue;const v=Math.hypot(o.vx,o.vy),a=Math.atan2(o.vy,o.vx),roll=o.k==='kbin'&&v>30;
  R.figure(o.k==='klid'&&v<30?'lidflat':o.k,o.x,o.y,{edge:v>30?1:-1,t:o.a*(o.k==='ktyre'||o.k==='klid'?1:0),scale:1.12,z:roll?5+3*Math.abs(Math.sin(o.a*5)):0,fall:roll&&!nomove?[(o.vx<0?-1:1)*(1.35+.25*Math.sin(o.a*7)),1,1,0]:undefined,sort:inFront(o.x,o.y),hit:!o.go&&Math.floor(t*2.4)%5===0?.25:0});R.light(o.x,o.y+2,20,[0,0,0],0,.42);
  if(v>60){for(let i=1;i<7;i++)R.char(ch(o.k==='kice'?'=':'-'),o.x-Math.cos(a)*i*11,o.y-7-Math.sin(a)*i*9+(i%2?4:-4),17-i,a,o.k==='kice'?C.ice:C.bone,Math.min(.8,v/420)*(1-i*.13),1);if(o.n>1)R.text('x'+o.n,o.x,o.y-46,20+Math.min(18,o.n*1.6),o.n>=KICK.strike?C.fire:C.gold);if(v>200)R.light(o.x,o.y,o.n>=KICK.strike?130:70,o.k==='kice'?C.ice:o.n>=KICK.strike?C.fire:C.gold,.45)}
  else if(!store('kicked')&&off(o,S.p.x,S.p.y)<170)R.char(ch('v'),o.x,o.y-44-(nomove?0:Math.abs(Math.sin(t*4))*6),24,0,C.gold,.95,2)}
}
function render(dt=0){
 const R=Render,p=S.p,t=S.t;zt+=dt;zoomStep(dt);
 const bus=S.bus,look=looking();cam.x=p.x;cam.y=p.y;zoomTo=ZOOM.play;if(glide){glide.k-=dt*1.2;const q=ease(0,1,glide.k);cam.x+=glide.x*q;cam.y+=glide.y*q;if(glide.k<=0)glide=null}if(fade<1)fade=Math.min(1,fade+dt*2.2);
 if(bus){const w=Math.max(0,LEN()+70-Render.vw/2);const fly=S.en.find(e=>e.way==='rear'),to=Math.max(-w,Math.min(w,(fly?fly.x-60:bus.rear>0?bus.x+300:p.x+p.face*18)-bus.x));bus.cam=(bus.cam??to)+(to-(bus.cam??to))*(1-Math.exp(-(fly?9:5)*dt));cam.x=bus.x+Math.max(-w,Math.min(w,bus.cam));cam.y=bus.y-12;if(bus.punch>0)bus.punch-=dt;if(bus.rear>0)bus.rear-=dt;zoomTo=Math.min(1.9,Math.max(1.15,base*BUS.zoom*Math.min(1,w0()/(2*LEN()+130)*1.9)/base))+(bus.punch>0&&!calm?.22:0)}
 if(look){cam.x+=(cue.e.x-cam.x)*look;cam.y+=(cue.e.y-24-cam.y)*look;zoomTo=ENTER.zoom*(bus?1.25:1)}
 cam.sh*=Math.exp(-9*dt);const q=shaking?cam.sh*.55:0;
 const vx=cam.x+rnd(q,-q),vy=cam.y-10+rnd(q,-q),late=S.eve?0:Math.max(0,Math.min(1,(t/SHIFT-.82)/.18));
 daylight(dt);dim(dt);const dawn=S.day?sun.low:S.phase==='dawn'&&!S.eve&&S.stage==='home'?late*.3+(1-late*.3)*Math.min(1,S.endT/2.6):late*.3,rain=S.eve?1:S.day?.3:Math.max(0,1-Math.max(0,t/SHIFT-.93)/.07);
 R.begin();scenery(vx,vy,R.vw,R.vh);if(S.eve)revellers(vx,vy,R.vw,R.vh);
 if(karaoke()){parlour(t);metronome(p);if(S.duo)metronome(S.pals[0])}else if(bus)interior(t);else{torch(p,dt);finishLine(t);standing(t);strange(t)}

 /* the three of you */
 const yaw=Math.atan2(p.fy,p.fx),hurtNow=p.inv>0&&(calm?.35:Math.floor(p.inv*14)%2);
 ground();
 friends(riding()||S.warm?S.pals.filter(f=>f.down):S.pals);
 if(riding())taxi(p,yaw,t);
 else if(S.warm){const n=8,v=Math.ceil((1-S.warm.t/DOOR.secs)*n);R.text('['+'='.repeat(Math.max(0,v))+' '.repeat(Math.min(n,n-v))+']',S.warm.x,S.warm.y-86,18,C.lamp)}
 else if(S.phase==='dead'){const k=Math.min(1,S.endT*2);R.figure(suit(S.who,S.box),p.x,p.y,{crown:crowned(),yaw,t:0,alpha:1-k,tint:[.9,.1,.15,.6]})}
 else if(p.sunk>0);
 else if(p.shove>0&&!S.box){const k=Math.sin(Math.min(1,p.shove/.26)*Math.PI),d=9+17*k;R.figure(suit(S.who,1),p.x,p.y,{crown:crowned(),edge:1,yaw:p.aim,t:p.walk/2,scale:1.2,seed:.42,sort:3});R.figure('pcbox',p.x+Math.cos(p.aim)*d,p.y+Math.sin(p.aim)*d*.8,{z:7,scale:1.2+.12*k,hit:p.met===2?.45:0,sort:Math.sin(p.aim)<-.3?0:5})}
 else R.figure(suit(S.who,S.box),p.x,p.y,{crown:crowned(),edge:1,yaw,t:p.walk/2,scale:1.2,hit:+hurtNow,seed:.42,sort:3,...(bus&&p.hitT>0&&!nomove?{fall:[p.face*.34*Math.min(1,p.hitT/BUS.every)**2,1,1,0]}:stands(0,suit(S.who,S.box)))});
 const L=S.w.lantern&&!S.warm&&!bus?stats('lantern'):null,lamp=60*(L?L.area:1),lr=150+(L?lamp*.75:0),fl=calm?1:1+Math.sin(t*9)*.025+Math.sin(t*23)*.018;
 if(L)for(let i=0,n=Math.round(lamp/3);i<n;i++){const a=i/n*6.283+t*.3,j=Math.sin(i*2.4+t*4);R.char(ch(i%3?'.':"'"),p.x+Math.cos(a)*(lamp+j*3),p.y+Math.sin(a)*(lamp+j*3)*.94-3,11,0,L.lv===6?C.fire:C.lamp,.45+.4*j,1)}

 /* everything in the way */
 if(!S.en.some(e=>e.k==='micro'&&e.st!=='full'&&!e.dead))callout();
 if(bus)riders(t);else for(const e of S.en){
  if(Math.abs(e.x-vx)>vw/2+130||Math.abs(e.y-vy)>vh/2+190)continue;
  if(e.k==='micro'){calling(e,t,vx,vy);continue}
  const d=E[e.k],y=e.vx!==undefined?Math.atan2(e.vy,e.vx):Math.atan2(p.y-e.y,p.x-e.x),fast=e.warn?0:d.spd/46;
  R.figure(S.eve&&e.k==='zombie'?'party':e.k==='mimic'&&(e.warn||e.lick||e.strike)?'mimicbite':e.k,e.x,e.y,{edge:1,yaw:d.still||e.k==='mimic'?0:y,t:e.a*(e.k==='bat'?2.6:Math.min(2.1,.75*fast+.35)),scale:1.18*e.z,hit:struck(e),kind:e.k==='ghost'||e.k==='widow'?2:0,seed:e.id*.137%1,sort:inFront(e.x,e.y),tint:e.elite?[1,.12,.2,.20]:e.warn?[1,.2,.2,.4+.3*Math.sin(t*30)]:S.sup.mum>0&&!d.still?[.45,.75,1,.30]:undefined});
  R.light(e.x,e.y,e.r*1.7,[0,0,0],0,.42);
  if(e.cover>S.t){const w=e.r+9,a=.6+.3*Math.sin(t*7+e.id);R.char(ch('['),e.x-w,e.y-15,24,0,C.blood,a,2);R.char(ch(']'),e.x+w,e.y-15,24,0,C.blood,a,2)}
  if(e.trick==='guard'){const r=TRICK.guard.r*.94,k=e.stun>0?.16:1,n=34;for(let i=0;i<n;i++){const q=i/n*6.283+t*.35;R.char(ch(i%2?'=':'#'),e.x+Math.cos(q)*r,e.y+Math.sin(q)*r*.92,14,q+1.57,C.blood,(.42+.2*Math.sin(t*4+i))*k,0)}R.light(e.x,e.y,r*1.2,C.blood,.13*k)}
  if(e.trick==='split'){const w=4+3*Math.sin(t*6);for(const s of[-1,1])R.figure(S.eve&&e.k==='zombie'?'party':e.k,e.x+s*w,e.y,{edge:1,yaw:y,t:e.a*fast+.35,scale:1.18*e.z*.96,seed:e.id*.137%1+s*.1,sort:inFront(e.x,e.y)-1,tint:[1,.12,.2,.34]});for(let i=0;i<5;i++)R.char(ch(i%2?'/':'\\'),e.x+(i%2?2:-2),e.y-8-i*11,14,0,C.white,.45+.45*Math.sin(t*9+i),1)}
  if(e.trick==='thief'){const n=e.bag||e.loot?7:3;for(let i=0;i<n;i++){const q=i/n*6.283+t*3;R.char(ch('T'),e.x+Math.cos(q)*(e.r+12),e.y-26+Math.sin(q)*9,15,0,C.gold,.95,Math.sin(q)<0?0:2)}if(e.bag)R.text(num(e.bag),e.x,e.y-74,20,C.gold);if(e.away>0)R.light(e.x,e.y,110,C.gold,.3)}
  if(e.elite||d.boss)R.light(e.x,e.y-6,e.r*3.4,C.blood,.26);
  if(e.k==='knight'||e.k==='hound'||e.k==='meter'){const a=Math.cos(y)<0?-1:1,b=e.k==='hound'?3:e.k==='meter'?2.3:1;if(juice<.98)for(let i=1;i<5;i++)R.light(e.x+Math.cos(y)*(20*b+i*34),e.y+4+Math.sin(y)*(14*b+i*30),(22+i*15)*Math.sqrt(b),C.lamp,(1-juice)*(.6-.11*i));R.light(e.x+a*26*b,e.y+3,24*b,C.lamp,.34);R.halo(e.x+a*19*b,e.y-8*b,9*b,C.lamp,.35)}
  if(e.k==='snap'){if(t-(e.lit??-9)<.3)R.light(e.x,e.y,520,C.white,1.1*(1-(t-e.lit)/.3));R.halo(e.x+(Math.cos(y)<0?-1:1)*22,e.y-40,e.warn?34:14,e.warn?C.white:C.lamp,e.warn?.55+.4*Math.sin(t*22):.5)}
  if(e.warn)R.text(e.k==='snap'?String(e.n||3):d.boss?'!!!':e.elite||e.k==='mimic'?'!!':'!',e.x,e.y-(d.boss?88:e.k==='mimic'?98:e.elite?76:56),e.k==='snap'?44:d.boss?30:e.elite?26:20,e.k==='snap'?C.gold:C.blood);
  if(e.stun>0&&!(S.sup.mum>0)&&!S.hush)for(let i=0;i<5;i++){const a=i/5*6.283+t*5;R.char(ch('*'),e.x+Math.cos(a)*e.r*1.1,e.y-(d.boss?84:e.elite?70:44)+Math.sin(a)*6,16,a,C.lamp,.95,2)}
  if(e.lob){const w=e.warn?Math.min(1,e.ai/.5):0;thrown(e.k==='zombie'?'b':'i',e.x+Math.cos(y)*9,e.y-22-w*24,13+w*7,w*3)}
  if(e.k==='lid'||e.k==='mimic')antics(e,t);
  if(e.elite){const n=8,v=Math.max(0,Math.min(n,Math.ceil(e.hp/e.max*n)));R.text('['+'#'.repeat(v)+'-'.repeat(n-v)+']',e.x,e.y+13,11,C.blood)}
 }
 for(const f of fallen)downed(f);
 loose(t);if(look)R.light(cue.e.x,cue.e.y+6,190,C.lamp,.9*look);
 /* taxi money and things to pick up */
 for(const g of S.gems){const big=g.v>=20?2:g.v>=3?1:0,c=[C.soul,C.soul2,C.soul3][big],y=g.y-5+Math.sin(t*4+g.x)*1.6;R.halo(g.x,y,[11,15,22][big],c,.42);R.char(ch('T'),g.x,y,[12,14,18][big],0,c,1,2);if(big)R.light(g.x,g.y,26+big*10,c,.12)}
 for(const i of S.items){R.figure(i.k,i.x,i.y,{edge:-1,z:Math.max(0,Math.sin(t*3)*3+3),scale:1.1,hit:calm?.1:Math.floor(t*3)%4===0?.35:0,sort:inFront(i.x,i.y)});const c=i.sup?C.gold:i.keep?C.soul3:i.k==='chest'?C.lamp:({speaker:C.soul2,magnet:C.soul2,wallet:C.gold,cone:C.soul3,bucket:C.ice})[i.k]||C.fire;R.light(i.x,i.y,60,c,.36);R.halo(i.x,i.y-12,34,c,.22+.08*Math.sin(t*5))}

 if(S.job&&task().draw)task().draw(S.job,UB.stops[S.stop],t);
 /* prayer wheels: a slow glow until you turn them, then they keep turning */
 for(const w of S.wheels){if(Math.abs(w.x-p.x)>vw/2+90||Math.abs(w.y-p.y)>vh/2+90)continue;const a=w.on?.5:.28+.16*Math.sin(t*4);R.light(w.x,w.y+8,100,C.lamp,a);R.halo(w.x,w.y-18,62,C.lamp,a*.5);
  if(w.on)for(let i=0;i<5;i++)for(let j=0;j<3;j++){const q=(t-w.on)*3.2+i*.7+j*2.09,c=Math.cos(q);if(Math.sin(q)>-.15)R.char(ch(j?'|':'!'),w.x-35+i*17.6+c*5,w.y-18,17,0,C.white,.75*Math.max(.15,Math.sin(q)),1)}}
 /* your box, on the ground or on somebody's shoulder */
 if(S.box){const b=S.box;R.light(b.x,b.y,80,C.lamp,.42);R.halo(b.x,b.y-14,40,C.lamp,.30+.14*Math.sin(t*9));R.figure('pcbox',b.x,b.y,{edge:1,z:b.by?30:Math.max(0,16-b.t*40),scale:1.15,sort:b.by?6:inFront(b.x,b.y),hit:calm?.15:Math.floor(t*5)%3===0?.4:0});if(b.by)R.text(String(Math.ceil(b.left)),b.x,b.y-76,24,C.blood)}

 /* tools */
 if(calm)R.soft(.5);
 for(const q of S.strip){                       // one colour until it is evolved, then all of them run along it
  const e=S.w.led&&S.w.led.lv===6,k=Math.min(1,q.l*2.5),run=((q.i-Math.floor(t*22))%9+9)%9,on=calm?.5:q.out?Math.floor(t*30)%2:run<2?1:.45,c=q.out?C.white:e?SOFT3[ledOf(q)]:C.led;
  R.mark(ch('='),q.x,q.y,13,q.a,c,k*(.5+.3*on),1,1.5);R.mark(ch('-'),q.x,q.y,11,q.a,C.white,k*(.25+.55*on),1,1.4);R.light(q.x,q.y,26,c,(q.out?.7:.17+.12*on)*k);if(q.out&&q.i%2===0)R.halo(q.x,q.y,15,c,.4*k*on)}
 for(const m of S.men){                         // it starts to shake just before it goes
  const u=m.l<.7&&!nomove?Math.sin(t*60)*1.6:0,g=Math.min(1,m.t*5),n=Math.round(m.pull*.16);R.light(m.x,m.y+4,34,[0,0,0],0,.4);R.light(m.x,m.y,m.pull*.8,m.evo?SPARK[2]:C.ice,.30);
  R.figure((m.evo?'winterman':'snowman')+(m.off?'0':''),m.x+u,m.y+4,{scale:(m.evo?1.25:1.1)*(.5+.5*g)*Math.sqrt(m.big||1),sort:inFront(m.x,m.y),hit:m.l<.7&&(calm||Math.floor(t*12)%2)?calm?.3:.8:0});
  for(let i=0;i<n;i++){const a=i/n*6.283+t*.5;R.char(ch('.'),m.x+Math.cos(a)*m.pull*.94,m.y+Math.sin(a)*m.pull*.88,14,0,C.ice,.4*g,1)}}
 for(const f of[...S.melt,...S.fires]){        // water: a few waves, and lightning all over it while the strip is in it
  const a=Math.min(1,f.l*2),z=f.live>0,n=Math.round(f.r/(z?5:9)),k=Math.floor(t*(z?calm?4:16:1.4));
  if(z){const c=f.c?RGB3[Math.floor(t*(calm?1:6))%3]:C.led;R.light(f.x,f.y,f.r*1.7,c,.55+(calm?0:.2*Math.sin(t*31)));R.halo(f.x,f.y-4,f.r*1.05,c,.22);
   for(let j=0;j<4;j++){let q=hash(j,k,f.r|0)*6.283,r=f.r*hash(k,j)*.9,x=f.x+Math.cos(q)*r,y=f.y+Math.sin(q)*r*.92;for(let i=0;i<6;i++){const u=q+Math.PI+(hash(i,j,k)-.5)*2.4;R.char(ch(i%2?'/':'\\'),x,y-3,15,u,i%3?c:C.white,a*.95,1);x+=Math.cos(u)*f.r*.2;y+=Math.sin(u)*f.r*.18}}}
  else if(f.dmg)continue;
  for(let i=0;i<n;i++){const q=hash(i,f.x|0)*6.283,r=f.r*Math.sqrt(hash(i,f.y|0,3))*.86;R.char(ch(hash(i,k,5)>.5?'~':'-'),f.x+Math.cos(q)*r+Math.sin(t*1.3+i)*2,f.y+Math.sin(q)*r*.92,12+hash(i,7)*4,0,z?C.white:C.ice,a*(z?.8:.42),1)}}
 for(const f of S.fires){
  const n=Math.ceil(f.r/8),m=Math.ceil(f.r/9),k=Math.floor(t*(calm?4:10)),a=Math.min(1,f.l*2);
  R.light(f.x,f.y,f.r*2.1,C.lamp,(.20+.06*Math.sin(t*17+f.s))*a);R.halo(f.x,f.y-6,f.r*1.1,C.lamp,.09*a);
  for(let y=-m;y<=m;y++)for(let x=-n;x<=n;x++){const d=Math.hypot(x*8,y*9)/f.r;if(d>1)continue;const h=hash(x,y,f.s+k);if(h<.52+d*.34)continue;const rise=(t*2.2+hash(x,y,f.s))%1;R.char(ch(h>.86?'S':h>.72?'~':h>.6?'o':"'"),f.x+x*8,f.y+y*9-rise*15,12+h*4,(h-.5)*.8,rise>.6?C.stone:h>.76?C.lamp:C.fire,a*(1-rise)*.8,1)}
 }
 if(S.w.crows&&(S.w.crows.on||S.w.crows.lv===6)&&!(S.w.crows.gone>S.t)&&S.phase==='play'&&!S.warm&&!bus){const s=stats('crows');for(let i=0;i<s.n;i++){const [x,y]=crowAt(i,s.n,s,S.w.crows),dir=s.lv===6&&i%2?-1:1,a=Math.atan2(y-p.y,x-p.x)+Math.PI/2*dir;R.figure('crow',x,y+8,{yaw:Math.cos(a)<0?Math.PI:0,t:t*2.4+i*.21,scale:1.05,z:4,sort:20})}}
 drawPassing(t);
 for(const m of S.pr){
  if(m.k==='head'){R.light(m.x,m.y+4,24*m.z,[0,0,0],0,.35);R.halo(m.x,m.y-16,15*m.z,C.ice,.3);R.char(ch('O'),m.x,m.y-16,27*m.z,t*9,C.white,1,2);R.char(ch('='),m.x+Math.cos(t*9)*6*m.z,m.y-16+Math.sin(t*9)*6*m.z,10*m.z,t*9,C.fire,1,4);for(let i=1;i<4;i++)R.char(ch('.'),m.x-m.vx*.02*i,m.y-15-m.vy*.02*i,15,0,C.white,.6-i*.15,4);continue}
  if(m.k==='shard'){const a=Math.atan2(m.vy,m.vx);R.halo(m.x,m.y-10,10,C.ice,.35);R.char(ch('>'),m.x,m.y-10,17,a,C.white,1,2);R.char(ch('-'),m.x-m.vx*.02,m.y-10-m.vy*.02,13,a,C.ice,.5,5);continue}
  if(m.k==='dive'){R.light(m.x,m.y+4,16,[0,0,0],0,.3);R.figure('crow',m.x,m.y+8,{yaw:m.vx<0?Math.PI:0,t:t*3.4+m.r,scale:1.05,z:4,sort:20});continue}
  if(m.k==='print'&&m.fire){const a=t*7+m.dmg+m.vx;R.halo(m.x,m.y-12,15,C.lamp,.5);R.char(ch('#'),m.x,m.y-12,17*m.z,Math.sin(a)*.6,C.lamp,.95,2);R.char(ch('^'),m.x,m.y-19-3*Math.sin(t*20+m.vx),14*m.z,0,C.fire,.9,5);R.light(m.x,m.y,30,C.lamp,.25);continue}
  if(m.k==='print'){const a=t*7+m.dmg+m.vx;R.char(ch('#'),m.x,m.y-12,19*m.z,Math.sin(a)*.6,C.white,.95,1);R.char(ch('='),m.x,m.y-12,14*m.z,Math.sin(a)*.6,C.off,1,1);R.halo(m.x,m.y-12,12,C.steel,.35);R.char(ch('-'),m.x-m.vx*.03,m.y-12-m.vy*.03,12,Math.atan2(m.vy,m.vx),C.steel,.4,1);continue}
  if(m.k==='shove'){R.light(m.x,m.y,46,C.lamp,.34);thrown(m.ch,m.x,m.y-12,20,t*16);const a=Math.atan2(m.vy,m.vx);for(let i=1;i<6;i++)R.char(ch('='),m.x-m.vx*.013*i,m.y-12-m.vy*.013*i,15,a,C.lamp,.75-i*.13,1);continue}
  if(m.k==='wreath'){R.figure('wreath',m.x,m.y+10,{t:t*2.6,scale:m.z,z:4});R.light(m.x,m.y,50*m.z,[C.soul3,C.soul,C.soul2][Math.floor(t*5+m.x*.01)%3>=0?Math.floor(t*5)%3:0],.20);continue}
  if(m.k==='bones'){const a=Math.atan2(m.vy,m.vx);R.light(m.x,m.y+4,20*m.z,[0,0,0],0,.35);R.halo(m.x,m.y-8,17*m.z,C.lamp,.4);R.figure('bones',m.x,m.y+4,{t:t*3+m.dmg,scale:m.z,z:5,sort:18});for(let i=1;i<4;i++)R.char(ch('-'),m.x-m.vx*.017*i,m.y-9-m.vy*.017*i,13,a,C.bone,.55-i*.14,1);continue}
  if(m.k==='disc'){const c=hue(SPARK,t*9);R.light(m.x,m.y,38*m.z,m.evo?C.soul2:C.steel,.30);R.halo(m.x,m.y-8,24*m.z,m.evo?C.soul2:c,.34);R.figure('disc',m.x,m.y+6,{t:t*3.4,scale:m.z,z:6,sort:18});if(m.zap>0){const j=Math.floor(t*18);for(let i=0;i<3;i++){const a=hash(i,j,m.vx|0)*6.283;R.char(ch(i%2?'/':'\\'),m.x+Math.cos(a)*15*m.z,m.y-8+Math.sin(a)*13*m.z,14,a,C.white,.9,5)}R.halo(m.x,m.y-8,20*m.z,C.ice,.4)}continue}
  if(m.k==='candle'){const c=SPARK[m.c],a=Math.atan2(m.vy,m.vx);R.light(m.x,m.y,70,c,.5);R.halo(m.x,m.y-12,22,c,.9);R.char(ch('0'),m.x,m.y-12,19,t*7,C.white,1,2);for(let i=1;i<7;i++)R.char(ch(i%2?'*':'.'),m.x-m.vx*.014*i+Math.sin(i*3+t*20)*2,m.y-12-m.vy*.014*i+i*i*.25,15-i,a,i<3?C.lamp:c,.9-i*.12,1);continue}
  const a=Math.atan2(m.vy,m.vx);R.halo(m.x,m.y-12,12,C.ice,.5);R.char(ch('O'),m.x,m.y-12,15,t*9,C.white,1,2);for(let i=1;i<4;i++)R.char(ch('-'),m.x-m.vx*.016*i,m.y-12-m.vy*.016*i,13,a,C.ice,.6-i*.15,1);
 }
 for(const s of S.sw){
  const q=s.t/.24,lead=s.a+(q*2-1)*s.half*s.d,cy=p.y-12;R.light(p.x+Math.cos(lead)*s.r*.7,cy+Math.sin(lead)*s.r*.7,70,C.steel,.34*(1-q));
  for(let j=0;j<15;j++){const a=lead-j*.075*s.d*(s.half>2?1.7:1);if(Math.abs(a-s.a)>s.half+.1)continue;const f=(1-j/15)*(1-q*.35);
   for(let r=s.r*.40;r<=s.r;r+=7.5){const e=(r/s.r-.4)/.6;R.char(ch(j<2&&e>.8?'#':'-'),p.x+Math.cos(a)*r,cy+Math.sin(a)*r,12+e*5,a+Math.PI/2,j<3?C.white:C.ice,f*(.25+.75*e),1)}}
 }
 /* the mouse goes out on its cable and comes back */
 for(const w of S.lash){const u=w.t/.3,out=u<.4?1-(1-u/.4)**3:1-((u-.4)/.6)**2,L=w.len*out,c=Math.cos(w.a),n=Math.sin(w.a),y0=p.y-13,k=Math.round(L/7),bend=(1-u)*15*w.s;let mx=p.x,my=y0,lx=p.x,ly=y0;
  for(let i=1;i<=k;i++){const f=i/k,q=Math.sin(f*7-u*9)*bend*Math.sin(f*Math.PI);lx=mx;ly=my;mx=p.x+c*L*f-n*q;my=y0+n*L*f+c*q;if(S.w.whip&&S.w.whip.lv===6){if(i%2)R.char(ch('.'),mx,my,17,0,C.soul,.9*(1-u*.6),1)}else R.char(ch('-'),mx,my,17,Math.atan2(my-ly,mx-lx),C.steel,1-u*.4,2);if(w.live&&hash(i,Math.floor(t*30))>.62)R.char(ch(i%2?'/':'\\'),mx+(hash(i,3)-.5)*12,my+(hash(i,7)-.5)*12,14,f*9+t*20,C.white,.9*(1-u*.5),5)}
  R.light(mx,my+13,55,C.steel,.4*(1-u));R.halo(mx,my,20,u<.45?C.blood:C.steel,.55*(1-u));R.figure('mouse',mx,my+17,{yaw:w.a,z:4,scale:1.15,sort:20})}
 /* the laser, or what a disco ball makes of it */
 {const all=S.beams,top=Math.max(0,...all.map(b=>b.c<0?0:b.l));
 for(const b of all){const k=Math.min(1,b.l*6),cs=Math.cos(b.a),n=Math.sin(b.a),y0=p.y-14;
  if(b.c<0){const x0=b.x??p.x,y1=b.y===undefined?y0:b.y-12,c=b.hue?DISCO[b.hue-1]:C.laser;for(let d=b.x===undefined?16:4;d<b.len;d+=9)R.char(ch('-'),x0+cs*d,y1+n*d,17,b.a,c,k*.95,5);for(let d=24;d<b.len;d+=22)R.halo(x0+cs*d,y1+n*d,11,c,.20*k);for(let d=40;d<b.len;d+=60)R.light(x0+cs*d,y1+14+n*d,40,c,.24*k);R.halo(x0+cs*b.len,y1+n*b.len,15,c,.65*k);continue}
  if(b.l<top-.01)continue;                      // the next ones are already there, in the same place
  /* a soft ray, and the little lights of a mirror ball that wander over the snow under everybody */
  const c=DISCO[b.c%3],far=b.len,v=k*(1+1.3*sun.day);
  for(let d=26;d<far;d+=12){const u=d/far;R.halo(p.x+cs*d,y0+n*d,8+7*u,c,(.22-.10*u)*v)}
  for(let d=34;d<far;d+=34)R.light(p.x+cs*d,y0+12+n*d,24+16*d/far,c,.28*v);
  for(let i=0;i<5;i++){const u=((i+hash(i,b.c,3)*.6)/5+t*.09)%1,d=30+u*(far-30),o=(hash(i,b.c,5)-.5)*(8+16*u);R.mark(ch(i%2?'*':'o'),p.x+cs*d-n*o,y0+12+n*d+cs*o,10+5*u,t+i,C.white,.6*k*Math.min(1,(1-u)*5,u*6),1)}
  R.light(p.x+cs*far,y0+12+n*far,42,c,.45*v);R.halo(p.x+cs*far,y0+n*far,17,c,.36*v)}
 if(top>0){R.halo(p.x,p.y-74,22,C.white,.30);for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const s=hash(i,j,Math.floor(t*5+hash(i,j,7)*9));R.char(ch('#'),p.x+i*7,p.y-74+j*8,i&&j?9:11,0,s>.72?C.white:s>.35?C.steel:C.stone,1,2)}}}
 for(const r of S.rings){const n=Math.round(r.r*6.283/8.5),a=Math.max(0,1-r.r/r.max),c=r.evo?C.blood:C.lamp;R.light(r.x,r.y,r.r*1.35,c,.32*a);
  for(let i=0;i<n;i++){const g=i/n*6.283,x=Math.cos(g),y=Math.sin(g);R.char(ch(')'),r.x+x*r.r,r.y-8+y*r.r*.94,20,g,c,.35+.65*a,1);if(r.r>24)R.char(ch(')'),r.x+x*(r.r-13),r.y-8+y*(r.r-13)*.94,14,g,c,.5*a,1);if(r.r>44&&i%2)R.char(ch('.'),r.x+x*(r.r-25),r.y-8+y*(r.r-25)*.94,12,0,c,.45*a,1)}}
 for(const b of S.bolts){
  if(b.arc||b.ring){strips(b);continue}
  const a=1-b.t/.22;let x=b.x,y=b.y;R.light(b.x,b.y,95,C.ice,.62*a);R.halo(b.x,b.y-4,34,C.ice,.5*a);
  for(let i=0;y>vy-vh/2-30&&i<60;i++){const nx=x+(hash(i,b.s,5)-.5)*26,ny=y-15,g=Math.atan2(ny-y,nx-x);R.char(ch('|'),(x+nx)/2,(y+ny)/2,16,g+Math.PI/2,i%3?C.ice:C.soul2,a*.9,1);R.char(ch('|'),(x+nx)/2,(y+ny)/2,13,g+Math.PI/2,C.ice,a*.6,1);if(i%3===0)R.halo(nx,ny,20,C.ice,.16*a);
   if(hash(i,b.s,8)<.22){let bx=nx,by=ny,s=hash(i,b.s,9)<.5?-1:1;for(let k=0;k<4;k++){const ex=bx+s*(5+hash(k,b.s,i)*9),ey=by+9,w=Math.atan2(ey-by,ex-bx);R.char(ch('|'),(bx+ex)/2,(by+ey)/2,15,w+Math.PI/2,C.ice,a*(.8-k*.18),1);bx=ex;by=ey}}x=nx;y=ny}
  for(let i=0;i<10;i++){const g=i/10*6.283;R.char(ch(i%2?'*':"'"),b.x+Math.cos(g)*b.r*b.t*6,b.y+Math.sin(g)*b.r*b.t*5,13,g,C.white,a,1)}
 }
 if(calm)R.soft(1);for(const s of S.shots){if(s.ch==='n'){const c=s.back?C.gold:NEON[Math.floor(s.l*5)%2?0:2];R.light(s.x,s.y,40,c,.5);R.halo(s.x,s.y-24,20,c,.6);R.char(ch(Math.floor(s.l*4)%2?'d':'b'),s.x,s.y-24,30,Math.sin(s.l*9)*.35,c,1,2);continue}if(s.ch==='i'||s.ch==='b'){R.light(s.x,s.y,34,C.blood,.22);R.halo(s.x,s.y-10,17,C.blood,.6);thrown(s.ch,s.x,s.y-10,19,t*9);continue}if(s.ch==='t'){const c=SPARK[(s.l*7|0)%4];R.light(s.x,s.y,34,s.back?C.lamp:C.blood,.35);R.halo(s.x,s.y-26,17,s.back?C.lamp:C.blood,.5);R.char(ch('='),s.x,s.y-26,24,Math.atan2(s.vy,s.vx)+Math.sin(s.l*22)*.5,c,1,2);R.char(ch(':'),s.x,s.y-26,15,0,C.white,.9,1);continue}R.light(s.x,s.y,40,C.blood,.30);R.halo(s.x,s.y-10,19,C.blood,.8);R.char(ch(s.ch==='o'?'@':'*'),s.x,s.y-10,17,t*6,C.lamp,1,2)}
 if(calm)R.soft(.5);if(p.guard>0&&S.phase==='play'){const k=p.guard/PARRY.open,r=40-k*14;for(let i=0;i<16;i++){const a=i/16*6.283;R.char(ch(i%2?'[':']'),p.x+Math.cos(a)*r,p.y-10+Math.sin(a)*r*.94,17,0,C.lamp,.35+.6*k,1)}R.light(p.x,p.y,60,C.lamp,.3*k)}
 for(const c of S.clash){const k=c.t/.32,rr=(c.clean?100:70)*Math.sqrt(k)+12,n=Math.round(rr*6.283/(c.clean?11:15));R.light(c.x,c.y,rr*1.6,c.clean?C.white:C.lamp,(c.clean?.75:.3)*(1-k));if(c.clean)R.halo(c.x,c.y-10,60,C.lamp,.8*(1-k));
  for(let i=0;i<n;i++){const a=i/n*6.283;R.char(ch(c.clean?i%2?'#':'*':')'),c.x+Math.cos(a)*rr,c.y-10+Math.sin(a)*rr*.94,c.clean?18:15,a,c.clean?C.lamp:C.bone,1-k,1)}}
 if(S.w.wrap&&S.w.wrap.n&&S.phase==='play'&&!S.warm)for(let j=0;j<S.w.wrap.n;j++){const n=12+j*4,r=21+j*7;for(let i=0;i<n;i++){const a=i/n*6.283+t*(j%2?-.7:.7),b=Math.sin(a)*r*.9;R.char(ch('o'),p.x+Math.cos(a)*r,p.y-13+b,15,0,C.white,.85-j*.1,b>0?2:0);if(i%3===0)R.halo(p.x+Math.cos(a)*r,p.y-13+b,9,C.ice,.45)}}
 if(S.numb>0&&S.phase==='play'){const n=16,v=Math.ceil(S.numb/PILE.cone.secs*n);R.light(p.x,p.y,80,C.ice,.4);for(let i=0;i<n;i++){const a=i/n*6.283-1.57;R.char(ch(i<v?'*':'.'),p.x+Math.cos(a)*30,p.y-12+Math.sin(a)*28,i<v?18:12,t*2,i<v?C.ice:C.off,i<v?.95:.5,1)}}
 superb(p,t,vh);helped(t);
 fireworks(dt,vx,vy,R.vw,R.vh,!S.eve?S.phase==='dawn'&&S.stage!=='home'?5:0:S.phase==='dawn'?8:.7+1.1*gone()/S.far+(S.early||S.p.x>UB.square.x-1100?1:0));
 if(S.eve&&S.early&&S.phase==='play'&&S.due-t<10){const n=S.due-t,u=1-n%1;R.text(String(Math.ceil(n)),p.x,p.y-118,calm?74:92-22*Math.min(1,u*4),C.gold,Math.min(1,(1-u)*3))}
 if(calm)R.soft(1);breath();
 for(const f of fx.concat(chips))if(!f.mute&&!(f.wait>0))R.char(ch(f.ch),f.x,f.y,f.z||11,(f.r||0)+f.l*3,f.col,Math.min(1,f.l/f.m*1.6),2);
 for(const n of nums)if(!pocket&&!calm||n.pts||n.big||n.co)R.text(n.s,n.x,n.y-16,n.pts?23:n.co?20:n.big?15.5:12.5,n.pts?C.gold:n.co?C.soul:n.safe?C.off:n.big?C.lamp:C.bone,Math.min(1,n.l*3));
 if(S.phase==='play'){
  const n=8,v=Math.max(0,Math.min(n,Math.ceil(p.hp/B.maxhp*n)));R.text('['+'#'.repeat(v)+' '.repeat(n-v)+']',p.x,p.y+13,13,C.blood);if(v<n)R.text(' '.repeat(v+1)+'-'.repeat(n-v)+' ',p.x,p.y+13,13,C.off);
  if(!bus&&armed()&&p.wait>0&&p.guard<=0){const c=Math.floor(charge(p)*n);R.text('['+'='.repeat(c)+' '.repeat(n-c)+']',p.x,p.y+28,16,C.gold);if(c<n)R.text(' '.repeat(c+1)+'-'.repeat(n-c)+' ',p.x,p.y+28,16,C.off)}
  else if(armed()&&p.pop>0){const k=p.pop/.5;R.text('[#]',p.x,p.y+30-(calm?0:(1-k)*6),18+(calm?0:12*k*k),C.gold,Math.min(1,k*2.5));R.light(p.x,p.y,70,C.gold,.35*k)}
  for(const i of S.items)if(i.k==='chest'){pointer(i,'chest',T('Upgrade box'),C.lamp,6);beacon(i,t+i.x,40,24,C.lamp,'+'+i.n)}else if(i.sup)pointer(i,i.k,T(SUPER[i.sup].name),C.gold,5);
  if(!bus)for(const e of S.en)if(E[e.k].boss)pointer(e,e.k,T(E[e.k].boss),C.blood,2);
  let leads=0;
  if(!bus)for(const b of busStops())if(b.i===S.stop&&!S.rode[b.i]&&!S.job&&!S.early&&S.t>0&&off(b,p.x,p.y)<1900)pointer(b,'trolley',T('Trolleybus: {}',tug(fare())),C.soul2,4);
  if(aim&&!bus){const a=Math.atan2(aim.y-p.y,aim.x-p.x);aimA+=Math.atan2(Math.sin(a-aimA),Math.cos(a-aimA))*(1-Math.exp(-9*dt));if(!(aim.home&&atGoal(p)))R.char(ch('^'),p.x+Math.cos(aimA)*72,p.y-14+Math.sin(aimA)*72,32,aimA+Math.PI/2,C.ice,.9,2),leads=1}
  if(stall&&!S.box&&!bus)pointer(stall,'kiosk',T(S.dead?'Kiosk: warm your phone':'Kiosk'),C.lamp,S.dead?3:7);
  if(!bus&&!S.box&&!S.warm&&!S.job){const d=S.doors.find(o=>o.song&&!o.used);if(d&&off(d,p.x,p.y)<1500)pointer(d,'entrysong',T('Karaoke'),C.led,4)}
  if(p.hp<B.maxhp*.6&&!S.box&&!S.warm&&!bus){let d=null,m=1100;for(const o of S.doors){const q=o.used||o.song?1e9:off(o,p.x,p.y);if(q<m){m=q;d=o}}if(d)pointer(d,'entry',T('Warm doorway'),C.lamp,3)}
  if(!bus&&JOBS[course().ask[1][S.pick?.[1]||0]]===JOBS.wheels)for(const w of S.wheels)if(!w.on&&!(aim&&aim.name&&aim.x===w.x)&&Math.hypot(w.x-p.x,w.y-p.y)<1400)pointer(w,'prayerwheels',T('Prayer wheels'),C.lamp,4);
  for(const e of S.en)if(e.bag&&!e.dead)pointer(e,'wallet',T('Your money'),C.gold,0);
  if(S.box){pointer(S.box,'pcbox',T(S.box.by?'Catch the thief!':'Your PC'),C.blood,0);beacon(S.box,t,S.box.by?106:52,38,C.blood)}
  risen(p,dt);
  for(const f of S.pals)if(f.down)pointer(f,f.look||f.n,T(f.n==='pal1'?'Help Monitor':'Help Keyboard'),f.n==='pal1'?C.soul2:C.gold,1);
  showSigns(dt,leads);
 }else showSigns(dt,0);
 eye.x=vx;eye.y=vy;const by=hand()&&S.phase==='play';cv.style.cursor=by?'crosshair':'';
 if(by){const b=bearing(),c=Math.cos(b.a),n=Math.sin(b.a);for(let i=0;i<6;i++)R.char(ch(i===5?'>':'-'),p.x+c*(34+i*13),p.y-14+n*(34+i*13),i===5?17:13,b.a,C.lamp,.35+i*.11,2)}
 if(by&&thumb&&thumb.id!==null&&mode==='play'){const u=R.vw/innerWidth,sx=vx+(thumb.x-innerWidth/2)*u,sy=vy+(thumb.y-innerHeight/2)*u,r=46*u;for(let i=0;i<24;i++){const a=i/24*6.283;R.char(ch(')'),sx+Math.cos(a)*r,sy+Math.sin(a)*r,15*u,a,C.bone,.5)}R.char(ch('+'),sx+Math.cos(thumb.a)*thumb.d*r,sy+Math.sin(thumb.a)*thumb.d*r,28*u,0,C.lamp,.85,2)}
 const held1=stick||(pinnedStick&&thumbs()?{...stickHome(),dx:0,dy:0}:null);if(held1&&mode==='play'){const stick=held1,q=stick.id===undefined?.45:1,u=R.vw/innerWidth,sx=vx+(stick.x-innerWidth/2)*u,sy=vy+(stick.y-innerHeight/2)*u,r=46*u;for(let i=0;i<24;i++){const a=i/24*6.283;R.char(ch(')'),sx+Math.cos(a)*r,sy+Math.sin(a)*r,15*u,a,C.bone,.5*q)}R.char(ch('@'),sx+stick.dx*r,sy+stick.dy*r,28*u,0,C.lamp,.85*q,2)}
 R.end(env(vx,vy,{melt:bus?null:S.melt,tone:tone(vx,vy),dawn,rain:bus?rain*.3:rain,dim:Math.max(.04,fade),bus:karaoke()?[bus.x,bus.y+4,KAR.L+3,48]:bus?[bus.x-32,bus.y,BUS.L+33,44]:null,lx:p.x,ly:p.y,lr:lr*fl,glow:(S.phase==='dead'?Math.max(0,1-S.endT):1)*(1-.9*sun.day),smoke:karaoke()?0:Math.max(murk,S.stage==='home'?Math.min(1,(t-335)/30,(452-t)/50):fumes(dt)),...(karaoke()?{room:[1,bus.st==='end'?0:calm?.4:(1-(bus.beat-Math.floor(bus.beat)))**2,Math.floor(bus.beat)%64],day:0,dawn:0,rain:0,flash:0,power:1,tone:null,glow:S.phase==='dead'?Math.max(0,1-S.endT):1}:{})}));
}
/* everything the super items draw: light over the ones lying around, then whatever is running */
/* one colour out of a list, whatever the number is: more than there are, or below zero (before midnight on New Year's Eve the clock is) */
const hue=(l,q)=>l[((Math.floor(q)%l.length)+l.length)%l.length];
const SPARK=[C.gold,rgb('#ff6b8a'),rgb('#79c8ff'),rgb('#8ff0b0')],BLUE=rgb('#58a8ff');
/* what colour a car comes in: white, silver, blue, red, dark. The model itself is white */
const PAINT=[[1,1,1,0],[.62,.72,.86,.30],[.20,.48,1,.42],[1,.20,.24,.40],[.16,.20,.34,.46]];
function taxi(p,yaw,t){
 const R=Render,a=Math.cos(yaw)<0?-1:1;R.figure('ride',p.x,p.y+6,{yaw,seed:.3,sort:3,scale:1.1,tint:[.16,.70,1,.40]});R.light(p.x,p.y+4,110,C.gold,.34);
 R.light(p.x+Math.cos(yaw)*70,p.y+Math.sin(yaw)*50,80,C.lamp,.5);R.halo(p.x+a*30,p.y-8,16,C.lamp,.6);
 for(let i=0;i<4;i++)R.char(ch('='),p.x-Math.cos(yaw)*(44+i*13),p.y-6-Math.sin(yaw)*(34+i*11)+(i%2?5:-5),17,yaw,C.gold,.7-i*.15,1);
}
function superb(p,t,h){
 const R=Render,s=S.sup;
 for(const i of S.items)if(i.sup){R.light(i.x,i.y,120,C.gold,.42+.12*Math.sin(t*4));for(let j=0;j<13;j++){const u=((t*.7+j*.077)%1),w=(1-u)*13;R.char(ch(j%3?'|':'*'),i.x+Math.sin(j*2.4+t*2)*w,i.y-20-u*120,15,0,j%3?C.lamp:C.gold,(1-u)*.85,1)}}
 if(S.phase!=='play')return;
 if(S.silk)for(let i=0;i<12;i++){const q=i/12*6.283+t*1.1;R.char(ch('~'),p.x+Math.cos(q)*17,p.y-20+Math.sin(q)*8+Math.sin(t*3+i)*1.5,15,Math.sin(q+t)*.5,BLUE,.55+.35*Math.sin(q),Math.sin(q)>0?2:0)}
 if(s.mum>0)for(let j=0;j<3;j++){const u=(t*.55+j/3)%1,r=24+u*h*.55,n=Math.round(r/5);for(let i=0;i<n;i++){const q=i/n*6.283;R.char(ch(')'),p.x+Math.cos(q)*r,p.y-10+Math.sin(q)*r*.94,22,q,SPARK[2],(1-u)*.9,3)}}
 if(s.card>0){for(let i=0;i<18;i++){const q=i/18*6.283-t*7,c=SPARK[Math.floor(i/4.5)];R.char(ch(i%2?'#':'='),p.x+Math.cos(q)*34,p.y-10+Math.sin(q)*31,16,q+1.57,c,.85,1)}R.light(p.x,p.y,120,hue(SPARK,t*6),.34)}
 for(const b of S.bangs){
  const u=Math.max(0,b.t)/.5,r=b.r*Math.sqrt(u)*1.15,c=b.c>3?BLUE:SPARK[b.c],n=b.c>3?46:13;R.light(b.x,b.y,b.r*2,c,.6*(1-u));R.halo(b.x,b.y-10,b.r*.7,c,.7*(1-u));
  if(b.t<0)continue;if(b.big){for(let k=0;k<2;k++){const m=26+k*10,z=r*(k?1.28:1.05);for(let i=0;i<m;i++){const q=i/m*6.283+k*.2;R.char(ch(k?'-':'#'),b.x+Math.cos(q)*z,b.y-10+Math.sin(q)*z*.94,k?16:22,q+1.57,k?C.white:C.fire,(1-u)*(k?.6:1),1)}}R.halo(b.x,b.y-14,b.r*(1.1-u*.5),C.white,Math.max(0,.9-u*3))}
  for(let i=0;i<n;i++){const q=i/n*6.283+b.x;for(let j=0;j<2;j++)R.char(ch(b.c>3?'~':j?'.':'*'),b.x+Math.cos(q)*(r-j*11),b.y-10+Math.sin(q)*(r-j*11)*.94+u*u*14,(j?13:18)-u*4,q,c,1-u,1)}
  if(u<.3&&b.c<4)for(let j=0;j<7;j++)R.char(ch('|'),b.x+j*2,b.y-22-j*17,14,-.12,C.lamp,(.3-u)*3,1);
 }
}
/* Fireworks that open over the street. Each one climbs, bursts into characters and colours the snow under it.
   rate: how many a second go up by themselves. k: 0 a ball, 1 a willow that hangs, 2 two rings, 3 a crackle */
const RGB3=['#ff3b4e','#3dff7c','#3f8cff'].map(rgb),SOFT3=['#ff6b78','#5fe39a','#6ea8ff'].map(rgb),DISCO=['#ff78ad','#69a8ff','#ffc05c'].map(rgb),sky=[],BLOOM=['#ffd23f','#ff4d6d','#4dffa0','#4fb4ff','#c77dff','#ff8a3c'].map(rgb);let skyT=0;
const rocket=(x,y,r,wait=.4,big=0)=>{if(sky.length<26){const c=Math.floor(rnd(6));sky.push({x,y,r,t:-wait,up:wait,big,k:Math.floor(rnd(4)),c:BLOOM[c],d:BLOOM[(c+1+Math.floor(rnd(5)))%6],s:Math.floor(rnd(999))})}};
/* the one you pick up: a ring of them all round you */
const salvo=p=>{for(let i=0;i<9;i++){const a=i/9*6.283+rnd(.4);rocket(p.x+Math.cos(a)*rnd(vw*.38,170),p.y-30+Math.sin(a)*rnd(vh*.38,130),rnd(140,100),.08+i*.07,1)}};
function fireworks(dt,cx,cy,w,h,rate){
 /* the ones that go off by themselves stay near the top and the sides, so they do not hide what is coming at you */
 if(rate){skyT-=dt;while(skyT<=0){skyT+=(.6+Math.random()*.8)/(calm?rate*.4:rate);const top=rate>4||Math.random()<.65;rocket(cx+(top?rnd(w*.5,-w*.5):(Math.random()<.5?-1:1)*rnd(w*.48,w*.33)),top?cy-h*rnd(.46,rate>4?-.1:.3):cy+rnd(h*.2,-h*.3),rnd(rate>4?150:120,75),rnd(.6,.38));if(Math.random()<.5)play('thunder',cx+rnd(w*.5,-w*.5))}}
 for(let i=sky.length-1;i>=0;i--){
  const b=sky[i],life=b.k===1?2.3:1.7;b.t+=dt;if(b.t>life){sky.splice(i,1);continue}
  if(b.t<0){const q=-b.t/b.up,y=b.y+q*q*150;for(let j=0;j<6;j++)Render.char(ch(j?"'":'|'),b.x+Math.sin(b.s+j)*1.5,y+j*11,j?15:20,0,j?b.c:C.white,1-j*.16,j?1:2);Render.halo(b.x,y,16,b.c,.7);continue}
  const u=b.t/life,a=Math.min(1,(1-u)*2)*(b.big?1:.92),grow=v=>1-(1-Math.max(0,v))**3.6,sag=v=>Math.max(0,v)**2*(b.k===1?110:30),lamp=Math.min(1,b.t*12)*(1-u)**1.5*(calm?.35:1),n=Math.round(b.r*(b.k===1?.3:.42)),steps=b.k===1?9:b.k===2?3:7,gap=b.k===1?.034:.022;
  Render.light(b.x,b.y+(b.big?0:h*.2),b.r*3.4,b.c,1.6*lamp);Render.light(b.x,b.y,b.r*1.35,[0,0,0],0,.85*a);
  Render.halo(b.x,b.y,b.r*(.5+grow(u)*.8),b.c,.3*lamp);if(b.t<.22)Render.halo(b.x,b.y,b.r*.6,C.white,(.22-b.t)*(calm?1:4));
  for(let m=0;m<n;m++){
   const q=hash(m,b.s),g=(m+.6*q)/n*6.283+b.s,ring=b.k===2?(m%3?1:.5):[1,.72,.94,.5,.84,.3][m%6]*(.94+.12*q),c=b.k===2?(m%3?b.c:b.d):ring<.6?b.d:b.c,cg=Math.cos(g),sg=Math.sin(g);
   for(let j=0;j<steps;j++){                  // the star in front, then the streak it leaves behind
    const v=u-j*gap;if(v<=0)break;const R=grow(v)*b.r*ring,x=b.x+cg*R,y=b.y+sg*R+sag(v),f=1-j/steps;
    if(b.k===3){if(hash(m*7+j,Math.floor(b.t*16),b.s)<.55)Render.char(ch(j%2?'+':'*'),x+(hash(m,j,b.s)-.5)*26,y+(hash(j,m,b.s)-.5)*26,j%2?10:14,g,j%3?c:C.white,a,1);continue}
    if(!j){Render.char(ch(b.k===2?'o':'*'),x,y,b.k===2?14:13,g,u<.2?C.white:c,a,2);Render.halo(x,y,8,c,.5*a);continue}
    const w=u-(j+1)*gap,R2=grow(w)*b.r*ring,turn=Math.atan2(sg*(R-R2)+sag(v)-sag(w),cg*(R-R2))+1.571;      // each piece lies along the way it flew
    Render.char(ch(j<steps*.7?'|':"'"),x,y,14,turn,j<2?C.white:c,a*f,1);if(b.r>90)Render.char(ch('|'),(x+b.x+cg*R2)/2,(y+b.y+sg*R2+sag(w))/2,13,turn,c,a*f*.9,1)}
  }
 }
}
const GREEN=rgb('#7fe08a'),thrown=(k,x,y,size,rot)=>k==='b'?Render.char(ch('b'),x,y,size,rot,GREEN,1,2):k==='i'?(Render.char(ch('#'),x,y,size,rot,C.ice,1,2),Render.char(ch('%'),x,y,size*.7,-rot,C.white,.9,1)):Render.char(ch(k==='o'?'@':'*'),x,y,size,rot,C.lamp,1,2);
/* Trackers. Whatever matters and is out of view gets a small sign at the edge of the screen: its picture, what it is, how far, and an arrow.
   rank: who gets a place first when it is crowded; from LOOSE on it is only loot, which has no sign once it is LEFT metres behind and hides
   when there is no room. Of several of a kind only the nearest carries its name.
   They are page text, not drawn letters, because the drawn ones have no Cyrillic. */
const STEP=5.6,LOOSE=5,LEFT=400,OVER=['wave','xp','slots','clock','side','map','boss','super','hands','shout'],signs=new Map(),drawn={},rest=[];   // STEP: street units in a metre, so the signs agree with the clock; OVER: what a sign must not cover
let marks=[],walls=[],wallT=0;
const far=m=>m<950?T('{} m',Math.max(5,Math.round(m/5)*5)):km(m/1000);
const SPOTS=[];for(let n=0;n<10;n++)for(let q=-15;q<16;q++)SPOTS.push([q*20,n*20,Math.abs(q)*20+n*24]);SPOTS.sort((a,b)=>a[2]-b[2]);   // along the edge, inwards, how much we mind
function pointer(o,pic,name,col,rank,key=o){
 const dx=o.x-S.p.x,dy=o.y-S.p.y;if(Math.abs(dx)<vw/2-26&&Math.abs(dy)<vh/2-36)return;
 const d=Math.hypot(dx,dy);if(rank<LOOSE||d<LEFT*STEP)marks.push({key,pic,name,col,rank,dx,dy,d});
}
/* What matters and is in view gets an arrow over it instead. up: how high, s: what it brings, written above the arrow. */
const inView=o=>Math.abs(o.x-S.p.x)<vw/2-26&&Math.abs(o.y-S.p.y)<vh/2-36;
function beacon(o,t,up,size,col,s=''){
 if(!inView(o))return;const y=o.y-up-(nomove?0:Math.abs(Math.sin(t*4))*7);Render.halo(o.x,y,size*.75,col,.3);Render.char(ch('^'),o.x,y,size,Math.PI,col,1,2);if(s)Render.text(s,o.x,y-size*.72,size*.72,col);
}
/* a new level: its number goes up over your head, with a ring of arrows */
function risen(p,dt){
 const r=S.rise;if(!r)return;const k=(r.t+=dt)/1.7;if(k>=1){S.rise=null;return}
 const a=Math.min(1,(1-k)*2.5),m=calm?0:k;Render.light(p.x,p.y,120,C.soul,.5*a);
 for(let i=0;i<12;i++){const q=i/12*6.283+m*1.5,b=Math.sin(q);Render.char(ch('^'),p.x+Math.cos(q)*36,p.y+6+b*15-m*62-(i%3)*7,18,0,i%2?C.soul:C.gold,a*(b<0?.55:1),b<0?0:2)}
}
function flag(key,pic,cls=''){
 let s=signs.get(key);if(s&&s.pic===pic)return s;if(s)s.el.remove();
 const el=document.createElement('div');el.className='mk '+cls;el.innerHTML=(pic?'<canvas></canvas>':'')+'<b></b><i></i>'+(cls?'':'<u>&gt;</u>');$('marks').append(el);
 if(pic)Ascii.paint(el.firstChild,drawn[pic]??=Ascii.cells(pic,12,8),12,8,4,6);
 signs.set(key,s={el,pic,b:el.querySelector('b'),i:el.querySelector('i'),u:el.querySelector('u'),name:null,d:'',w:0,h:0});return s;
}
function inscribe(s,name,d,col){
 if(s.name===name&&s.d===d&&s.col===col)return;const size=s.name!==name||s.d.length!==d.length||s.ui!==ui;s.name=name;s.d=d;s.col=col;s.ui=ui;
 s.b.textContent=name;s.b.hidden=!name;s.i.textContent=d;s.el.style.color=`rgb(${col.map(v=>v*255|0)})`;if(size){const r=s.el.getBoundingClientRect();s.w=r.width;s.h=r.height}
}
const put=(s,x,y)=>{s.el.style.transform=`translate(${((x-s.w/2)/ui).toFixed(1)}px,${((y-s.h/2)/ui).toFixed(1)}px)`};
const reachOf=(w,h,a)=>Math.min(w/Math.max(.001,Math.abs(Math.cos(a))),h/Math.max(.001,Math.abs(Math.sin(a))));   // from the middle of a w by h half-box to its edge
function showSigns(dt,leads){
 const W=innerWidth,H=innerHeight,z=base*zoomNow,on=new Set(),took=[],named=new Set(),small=pocket;let room=small?0:6,loot=small?1:5,most=small?3:99;
 if((wallT-=dt)<=0){wallT=.25;walls=OVER.map(i=>$(i).getBoundingClientRect()).filter(r=>r.width>4&&r.height>4)}
 /* the big arrow beside you: the next place, and how far it is on foot */
 if(leads){
  const o=UB.stops[S.stop],m=aim.km===undefined?Math.hypot(aim.x-S.p.x,aim.y-S.p.y)/STEP:(aim.km-(rest[S.stop]??=UB.track(o,S.stop,1).km))*1000,s=flag('way','','way');on.add('way');
  const to1=aim.name?T(aim.name):lang==='mn'?o.mn:o.n;if(s.to!==to1){s.to=to1;s.at0=S.t}inscribe(s,small&&S.t-s.at0>5?'':to1,far(m),C.ice);
  const ax=W/2+Math.cos(aimA)*72*z,ay=H/2-4*z+Math.sin(aimA)*72*z,to=q=>{const g=aimA+q,r=14*z+reachOf(s.w/2,s.h/2,g)+9*ui;return[Math.max(s.w/2+4,Math.min(W-s.w/2-4,ax+Math.cos(g)*r)),ay+Math.sin(g)*r]};
  const ok=q=>{const[x,y]=to(q),e=s.turn===q?2:12*ui;return!walls.some(r=>x+s.w/2+e>r.left&&x-s.w/2-e<r.right&&y+s.h/2+e>r.top&&y-s.h/2-e<r.bottom)};
  const h=Math.cos(aimA)*Math.sin(aimA)<0?1:-1;s.turn=[0,1.57*h,-1.57*h,2.2*h,-2.2*h].find(ok)??2.2*h;const[tx,ty]=to(s.turn),k=s.x===undefined||nomove?1:1-Math.exp(-22*dt),x=s.x=s.x===undefined?tx:s.x+(tx-s.x)*k,y=s.y=s.y===undefined?ty:s.y+(ty-s.y)*k;put(s,x,y);took.push({left:x-s.w/2,right:x+s.w/2,top:y-s.h/2,bottom:y+s.h/2});
 }
 took.push({left:W/2-85*z,right:W/2+85*z,top:H/2-75*z,bottom:H/2+60*z});                                   // the fight itself stays free
 for(const m of marks.sort((a,b)=>a.rank-b.rank||a.d-b.d)){
  if(m.rank>=LOOSE?loot--<=0:most--<=0)continue;
  const s=flag(m.key,m.pic),a=Math.atan2(m.dy,m.dx),gap=22*ui;let full=(room>0||small&&!m.pic)&&!named.has(m.name),at,free,c;on.add(m.key);
  const look=()=>{inscribe(s,full?m.name:'',far(m.d/STEP),m.col);
   const mx=W/2-s.w/2-gap,my=H/2-s.h/2-gap,fx=mx/Math.max(.01,Math.abs(m.dx)),fy=my/Math.max(.01,Math.abs(m.dy)),f=Math.min(fx,fy),side=fx<fy,X=v=>Math.max(W/2-mx,Math.min(W/2+mx,v)),Y=v=>Math.max(H/2-my,Math.min(H/2+my,v));
   at=c=>side?[W/2+m.dx*f-Math.sign(m.dx)*c[1]*ui,Y(H/2+m.dy*f+c[0]*ui)]:[X(W/2+m.dx*f+c[0]*ui),H/2+m.dy*f-Math.sign(m.dy)*c[1]*ui];
   const hits=(x,y,r,q)=>x+s.w/2+q>r.left&&x-s.w/2-q<r.right&&y+s.h/2+q>r.top&&y-s.h/2-q<r.bottom;
   free=c=>{const[x,y]=at(c);return!walls.some(r=>hits(x,y,r,21*ui))&&!took.some(r=>hits(x,y,r,8*ui))};return c=SPOTS.find(free)};
  if(!look()&&full){full=false;look()}                                                                      // no room for the name: then without it
  if(full){named.add(m.name);room--}
  const lost=!c&&m.rank>=LOOSE;s.el.style.visibility=lost?'hidden':'';if(lost){s.x=s.at=undefined;continue}
  c??=SPOTS[0];if(s.at&&s.at!==c&&s.at[2]<c[2]+130&&free(s.at))c=s.at;s.at=c;      // it keeps its place while that place is nearly as good, so it does not hop
  const[x,y]=at(c),k=s.x===undefined||nomove?1:1-Math.exp(-14*dt);s.x=s.x===undefined?x:s.x+(x-s.x)*k;s.y=k===1?y:s.y+(y-s.y)*k;put(s,s.x,s.y);took.push({left:x-s.w/2,right:x+s.w/2,top:y-s.h/2,bottom:y+s.h/2});
  const r=reachOf(s.w/2+10*ui,s.h/2+10*ui,a)/ui;s.u.style.transform=`translate(-50%,-50%) translate(${(Math.cos(a)*r).toFixed(1)}px,${(Math.sin(a)*r).toFixed(1)}px) rotate(${a.toFixed(2)}rad)`;
 }
 marks=[];for(const[k,s]of signs)if(!on.has(k)){s.el.remove();signs.delete(k)}
}

/* Title: the list on the left and the real street behind it. Each of the first three lines shows where it takes you: the place you left off, with
   whoever was after you there; the shop, where the taxi asks its price once more; and the square on New Year's Eve. When you go, the picture is
   already in the right place and only has to move back (glide). */
let lay=2,gapAt=.5;                               // lay: 2 the list beside the street, 0 a narrow screen, where you stand in the gap above the list, 1 a phone on its side. gapAt: how far down that gap is
const mid=()=>{const w=innerWidth,h=Math.max(200,innerHeight),r=$('gap').getBoundingClientRect();lay=r.height>0?0:h<=520?1:2;if(!lay)gapAt=(r.top+r.height/2)/h;
 $('menu').style.setProperty('--k',(lay===2?Math.max(.7,Math.min(1.7,h/749,w/900)):lay?1:Math.max(1,Math.min(1.5,w/480,h/800))).toFixed(3))};
/* the story, typed out one sentence at a time */
const tale={t:0,i:0,s:[]};
function tell(dt){
 if(!tale.s.length)return;tale.t+=dt;const s=tale.s[tale.i%tale.s.length],n=nomove?s.length:Math.floor(Math.max(0,tale.t-1.4)*34);
 if(n>s.length+34*3.4||(nomove&&tale.t>6)){tale.i++;tale.t=1.2;return}
 const v=s.slice(0,n)+(n<s.length&&n>0?'_':'');if($('tale').textContent!==v)$('tale').textContent=v;
}
const demo={x:0,y:0,a:0,who:'hood'},dress=()=>{demo.who=(scene.at==='goon'&&kept()||picked()).who;for(const f of pals)f.look=wears(f.n,demo.who)};
/* at: the line whose place you see, want: the one it is on its way to, dim: how bright the picture is */
const scene={at:'',want:'',dim:0,t:0,fx:.7,fy:.6,cx:0,cy:0,day:0,eve:0,o:null,en:[],shop:0};let glide=null;
const wish=()=>{const b=$('pick').querySelector('button.on'),k=b&&b.id;return k==='goon'||k==='eve'?k:k==='start'?'start '+going():scene.want||'start '+going()};
/* the nearest free place where nothing hides the three of you: no tree in front, no car on top of you */
function roomy(x,y){
 for(let r=0;r<330;r+=15)for(let a=0;a<(r?6.2:1);a+=r?.35:1){const X=x+Math.cos(a)*r,Y=y+Math.sin(a)*r;let ok=!UB.inside(X,Y,26)&&!UB.inside(X+90,Y,16);
  if(ok)around(X-80,X+135,Y-30,Y+125,o=>{if(/^(tree|dead|kiosk|busstop|newyear|lamp|trafficlight)/.test(o.n)?o.y>Y-8:/^(car|bush|trash|bench)/.test(o.n)&&o.y<Y+45)ok=false});if(ok)return[X,Y]}
 return[x,y]}
const shopAt=()=>({...UB.ROUTES.home.from,n:'Computer Land',mn:'Компьютер Ланд'});
function setScene(k){
 const g=k==='goon'?kept():null;scene.at=scene.want=g||k!=='goon'?k:'start '+going();scene.dim=0;scene.t=0;sky.length=0;scene.en=[];scene.shop=0;scene.day=0;scene.eve=k==='eve'?1.5:g&&g.eve?.8:0;juice=1;dress();let x,y;
 if(g){[x,y]=roomy(g.p.x,g.p.y);demo.a=2.6;scene.day=+!!g.day;scene.o=[...Object.values(UB.PLACES),shopAt()].reduce((a,b)=>off(a,x,y)<=off(b,x,y)?a:b);
  scene.en=g.en.filter(e=>!e.dead&&Models.sheet[e.k]&&!E[e.k].boss&&e.k!=='urn').map(e=>({k:e.k,n:g.eve&&e.k==='zombie'?'party':e.k,z:e.z||1,s:e.id*.137%1,x:e.x-g.p.x,y:e.y-g.p.y})).filter(e=>{const q=Math.hypot(e.x-40,e.y);return q>75&&q<260}).sort((a,b)=>Math.hypot(a.x,a.y)-Math.hypot(b.x,b.y)).slice(0,7)}
 else if(k==='eve'){const o=UB.marks.newyeartree;x=o.x-46;y=o.y+92;demo.a=-.62;scene.o=UB.PLACES.statue}
 else{const o=UB.ROUTES[going()].from;x=o.x;y=o.y;demo.a=2.6;scene.shop=+(o===UB.ROUTES.home.from);scene.o=scene.shop?shopAt():UB.PLACES.statue}
 demo.x=x;demo.y=y;pals.forEach((f,i)=>{f.x=x+46+i*42;f.y=y-5+i*14;f.a=Math.PI-.2});const s=shotNow();scene.fx=s.fx;scene.fy=s.fy;Render.zoom(zoomNow=zoomTo=s.z);tellWhere()}
const shotNow=()=>{const tree=scene.at==='eve';return lay===2?tree?{z:1.62,fx:.66,fy:.76}:{z:2.05,fx:.70,fy:.60}:lay?tree?{z:1.35,fx:.74,fy:.74}:{z:1.6,fx:.76,fy:.58}:tree?{z:1.3,fx:.42,fy:gapAt+.09}:{z:1.75,fx:.38,fy:gapAt+.04}};
function tellWhere(){
 if(!scene.o)return;const w=$('where'),old=scene.at[0]==='s';w.children[0].textContent=lang==='mn'?scene.o.mn:scene.o.n;$('tale').hidden=!old;w.children[1].hidden=old;
 w.children[1].textContent=scene.at==='goon'?$('left').textContent:T('31 December, eleven at night.')}
const tag=(e,s,x,y)=>{const n=$(e),k=base*zoomNow;n.hidden=!s||mode!=='menu';if(n.hidden)return;if(n.textContent!==s)n.textContent=s;n.style.transform=`translate(${Math.round((x-scene.cx)*k+innerWidth/2)}px,${Math.round((y-scene.cy)*k+innerHeight/2)}px) translate(-50%,-100%)`};
/* the driver comes, says his price, hears your answer and drives on */
function askTaxi(dt){
 const t=scene.shop=scene.shop+dt>18?1:scene.shop+dt,u=t-1,E=lay?-120:-150,x=demo.x+(u<3?E-520*(1-u/3)**2:u<8.5?E:E+(u-8.5)**2*62),y=demo.y+(lay?52:40),R=Render;
 if(u<13){R.figure('knight',x,y,{edge:1,yaw:.35,t:zt,scale:1.7,seed:.4});R.light(x+66,y+16,66,C.lamp,.55);R.light(x+112,y+30,84,C.lamp,.3);R.light(x,y,44,[0,0,0],0,.4)}
 tag('price',u>2.6&&u<9.6?num(8000)+'\u20ae':'',x,y-44);tag('aside',u>4.6&&u<8.4?T("It's cheaper to walk."):'',demo.x+20,demo.y-70)}
function title(dt){
 const R=Render;zt+=dt;scene.t+=dt;daylight(dt);if(mode==='menu')scene.want=wish();
 if(scene.want!==scene.at){scene.dim-=dt*5;if(scene.dim<=0||!scene.at||nomove)setScene(scene.want)}else scene.dim=nomove?1:Math.min(1,scene.dim+dt*3.4);
 const s=shotNow(),q=1-Math.exp(-6*dt);scene.fx+=(s.fx-scene.fx)*q;scene.fy+=(s.fy-scene.fy)*q;zoomTo=s.z;zoomStep(dt);
 const x=demo.x,y=demo.y,cx=x-(scene.fx-.5)*R.vw,cy=y-24-(scene.fy-.5)*R.vh;cam.x=scene.cx=cx;cam.y=scene.cy=cy;
 R.begin();scenery(cx,cy,R.vw,R.vh);if(scene.eve)revellers(cx,cy,R.vw,R.vh);
 [{n:suit(demo.who),f:demo,z:1.2},...pals.map(f=>({n:f.look,f,z:1}))].forEach(({n,f,z},i)=>{const b=Math.sin(zt*2.2+i);
  R.figure(n,f.x,f.y,{crown:!i&&crowned(),edge:1,yaw:f.a,t:.5/Models.sheet[n].n,scale:z,fall:nomove?undefined:[0,1-.012*b,1+.026*b,0],seed:.4,sort:inFront(f.x,f.y)+3});R.light(f.x,f.y,16,[0,0,0],0,.4);
  if(!nomove){const u=(zt*.42+i*.37)%1;if(u<.6)R.char(ch(u<.2?'.':u<.4?'o':'~'),f.x+Math.cos(f.a)*(10+u*26),f.y-40*z-u*20,10+u*16,u,C.ice,(.6-u)*1.1,4)}});
 for(const e of scene.en){const ex=x+e.x+(nomove?0:Math.sin(zt*.5+e.s*9)*6),ey=y+e.y;R.figure(e.n,ex,ey,{edge:1,yaw:Math.atan2(-e.y,-e.x),t:nomove?e.s:zt*.35+e.s,scale:1.18*e.z,kind:e.k==='ghost'||e.k==='widow'?2:0,seed:e.s,sort:inFront(ex,ey)});R.light(ex,ey,17,[0,0,0],0,.42)}
 const road=UB.avenue(x);if(scene.at==='goon'&&Math.abs(road-y)<330&&!nomove){const u=scene.t*.075%1,tx=x-900+u*1800,ty=UB.avenue(tx);R.figure('trolley',tx,ty,{yaw:0,seed:.3,sort:4});R.light(tx,ty+4,120,[0,0,0],0,.35);R.light(tx+110,ty+8,90,C.lamp,.5);R.light(tx,ty+30,120,C.lamp,.22)}
 if(scene.shop)askTaxi(dt);else{tag('price','');tag('aside','')}
 fireworks(dt,cx,cy,R.vw,R.vh,scene.eve);
 R.end(env(cx,cy,{lx:x,ly:y,lr:150,dawn:sun.low*sun.day,rain:1-.7*sun.day,glow:1-.9*sun.day,dim:Math.max(.02,scene.dim),smoke:Math.min(.8,murk)*(scene.at==='goon'?.7:0)}));Logo.draw(dt,nomove);tell(dt);
}
/* a new walk begins where the title stood: the picture moves over to you instead of jumping, and your friends stay where they were */
function glideOn(){
 const p=S.p,x=scene.cx-p.x,y=scene.cy+10-p.y;glide=nomove||Math.hypot(x,y)>900?null:{x,y,k:1};
 if(!S.duo&&off(demo,p.x,p.y)<40)S.pals.forEach((f,i)=>{f.x=pals[i].x;f.y=pals[i].y;f.a=pals[i].a})}

const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const km=d=>T('{} km',Math.max(0,d).toFixed(1)),gone=()=>Math.max(0,S.far-S.near),farthest=b=>b.km??KM*Math.min(1,b.t/SHIFT),mmss=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
const seen={};const set=(id,html)=>seen[id]!==html&&(seen[id]=html,$(id).innerHTML=html,true);       // true when something changed
let chw=8.4;
/* The small map: the whole walk, north up. The streets are drawn once; you, the stops and the way are drawn over them. */
const chart={x:-12750,y:-9000,W:13900,H:11120,w:0,h:0,at:0,bg:null,ways:null};   // the part of the city it shows; w and h: the corner it covers, in street units
/* its colours by night and by day. roads: from the big streets to the yards; edge: around every dot; way: still to walk; past: behind you */
const INK=[{block:'#27304a',roads:['#8593bd','#7683ad','#5f6b93','#46517a','#343e60','#2b3452'],edge:'#080b16',way:'#ffd9a0',past:'#59627a',next:'#ffcf5a',you:'#79f0dc',hut:'#ff9fd0'},
 {block:'#b3bfd1',roads:['#4d5a76','#5f6c89','#7b88a3','#97a3b9','#adb8ca','#bfc9d8'],edge:'#1b2338',way:'#b3400a',past:'#8a95aa',next:'#b3400a',you:'#19d3bb',hut:'#ff8fc8'}];
const SEEN=2600;                                  // how far away the map still shows a kiosk
function smallMap(){
 const now=performance.now();if(now-chart.at<110)return;chart.at=now;const cv=$('chart'),r=cv.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1),w=Math.round(r.width*d),h=Math.round(r.height*d);if(w<8)return;
 chart.w=(innerWidth-r.left)/base+18;chart.h=(innerHeight-r.top)/base+34;
 const cell=Math.ceil(S.phone/20);set('cell',S.dead?'[     ]':'['+'#'.repeat(cell)+'-'.repeat(5-cell)+']');$('map').className=S.dead?'off':S.phone<40?'low':'';$('chill').textContent='-22\u00b0';
 if(S.dead){const s=T('Warm it up at a kiosk.');if($('place').textContent!==s)$('place').textContent=s;chart.bg&&(chart.off=1);return}
 const[left,top]=S.eve&&S.stop===0&&S.p.x>1100?STAGE.square.map:course().map,ink=INK[+!!S.day];if(left!==chart.x||top!==chart.y||ink!==chart.ink){chart.x=left;chart.y=top;chart.ink=ink;chart.bg=null}
 const k=w/chart.W,X=x=>(x-chart.x)*k,Y=y=>(y-chart.y)*k,u=w/170,line=(g,p)=>{g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(X(x),Y(y)):g.moveTo(X(x),Y(y)));g.stroke()};
 if(!chart.bg||cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;const b=chart.bg=document.createElement('canvas');b.width=w;b.height=h;const g=b.getContext('2d');g.lineJoin='round';
  g.fillStyle=ink.block;g.beginPath();for(const o of UB.solid)[[1,1],[-1,1],[-1,-1],[1,-1]].forEach(([a,e],i)=>{const m=a*o.w,n=e*o.h;g[i?'lineTo':'moveTo'](X(o.x+m*o.c-n*o.s),Y(o.y+m*o.s+n*o.c))});g.fill();
  for(let c=5;c>=0;c--){g.strokeStyle=ink.roads[c];g.lineWidth=[2,1.8,1.4,1,.7,.6][c]*u;for(const o of UB.roads)if(o.c===c)line(g,o.p)}
  chart.ways??=UB.stops.map((_,i)=>UB.way(i));if(S.eve)chart.eve??=UB.wayIn()}
 const g=cv.getContext('2d'),dot=(x,y,q,col)=>{g.fillStyle=ink.edge;g.beginPath();g.arc(x,y,q+1.4*u,0,6.3);g.fill();g.fillStyle=col;g.beginPath();g.arc(x,y,q,0,6.3);g.fill()};
 g.clearRect(0,0,w,h);g.drawImage(chart.bg,0,0);g.lineCap='round';g.lineWidth=1.7*u;g.setLineDash([.1,3.6*u]);
 chart.ways.forEach((p,i)=>{if(!i&&S.eve)p=chart.eve;g.strokeStyle=i<S.stop?ink.past:ink.way;line(g,p)});g.setLineDash([]);
 const hut=(x,y)=>{g.fillStyle=ink.edge;g.strokeStyle=ink.edge;for(const q of[1.3,0]){g.beginPath();[[-2.6,2.4],[-2.6,-.6],[0,-3.2],[2.6,-.6],[2.6,2.4]].forEach(([a,b],i)=>g[i?'lineTo':'moveTo'](x+(a+Math.sign(a)*q)*u,y+(b+Math.sign(b)*q)*u));g.closePath();g.fill();g.fillStyle=ink.hut}};
 UB.stops.forEach((o,i)=>{const x=X(o.x),y=Y(o.y),on=i===S.stop;if(i===lastStop()&&o.k!=='arch'){const f=()=>{g.beginPath();g.moveTo(x-1*u,y+3*u);g.lineTo(x-1*u,y-9*u);g.lineTo(x+7*u,y-6*u);g.lineTo(x-1*u,y-3*u);g.stroke()};g.lineJoin='round';g.strokeStyle=ink.edge;g.lineWidth=5*u;f();g.strokeStyle='#ff4a55';g.lineWidth=2.2*u;f();g.fillStyle='#ff4a55';g.fill()}
  else if(i===lastStop()){g.strokeStyle=ink.edge;for(const q of[6,3]){g.lineWidth=q*u;g.beginPath();g.moveTo(x-4.5*u,y+5*u);g.lineTo(x-4.5*u,y);g.arc(x,y,4.5*u,Math.PI,0);g.lineTo(x+4.5*u,y+5*u);g.stroke();g.strokeStyle='#ff4a55'}}
  else dot(x,y,(i<S.stop?2:3)*u,i<S.stop?ink.past:'#ffcf5a');
  if(on){const q=calm?.5:now/1100%1;g.globalAlpha=1-q*.8;g.strokeStyle=ink.next;g.lineWidth=1.4*u;g.beginPath();g.arc(x,y,(5+7*q)*u,0,6.3);g.stroke();g.globalAlpha=1}});
 const at=(o,q,col)=>dot(Math.max(5*u,Math.min(w-5*u,X(o.x))),Math.max(5*u,Math.min(h-5*u,Y(o.y))),q*u,col);for(const f of S.pals)if(f.down)at(f,2.4,f.n==='pal1'?'#86adff':'#ffcf5a');
 for(const o of chart.shops??=[...UB.all.values()].flat().filter(o=>o.n==='kiosk'))if(!S.shut[shopKey(o)]&&off(o,S.p.x,S.p.y)<SEEN)hut(X(o.x),Y(o.y));const crate=(o,q,col)=>{const x=Math.max(5*u,Math.min(w-5*u,X(o.x))),y=Math.max(5*u,Math.min(h-5*u,Y(o.y))),r=q*u;g.fillStyle=ink.edge;g.fillRect(x-r-1.4*u,y-r-1.4*u,2*r+2.8*u,2*r+2.8*u);g.fillStyle=col;g.fillRect(x-r,y-r,2*r,2*r)};   // boxes are square, places are round
 for(const i of S.items)if(i.k==='chest'&&off(i,S.p.x,S.p.y)<LEFT*STEP)crate(i,2.1,'#ff9b3d');if(S.box)crate(S.box,3,'#ff4a55');const b=S.bus,z=b&&Math.min(1,b.n/BUS.rounds)*(b.kind==='song'?0:1);at(b?{x:b.from[0]+(b.to[0]-b.from[0])*z,y:b.from[1]+(b.to[1]-b.from[1])*z}:S.p,3.4,ink.you);
 const o=UB.stops[S.stop],s=$('place'),name=lang==='mn'?o.mn:o.n;if(s.textContent!==name)s.textContent=name;
}
/* On New Year's Eve the clock runs with the way: eleven on the square, one minute to twelve at the arch. */
const nightClock=()=>{const m=S.phase==='dawn'||(S.early&&S.t>=S.due)?60:S.early?59:Math.min(59,EVE.from+Math.floor((59-EVE.from)*Math.min(1,gone()/(S.far-.06)))),s=S.early&&m===59?':'+String(Math.min(59,Math.max(0,Math.floor(60-(S.due-S.t))))).padStart(2,'0'):'';return(m>59?'00:00':'23:'+String(m).padStart(2,'0'))+s};
const FRESH=5;                                   // seconds of walking that something new stays marked
/* the box at the bottom: with you, on the ground or in somebody else's hands, and then which way and how far */
function carry(){
 const b=S.box,el=$('load'),[cv,name,d,way]=el.children,s=!b?'have':b.by?'gone':'lost';if(!cv.dataset.ok){cv.dataset.ok=1;Ascii.paint(cv,Ascii.cells('pcbox',12,8),12,8,4,6)}
 if(el.className!==s)el.className=s;if(!b)return;const say=b.by?T('Somebody has your box: {}',Math.ceil(b.left)):T('Your box is on the ground'),x=b.x-S.p.x,y=b.y-S.p.y,m=far(Math.hypot(x,y)/STEP);
 if(name.textContent!==say)name.textContent=say;if(d.textContent!==m)d.textContent=m;way.style.transform=`rotate(${Math.atan2(y,x).toFixed(2)}rad)`;
}
/* the counter under the distance: which wave, and how much of it is left */
const waveLine=()=>{const w=waveOf(),n=10,v=Math.max(0,Math.min(n,Math.floor(w.u*n)));return`<small class="waves${w.end?' end':''}">${w.end?T('Last wave'):T('Wave {} of {}',w.n,w.of)} <span>[<i>${'='.repeat(v)}</i>${'-'.repeat(n-v)}]</span></small>`};
function hud(){
 smallMap();if(!!S.bus!==inside){$('hud').classList.toggle('ride',inside=!!S.bus);$('hud').classList.toggle('sing',karaoke())}
 const n=Math.max(8,Math.floor(((innerWidth-notch)/ui-26)/chw)-21),v=S.lv<TOP?Math.min(n-1,Math.floor(S.xp/need(S.lv)*n)):n-1;
 set('lv','Lv '+S.lv);set('lvbar','['+'='.repeat(v)+'&gt;<s>'+'-'.repeat(n-1-v)+'</s>]');set('lvnext',S.lv<TOP?'Lv '+(S.lv+1):T('MAX'));$('xp').classList.toggle('up',!!S.rise);
 const has=(name,lv='',c='',k='',m=look(k))=>{const up=S.fresh&&S.t-S.fresh[k]<FRESH;return`<span class="${c}${up?' up':''}" role="img" aria-label="${esc(T(name))}${lv===''?'':' '+lv}"><canvas data-m="${m}"></canvas>${lv===''&&!up?'':`<i>${up?'^':''}${lv}</i>`}</span>`};       // what you carry: its drawing, with its level; an arrow when that just went up
 const a=Object.keys(S.w).map(k=>S.w[k].lv===6?has(W[k].evo,'','evo',k):has(W[k].name,S.w[k].lv,'',k)),b=Object.keys(S.g).map(k=>has(P[k].name,S.g[k],'',k));
 const odd=[];if(S.blessed)odd.push(has("Gandan's blessing",'','evo','','x_bless'));if(S.silk)odd.push(has('Blue khadag','','silk','','s_silk'));if(S.news>0)odd.push(has('Newspaper',S.news,'','','g_news'));for(const k in S.more)odd.push(has(EXTRA[k].name,S.more[k],'',k));
 const left=(name,t,secs,c='')=>{const n=Math.min(10,Math.ceil(t/secs*10));return t>0?`<span${c}>${esc(T(name))} [<i>${'='.repeat(n)}</i>${'-'.repeat(10-n)}]</span>`:''};
 set('super',(S.dark>0?left('Lights out',S.dark,CUT.secs,' class="dark"'):'')+Object.keys(S.sup).map(k=>left(SUPER[k].name,S.sup[k],SUPER[k].secs)).join('')+['tea','sausage','fizz'].map(k=>left(GOODS[k].name,S[k],GOODS[k].secs,' class="buy"')).join(''));
 if(set('slots',[a,b,odd].filter(l=>l.length).map(l=>`<div>${l.join('')}</div>`).join('')))for(const q of $('slots').querySelectorAll('canvas')){const m=q.dataset.m;Ascii.paint(q,drawn[m+'+']??=Ascii.cells(m,15,10),15,10,4,6)}
 const q=charge(S.p),c=armed()?Math.floor(q*8):0;carry();set('push',S.bus?hitBar():(S.box?'':`<span class="${!armed()?'none':q>=1?'on':'wait'}"><kbd>${keyOf(1)}</kbd>${T('Block')}<b>[<i>${'='.repeat(c)}</i>${'-'.repeat(8-c)}]</b></span>`)+(S.duo?mateBar():''));helpBar();
 set('score',num(score()));comboBar();
 set('clock',(S.eve||S.day?`<small class="eve need">${S.eve?nightClock():clockOf(DAY.from+dayMin())}</small>`:'')+km(S.km)+(S.job?`<small class="job">${esc(task().line(S.job))}<i> +${JOB.box}</i></small>`:S.early&&S.t<S.due?`<small class="need">${T(S.eve?'Midnight in {}':course().soon,mmss(S.due-S.t))}</small>`:'')+(S.bus?`<small class="need" style="color:var(--lamp)">${karaoke()?T('Verse {} of {}',Math.max(1,S.bus.n),KAR.rounds):T('Trolleybus: {} of {}',Math.max(1,S.bus.n),BUS.rounds)}</small>`:'')+waveLine()+`<small class="cash">${tug(S.cash)}</small>`);
 const e=S.en.find(e=>E[e.k].boss),w=Math.min(40,Math.floor(((innerWidth-notch)/ui-40)/9.4));
 set('boss',!e?'':`${T(E[e.k].boss)}\n[${'#'.repeat(Math.max(0,Math.min(w,Math.ceil(e.hp/e.max*w))))}${'-'.repeat(w-Math.max(0,Math.min(w,Math.ceil(e.hp/e.max*w))))}]`);
}

/* the combo: how many, how long it still holds, and what it just paid. It jumps with every one, and drops when it is knocked out of you */
let comboWas=0;
function comboBar(){
 const e=$('combo'),end=S.comboEnd,n=S.combo>=COMBO.from?S.combo:end?end.n:0,on=S.combo>=COMBO.from,k=Math.ceil(Math.max(0,S.comboT)/COMBO.secs*8);
 e.className=!n?'':on?'on c'+worth()+(S.comboCut>0?' cut':''):end.how?'lost':'out';if(!n){comboWas=0;return}
 set('combo',`<b>x${n}</b><small>${T('combo')}</small><i>${on?'['+'='.repeat(k)+'-'.repeat(8-k)+']':''}</i>${on&&S.comboPayT>0?`<em>+${tug(S.comboPay)}</em>`:''}`);
 if(on&&n!==comboWas){if(!calm&&n>comboWas&&e.animate)e.firstElementChild.animate([{transform:`scale(${S.comboPayT>1.5?1.7:1.28})`},{transform:'none'}],{duration:S.comboPayT>1.5?320:170,easing:'cubic-bezier(.2,.8,.3,1)'});comboWas=n}
}
/* on the trolleybus: how far you are from the throw */
const hitBar=()=>{const one=(o,k,name,c='')=>{const n=S.t>=0&&S.bus.t-(o.last??-9)<BUS.chain?o.n||0:0;return`<span class="on${c}"><kbd>${k}</kbd>${name}<b>[<i>${'='.repeat(n)}</i>${'-'.repeat(2-n)}]</b></span>`};return one(S.p,keyOf(1),T(S.p.n===2?'Throw':'Hit'))+(S.duo&&well(S.pals[0])?one(S.pals[0],keyOf(2),T('Monitor'),' two'):'')};
/* whose turn it is to do something big, and whether they are ready */
function helpBar(){const f=helper(),e=$('help'),on=S.move&&f,i=f&&S.pals.indexOf(f),s=`<kbd>${esc(helpKey())}</kbd>${esc(T(f?f.name:'Friends'))}<b>${on?'[<i>!</i>]':'[-]'}</b>`;e.className=on?i?'on two':'on':'wait';e.setAttribute('aria-label',T(on?i?'Every key at once':'Full brightness':'Next wave'));if(e.dataset.s!==s){e.dataset.s=s;e.innerHTML=s}}
let inside=false;
const mateBar=()=>{const f=S.pals[0],q=f.wait>0?Math.max(0,1-f.wait/f.full):1,n=f.down?0:Math.floor(q*8);return`<span class="two ${f.down?'none':q>=1?'on':'wait'}"><kbd>${keyOf(2)}</kbd>${T('Monitor')}<b>[<i>${'='.repeat(n)}</i>${'-'.repeat(8-n)}]</b></span>`};

/* ------------------------------------------------------------------
   5. CHOICES AND PANELS
   ------------------------------------------------------------------ */
/* a sculpture drawn with real characters, for the panels. data-m: which one, data-off: only its outline */
const portrait=c=>{const X=+c.dataset.x||17,Y=+c.dataset.y||11;Ascii.paint(c,Ascii.cells(c.dataset.m,X,Y,{crown:!!c.dataset.crown}),X,Y,5,8,!!c.dataset.off)};
const tile=(m,name,txt,more='',off=0)=>`<div class="keep${off?' off':''}"><canvas data-m="${m}"${off?' data-off="1"':''} aria-hidden="true"></canvas><div><b>${esc(name)}</b><span>${esc(txt)}</span>${more?`<em>${esc(more)}</em>`:''}</div></div>`;
let from='start';
function openShelf(){
 const a=Object.keys(KEEP),n=a.filter(k=>shelf[k]).length;from='shelf';
 show(`<h2>${T('Keepsakes')} <small>${T('{} of {} found',n,a.length)}</small></h2><p class="note">${T('Enemies drop these, and you keep them even if you lose. The first, third and eighth of each kind make you hit that enemy 10% harder.')} ${T(n<a.length?'Find all of them, and every walk starts with a blue khadag.':'Your shelf is full. Every walk now starts with a blue khadag.')}</p>
 <div class="keeps all">${a.map(k=>{const o=KEEP[k],c=shelf[k];return c?tile('k_'+k,T(o.name)+(c>1?' x'+c:''),T(o.txt),T(o.foe)+': +'+known(k)*10+'%'):tile('k_'+k,'???',T('Belongs to: {}',T(o.foe)),'',1)}).join('')}</div><div class="row"><button class="go" data-do="close">${T('Close')}</button></div>`,'notes');
 $('box').classList.add('wide');
}
/* The book that came with the computer. Five chapters, each a left and a right page: what turns into what, what goes with what, the computer at home, what lies in the street, what the kiosk sells.
   how: 'open' lifts the cover, 1 and -1 turn a leaf, 0 changes nothing. During a walk you can read about the parts, but not buy them. */
const CHAPTERS={pairs:'What turns into what',mixes:'What goes with what',rig:'Your computer',finds:'What you find',shop:'The kiosk'};
let chapter='pairs';
const shot=(m,x=17,y=11)=>`<canvas data-m="${m}" data-x="${x}" data-y="${y}" aria-hidden="true"></canvas>`;
const mix=k=>{const w=W[k],l=S?.w[k]?.lv||0,g=S?.g[w.pair]||0,box=q=>S?(q?'[x]\u00a0':'[\u00a0]\u00a0'):'';
 const on=knownEvo(k);
 return`<li${l===6?' class="done"':l===5&&g?' class="soon"':on?'':' class="hush"'}>${face(k,14,9)}<div><b>${on?esc(T(w.evo)):'???'}</b><span><u${l?' class="got"':''}>${box(l)}${esc(T(w.name))} ${S?Math.min(l,5)+'/5':T('level 5')}</u> + <u${g&&on?' class="got"':''}>${on?box(g)+esc(T(P[w.pair].name)):'???'}</u></span></div></li>`};
const blend=(m,on)=>`<li${on?'':' class="hush"'}>${face(m.a,14,9)}${!on?'<pre aria-hidden="true">?</pre>':m.b?face(m.b,14,9):shot('kice',14,9)}<div><b>${on?esc(T(m.name)):'???'}</b><span>${on?esc(dot(T(m.txt))):esc(T(W[m.a].name))+' + ???'}</span></div></li>`;
const part=k=>{const o=RIG[k],l=rig[k]||0,f=rigFull(k),p=f?0:rigPrice(k);
 return`<li>${shot('c_'+k)}<div><b>${esc(T(o.name))}</b><span>${esc(T(o.txt))}</span>${o.one?'':`<em>[${'#'.repeat(l)}${'-'.repeat(o.max-l)}]${l?' '+T('Now {}',o.as(l)):''}</em>`}</div>${f?`<i>${T(o.one?'Yours':'Best there is')}</i>`:reading()?`<i>${tug(p)}</i>`:`<button data-r="${k}" aria-label="${esc(T(o.name))}: ${tug(p)}"${p>money?' disabled':''}>${tug(p)}</button>`}</li>`};
const dot=s=>/[.!?]$/.test(s)?s:s+'.',thing=(m,o)=>`<li>${shot(m)}<div><b>${esc(T(o.name))}</b><span>${esc(dot(T(o.txt)))}</span></div></li>`;
const reading=()=>!!S&&S.phase==='play';       // the walk is only paused
const PAGES={
 pairs(){const a=Object.keys(W).filter(k=>!S||!W[k].main||S.w[k]),n=Math.floor((a.length-1)/2);
  return[`<p>${T('You carry 4 things that fight and 4 that help. From level {} you can carry 5 that fight, and from level {} there is room for 6 that fight and 5 that help. Raise one to level 5 while holding its partner, and the next level-up or box can evolve it.',WIDE,WIDER)}</p><ul class="mix">${a.slice(0,n).map(mix).join('')}</ul>`,`<ul class="mix">${a.slice(n).map(mix).join('')}</ul>`]},
 mixes(){const s=mixesSeen(),n=MIXES.length/2-1,l=MIXES.map(m=>blend(m,s[m.k]));return[`<p>${T('Some things you carry do something to each other. Nobody tells you what. Once you have seen it happen, it is written here.')}</p><ul class="mix two">${l.slice(0,n).join('')}</ul>`,`<ul class="mix two">${l.slice(n).join('')}</ul>`]},
 rig(){const a=Object.keys(RIG),b=a.filter(k=>!RIG[k].one),n=a.reduce((q,i)=>q+(rig[i]||0),0),all=a.reduce((q,i)=>q+RIG[i].max,0);
  return[`<p>${T('What is left in your pocket after a walk goes into your savings, and getting home adds the {} you did not spend on a taxi. Every part helps on every walk after that.',tug(TAXI))}</p><p class="sum"><b>${tug(money)}</b> ${T('saved')}<br>${T('{} of {} levels',n,all)}${reading()?'. '+T('You can buy parts when the walk is over.'):n===all?'. '+T('There is nothing left to buy. It still needs a desk.'):''}</p><ul>${b.slice(0,5).map(part).join('')}</ul>`,`<ul>${b.slice(5).map(part).join('')}</ul><h3>${T('Bought once')}</h3><ul class="once">${a.filter(k=>RIG[k].one).map(part).join('')}</ul>`]},
 finds:()=>[`<h3>${T('Super items')}</h3><ul>${Object.entries(SUPER).map(([k,o])=>thing('s_'+k,o)).join('')}</ul>`,`<h3>${T('In the snow piles')}</h3><ul>${Object.entries(PILE).map(([k,o])=>thing(k,o)).join('')}</ul>`],
 shop(){const a=SHELF.map(k=>thing(GOODS[k].m||'a_'+(S&&mainOf()||picked().arm),GOODS[k]));return[`<p>${T('Kiosks are the small huts on your map. Every note is worth 10₮, and prices climb with your level.')}</p><ul>${a.slice(0,4).join('')}</ul>`,`<ul>${a.slice(4).join('')}</ul>`]},
};
const blank=c=>Object.keys(CHAPTERS).filter(k=>k!==c).map(k=>PAGES[k]().map((t,i)=>`<div class="pg gh ${i?'gr':'gl'}" aria-hidden="true">${i?'':`<h2>${T(CHAPTERS[k])}</h2>`}${t.replace(/<button[^>]*>/g,'<button disabled>').replace(/ data-[a-z]+="[^"]*"/g,'')}</div>`).join('')).join('');
function openBook(c=chapter,how='open',keep=''){
 const y=$('veil').scrollTop,[l,r]=PAGES[chapter=c]();
 show(`<div class="book${how==='open'?' opening':''}"><div class="marks" role="group" aria-label="${T('Chapters')}">${Object.entries(CHAPTERS).map(([k,n])=>`<button data-ch="${k}" aria-pressed="${k===c}">${esc(T(n))}</button>`).join('')}</div>
 <div class="pg left"><h2>${T(CHAPTERS[c])}${c==='pairs'||c==='mixes'?` <small>${T('{} of {} found',secrets()[c==='pairs'?0:1],c==='pairs'?Object.keys(W).length:MIXES.length)}</small>`:''}</h2>${l}</div><div class="pg right">${r}</div>${blank(c)}${how?`<div class="leaf${how==='open'?' cover':how<0?' back':''}" aria-hidden="true">${how==='open'?`<b>${T('User manual')}</b>`:''}</div>`:''}</div><div class="row"><button class="go" data-do="close">${T('Close the book')}</button></div>`,'notes');
 $('box').classList.add('open');if(how)play(how==='open'?'open':'page');const b=keep&&$('box').querySelector(`[data-r="${keep}"]:enabled`)||$('box').querySelector(`[data-ch="${c}"]`);b.focus({preventScroll:true});if(!how)$('veil').scrollTop=y;
}
const turnTo=k=>{const a=Object.keys(CHAPTERS),d=a.indexOf(k)-a.indexOf(chapter);if(d)openBook(k,Math.sign(d))};
function upgrade(k){
 const m=store('money');if(m!=null)money=m;if(!RIG[k]||reading()||rigFull(k)||rigPrice(k)>money){openBook('rig',0,k);return}
 save(-rigPrice(k));rig[k]=(rig[k]||0)+1;store('rig',rig);play(k);openBook('rig',0,k);hint()}
const hint=()=>$('rig').classList.toggle('can',canUpgrade());
/* the line about savings under the numbers of a walk */
const purse=()=>{const e=$('purse');if(e)e.textContent=T('Into your savings: +{}. You have {} now.',tug(e.dataset.n),tug(money))};
/* The enemy library. The figures walk while you read. */
let lib=null;
const LX=24,LY=15,bars=(n,v)=>`<i>${T(n)} <b>${'#'.repeat(v)}</b>${'-'.repeat(5-v)}</i>`,five=v=>Math.max(1,Math.min(5,Math.round(v)));
function openFoes(){
 tally();const a=Object.keys(KEEP),n=a.filter(metYet).length;from='foes';
 const cage=k=>`<button data-foe="${k}" aria-pressed="false" class="${metYet(k)?'':'off'}"><canvas data-f="${k}" aria-hidden="true"></canvas>${metYet(k)?esc(T(KEEP[k].foe)):'???'}</button>`,group=b=>`<div class="cages">${a.filter(k=>!!E[k].boss===b).map(cage).join('')}</div>`;
 show(`<h2>${T('Enemy library')} <small>${T('{} of {} met',n,a.length)}</small></h2><p class="note">${T('Everyone who would like to help you carry it.')} ${T('Red ones carry a box. One shields the others, one splits in two, and one steals your money.')}</p><div class="zoo"><div class="herd">${group(false)}<h3>${T('Bosses')}</h3>${group(true)}</div><div class="keep foe" id="foe" aria-live="polite"></div></div><div class="row"><button class="go" data-do="close">${T('Close')}</button></div>`,'notes');
 $('box').classList.add('wide');
 lib={at:0,list:[...$('box').querySelectorAll('canvas[data-f]')].map(c=>({c,k:c.dataset.f,f:0,off:!metYet(c.dataset.f),pic:[],X:20,Y:13})),room:ghosts(a.map(foeSay))};const k=a.find(metYet)||a[0];meet(k);$('box').querySelector(`[data-foe="${k}"]`).focus({preventScroll:true});
}
const metYet=k=>met[k]!==undefined||shelf[k];
/* room for every text that can come here: they all lie in one place, and only the first is seen */
const ghosts=a=>a.map(t=>`<div class="gh" aria-hidden="true">${t}</div>`).join('');
const foeSay=k=>{const d=E[k];return metYet(k)?`<b>${esc(T(KEEP[k].foe))}</b><span>${esc(T(ABOUT[k][0]))}</span><span class="tip">${esc(T(ABOUT[k][1]))}</span><p class="bars">${bars('Health',five(Math.log2(d.hp/4)*.85))}${bars('Speed',five((d.spd-20)/14))}${bars('Hits',five(d.dmg/4.4))}</p><em>${T('Beaten: {}',num(met[k]||0))}</em>`:`<b>???</b><span>${T('You have not met this one yet.')}</span>`};
function meet(k){
 const el=$('foe');if(!el||!lib||lib.on===k)return;lib.on=k;const d=E[k],on=metYet(k);for(const b of $('box').querySelectorAll('[data-foe]'))b.setAttribute('aria-pressed',String(b.dataset.foe===k));
 el.className=`keep foe${on?'':' off'}${d.boss?' boss':''}`;el.innerHTML=`<canvas aria-hidden="true"></canvas><div class="still"><div>${foeSay(k)}</div>${lib.room}</div>`;
 lib.list=lib.list.filter(o=>!o.big);lib.list.push({c:el.firstChild,k,f:0,off:!on,pic:[],big:1});lib.at=0;strut(0)}
for(const n of['focusin','pointerover','click'])$('box').addEventListener(n,e=>{const b=e.target.closest('[data-foe]');if(b&&(n!=='pointerover'||e.pointerType==='mouse'))meet(b.dataset.foe)});
function strut(now){
 if(!lib||now<lib.at)return;const first=!lib.at;lib.at=now+130;
 for(const o of lib.list){const r=o.c.getBoundingClientRect();if(!first&&(o.off||nomove||r.bottom<0||r.top>innerHeight))continue;
  const i=o.f++%Models.sheet[o.k].n,X=o.X||lib.X||LX,Y=o.Y||lib.Y||LY,hat=lib.hat&&crowned()&&o.c.parentNode.classList.contains('on')?1:0;Ascii.paint(o.c,o.pic[i+99*hat]??=Ascii.cells(o.k,X,Y,{frame:i,all:1,yaw:lib.yaw||0,crown:hat}),X,Y,5,8,o.off)}
}
/* Before you set off: who you are and what you hold. The game remembers both. */
let night=0;
const armLine=k=>`<b>${esc(T(W[k].name))}</b> <i>${T(W[k].far?'From a distance':'Up close')}</i><br>${esc(T(W[k].txt[0]))}. <em>${esc(knownEvo(k)?T('With duct tape it becomes: {}',T(W[k].evo)):T('What it turns into, you find out yourself.'))}</em>`;
const armTiles=(on,all)=>`<div class="picks arms" role="group" aria-label="${T('What are you holding?')}">${Object.keys(W).filter(k=>W[k].main&&(all||k!==on)).map(k=>`<button data-arm="${k}" aria-pressed="${k===on}"${k===on?' class="on"':''}><canvas data-m="a_${k}" data-x="25" data-y="14" aria-hidden="true"></canvas>${esc(T(W[k].name))}</button>`).join('')}</div>`;
const whoLine=k=>open(k)?`<b>${esc(T(WHO[k].name))}</b><br>${esc(T(WHO[k].txt))}`:`<b>???</b><br>${esc(T('Comes along once you have found this keepsake: {}',T(KEEP[WHO[k].need].name)))}`;
const whenTiles=on=>`<div class="picks when" role="group" aria-label="${T('When are you going?')}">${[['night','Night','20:45, snowing'],['day','Day','15:00, sunny']].map(([k,n,s])=>`<button data-when="${k}" aria-pressed="${k===on}"${k===on?' class="on"':''}><b>${T(n)}</b><small>${T(s)}</small></button>`).join('')}</div>`;
/* Where to? The walks, in the order they open. */
const walkLine=k=>`${km(UB.ROUTES[k].km)}, ${T('{} waves',STAGE[k].rows.length)}`;
function openWhere(){
 const at=going(),had=trips();from='start';back=null;
 show(`<h2>${T('Where to?')}</h2><div class="trips">${STAGES.map((k,i)=>{const c=STAGE[k],on=unlocked(k),h=had[k]||{},n=k==='home'?Math.max(h.n||0,store('best')?.wins||0):h.n||0;
  return`<button data-trip="${k}"${on?'':' aria-disabled="true"'} class="${k===at?'on':''}${on?'':' shut'}"><u>${i+1}</u><canvas data-m="${c.pic}" data-x="26" data-y="15"${on?'':' data-off="1"'} aria-hidden="true"></canvas><b>${esc(T(c.name))}</b><small>${walkLine(k)}</small><span>${esc(on?T(c.why):T('First get to: {}',T(STAGE[STAGES[i-1]].name)))}</span><em>${on?n?'[x] '+(h.s?T('Best: {}',num(h.s)):T('Done')):h.s?T('Best: {}',num(h.s)):T('New'):''}${on&&heatOf(k)>=.1?` <i><q>${T('How hard')} </q>[${'#'.repeat(Math.round(heatOf(k)*5))}${'-'.repeat(5-Math.round(heatOf(k)*5))}]</i>`:''}</em></button>`}).join('')}</div>
 <div class="row"><button data-do="close">${T('Close')}</button></div>`,'notes');
 $('box').classList.add('wide');($('box').querySelector('.trips .on')||$('box').querySelector('.trips button')).focus({preventScroll:true});
}
/* the stickers, on the side of the box */
const badge=(k,big='')=>`<pre class="stk${big}" style="--c:${Models.STICKER[k]}" aria-hidden="true">${STICKERS[k].art.map(esc).join('\n')}</pre>`;
function openStickers(){
 const a=Object.keys(STICKERS),g=stuck(),n=a.filter(k=>g[k]).length;from='sticks';
 show(`<h2>${T('Stickers')} <small>${T('{} of {} on the box',n,a.length)}</small></h2><p class="note">${T('Do what it says once, and it stays on your box on every walk after that.')}</p><div class="carton">${a.map(k=>`<div class="${g[k]?'':'off'}">${g[k]?badge(k):'<pre class="stk none" aria-hidden="true">?</pre>'}<b>${esc(T(STICKERS[k].name))}</b><span>${esc(T(STICKERS[k].how))}</span></div>`).join('')}</div><div class="row"><button class="go" data-do="close">${T('Close')}</button></div>`,'notes');
 $('box').classList.add('wide');
}
const lines=(a,f)=>ghosts(a.map(k=>`<p class="about">${f(k)}</p>`));
function openPick(eve){
 night=eve;from=eve?'eve':'start';const{who,arm}=picked();if(!eve)back=openWhere;
 show(`${eve?`<h2>${T('Who is walking?')}</h2>`:`<div class="whose"><h2>${T('Who is walking?')} <small>${esc(T(STAGE[going()].name))}</small></h2>${whenTiles(byDay()?'day':'night')}</div>`}<div class="picks who" role="group" aria-label="${T('Who is walking?')}">${Object.keys(WHO).map(k=>`<button data-who="${k}" aria-pressed="${k===who}" class="${k===who?'on':''}${open(k)?'':' shut'}"><canvas data-f="${suit(k)}" aria-hidden="true"></canvas>${open(k)?esc(T(WHO[k].name)):'???'}</button>`).join('')}</div><div class="still"><p class="about" id="whoIs" aria-live="polite">${whoLine(who)}</p>${lines(Object.keys(WHO),whoLine)}</div>
 <h3>${T('What are you holding?')}</h3>${armTiles(arm,1)}<div class="still"><p class="about" id="armIs" aria-live="polite">${armLine(arm)}</p>${lines(Object.keys(W).filter(k=>W[k].main),armLine)}</div><div class="row stay"><button class="go" data-do="walk">${T(eve?"New Year's Eve":'Start walking')}</button><button data-do="close">${T(eve?'Close':'Back')}</button><button data-do="duo" class="two" aria-pressed="${duo}">${both()}</button>${hasCrown?`<button data-do="crown" class="tick" aria-pressed="${!hatOff}">${hatOn()}</button>`:''}${kept()?`<span class="note">${T('You still have a walk to continue. A new one takes its place.')}</span>`:''}</div>`,'notes');
 $('box').classList.add('wide');lib={at:0,X:25,Y:14,yaw:1,hat:1,day:!eve&&byDay(),list:[...$('box').querySelectorAll('canvas[data-f]')].map(c=>({c,k:c.dataset.f,f:0,off:c.parentNode.classList.contains('shut'),pic:[]}))};strut(0);
 $('box').querySelector('.go').focus({preventScroll:true});
}
function pick1(b){
 const w=b.dataset.who,a=b.dataset.arm,d=b.dataset.when;if(d){store('when',d);if(lib)lib.day=d==='day';play('click')}else if(w){$('whoIs').innerHTML=whoLine(w);if(!open(w))return;store('who',w);dress()}else{store('arm',a);$('armIs').innerHTML=armLine(a);play({shovel:'swing',whip:'lash',bones:'bones',candle:'pop',laser:'laser',disc:'throw'}[a])}
 for(const o of b.parentNode.children){const on=o===b;o.classList.toggle('on',on);o.setAttribute('aria-pressed',String(on))}if(w&&lib)lib.at=0
}
/* the sliders: the street, everything else, the music of the walk and, at the menu, its songs */
/* mine: the walk you just finished */
const tops=(l,n,mine)=>l.length?`<ol class="tops">${l.map((e,i)=>[e,i]).filter(([,i])=>i<n||i===mine).map(([e,i])=>`<li${i===mine?' class="mine"':''}><i>${i+1}</i><b>${esc(e.n)}</b><span>${num(e.s)}</span><small>${[STAGE[e.g]?T(STAGE[e.g].name):'',km(e.k),e.w?T('home'):e.a?T('got there'):'',e.e?T("New Year's Eve"):'',e.d?T('Two players'):''].filter(Boolean).join(', ')}</small></li>`).join('')}</ol>`:`<p class="note">${T('Nobody yet. Finish a walk and you are first.')}</p>`;
/* everybody's best walk, once it arrives. A week starts on Monday, by the clock in Ulaanbaatar, so everyone sees the same one */
let span='week';
const monday=()=>{const d=new Date(Date.now()+288e5);return new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate()-(d.getUTCDay()+6)%7)-288e5).toISOString()};
const spans=h=>`<div class="spans" role="group" aria-label="${T('Leaderboard')}">${h||''}${[['week','This week'],['all','All time']].map(([k,n])=>`<button data-span="${k}" aria-pressed="${k===span}">${T(n)}</button>`).join('')}</div>`;
function shared(n){
 const el=$('all'),k=span;if(!el)return;el.style.minHeight=(n+1)*32+'px';el.innerHTML=`<p class="note">${T('Loading')}...</p>`;const put=h=>{if(k===span)el.innerHTML=h};
 post().then(()=>Online.top(k==='week'&&monday())).then(l=>put(l.length||k!=='week'?tops(l,n,l.findIndex(e=>e.n===me)):`<p class="note">${T('Nobody yet this week. Finish a walk and you are first.')}</p>`)).catch(()=>put(`<p class="note">${T('No connection right now. Your score is saved and will be sent later.')}</p>`));
}
function spanTo(k){span=k;for(const b of $('box').querySelectorAll('[data-span]'))b.setAttribute('aria-pressed',String(b.dataset.span===k));shared(mode==='over'?5:10)}
/* What happened while you were away: a newer game is online, or somebody has passed you. above: who was ahead of you the last time,
   beat: who has passed you since, until you look at the leaderboard or pass them again */
let newsAt=-1e9;
function passed(l){
 const own=Math.max(0,...l.filter(e=>e.n===me).map(e=>e.s),...board().filter(e=>e.n===me).map(e=>e.s));if(!own)return;
 const up=l.filter(e=>e.n!==me&&e.s>own).map(e=>e.n),old=store('above'),was=old&&old.n===me?old.up:null,news=((old&&old.n===me&&store('beat'))||[]).filter(n=>up.includes(n));
 if(was)for(const n of up)if(!was.includes(n)&&!news.includes(n))news.push(n);
 store('above',{n:me,up});store('beat',news)}
function tidings(){
 const l=store('beat')||[],a=[Fresh.out?`<button class="new1" data-n="fresh">${T('New version, refresh')}</button>`:'',me&&l.length?`<button data-n="beat">${esc(l.length>3?T('{} and {} more just beat your score',l.slice(0,2).join(', '),l.length-2):T('{} just beat your score',l.join(', ')))}</button>`:'',canApp()&&store('best')&&!store('app')?`<button data-n="app">${T('Put it on your phone')}</button>`:''].join('');
 const e=$('news');if(e.dataset.h!==lang+a){e.dataset.h=lang+a;const on=e.querySelector('.on');e.innerHTML=a;if(on)$($('goon').hidden?'start':'goon').focus({preventScroll:true})}e.hidden=!a;mid()}
async function news(){
 if(mode!=='menu')return;Fresh.look().then(v=>{if(v&&mode==='menu')tidings()});
 if(!Online.on||!me||performance.now()-newsAt<6e4)return;newsAt=performance.now();
 try{await post();passed(await Online.top());if(mode==='menu')tidings()}catch{}}
/* Reviews: one to five stars and a few words. back: the panel to return to, if it was not the menu */
let stars=0,back=null;
/* a khuushuur for the three of them. The payment is made on somebody else's page, in a tab of its own: the game never sees any of it.
   The address is in js/online.js. A secret key pasted there by mistake is not an address, so nothing happens with it */
const treat=()=>typeof DONATE==='string'&&/^https:\/\/[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(DONATE)&&!/sk_(live|test)_/.test(DONATE)?DONATE:'';
/* The crown: whoever paid keeps it, and puts it on or takes it off where you choose who is walking. hatOff: it is off. owing: the payment pages this browser has opened and not seen paid yet, the newest last.
   The helper (js/online.js) is asked about them when you come back to the game. thanks: paid, but you have not been told yet */
const H24=864e5,LEAST=1000,MOST=1000000,SUMS=[[3000,'one khuushuur'],[9000,'one each'],[20000,'and milk tea']];
let hasCrown=!!store('crown'),hatOff=!!store('bare'),owing=[].concat(store('owing')||[]).filter(o=>o&&/^pi_\w+$/.test(o.id)&&Date.now()-o.at<7*H24),thanks=false,loading=!!window.Load,asking=false,askedAt=0,payUrl='',payTab=null;
const crowned=()=>hasCrown&&!hatOff,wearHat=on=>{hatOff=!on;store('bare',hatOff)},crownIt=()=>{hasCrown=true;store('crown',Date.now());wearHat(true);thanks=true},offers=()=>typeof CROWN!=='undefined'&&CROWN===true&&Online.on,sumNow=()=>+$('sum').value.replace(/\D/g,'');
function openTreat(){
 if(offers()){
  from='treat';show(`<h2>${T('Buy us a khuushuur')}</h2><div class="treat">${shot('crown',22,10)}<div><p>${T('The game is free. If you liked the walk, you can buy the three of us a khuushuur.')}</p><p class="note">${T(hasCrown?'The crown is already yours. You put it on and take it off where you choose who is walking.':'You get a crown to keep. It is only for looks.')}</p></div></div><div class="sums" role="group" aria-label="${T('How much?')}">${SUMS.map(([n,s],i)=>`<button data-sum="${n}" aria-pressed="${!i}">${num(n)}\u20ae<small>${T(s)}</small></button>`).join('')}<label><span>${T('Another amount')}</span><input id="sum" type="text" inputmode="numeric" autocomplete="off" maxlength="9" value="${num(SUMS[0][0])}"></label></div><div class="row"><button class="go" data-do="pay">${T('Open the payment page')}</button><button data-do="close">${T('Close')}</button><p class="note" id="paid" aria-live="polite"></p></div>`,'notes');
  $('sum').oninput=()=>{const n=sumNow();$('sum').value=n?num(Math.min(n,9999999)):'';sumOn()};$('box').querySelector('.go').focus({preventScroll:true});return}
 from='treat';show(`<h2>${T('Buy us a khuushuur')}</h2><div class="treat"><canvas aria-hidden="true" data-m="soup" data-x="26" data-y="14"></canvas><div><p>${T('The game is free. If you liked the walk, you can buy the three of us a khuushuur.')}</p><p class="note">${T('You choose how much. It changes nothing in the game.')}</p></div></div><div class="row"><button class="go" data-do="pay">${T('Open the payment page')}</button><button data-do="close">${T('Close')}</button></div>`,'notes')}
const sumOn=()=>{for(const b of $('box').querySelectorAll('[data-sum]'))b.setAttribute('aria-pressed',String(+b.dataset.sum===sumNow()))};
/* The tab is opened at once, with a few words in it: a browser stops one that opens later by itself */
async function payNow(){
 const n=sumNow(),b=$('box').querySelector('[data-do=pay]'),say=s=>{const e=$('paid');if(e)e.textContent=T(s,num(LEAST)+'\u20ae',num(MOST)+'\u20ae')};
 if(b.disabled)return;if(!(n>=LEAST&&n<=MOST)){say('From {} to {}.');$('sum').focus();return}
 b.disabled=true;say('Opening the payment page...');payTab=window.open('','_blank');
 try{payTab.opener=null;payTab.document.title=T('Buy us a khuushuur');payTab.document.body.style.cssText='margin:0;display:grid;place-items:center;height:100vh;background:#080b16;color:#e8ebf5;font:500 18px monospace';payTab.document.body.textContent=T('Opening the payment page...')}catch{}
 try{
  const r=await Online.pay(n);owing=[...owing,{id:r.id,at:Date.now()}].slice(-3);store('owing',owing);payUrl=r.url;
  try{payTab.location.replace(r.url)}catch{payTab=null}
  if(from==='treat'&&mode==='notes')openWait();
 }catch{try{payTab.close()}catch{}
  if(from!=='treat'||!$('paid'))return;b.disabled=false;say('The payment page did not open. Try again in a minute, or pay without the crown.');
  if(treat()&&!$('box').querySelector('[data-do=plain]')){b.insertAdjacentHTML('afterend',`<button data-do="plain">${T('Pay without the crown')}</button>`);fit()}}}
function openWait(){
 from='treat';show(`<h2>${T('Waiting for the khuushuur')}</h2><div class="treat">${shot('crown',22,10)}<div><p>${T('Pay on the page that opened, then come back here. The crown comes by itself.')}</p><p class="note" id="paid" aria-live="polite">${T('Not paid yet.')}</p></div></div><div class="row"><button class="go" data-do="topay">${T(payTab?'Open it again':'Open the payment page')}</button><button data-do="close">${T('Close')}</button></div>`,'notes');askedAt=performance.now()}
async function askPaid(){
 if(asking||!owing.length)return;asking=true;askedAt=performance.now();let over=0;
 for(const o of[...owing].reverse())try{const r=await Online.paid(o.id);if(r.paid)crownIt();else if(r.over)over=1;if(r.paid||r.over){owing=owing.filter(p=>p!==o);store('owing',owing)}}catch{break}
 asking=false;if(thanks)thankNow();else if(over&&!owing.length&&from==='treat'&&$('paid')&&$('box').querySelector('[data-do=topay]')){$('paid').textContent=T('This payment page has closed. Start again.');$('box').querySelector('[data-do=topay]').disabled=true;$('box').querySelector('[data-do=close]').focus()}}
/* every four seconds while you wait, now and then for an hour after that, and each time you come back to the page */
setInterval(()=>{if(document.hidden||mode==='play')return;if(thanks)thankNow();if(!owing.length)return;const wait=from==='treat'&&mode==='notes'&&$('box').querySelector('[data-do=topay]'),late=Date.now()-owing[owing.length-1].at>36e5;if(performance.now()-askedAt>(wait?4e3:late?6e5:3e4))askPaid()},1000);
/* Crowns that are given by hand, by initials (the table crowns on Supabase). The game asks when you come to the menu, every ten minutes at most, and
   takes each gift once in this browser */
const hadGifts=[].concat(store('gifts')||[]);let giftAt=-1e9,giftFor='';
async function gifted(){
 const n=me,now=performance.now();if(!n||!offers()||n===giftFor&&now-giftAt<6e5)return;giftFor=n;giftAt=now;
 try{const g=(await Online.gift(n)).gift,k=n+' '+g;if(!g||n!==me||hadGifts.includes(k))return;hadGifts.push(k);store('gifts',hadGifts.slice(-20));crownIt();thankNow()}catch{giftAt=now-54e4}}      // no answer: again in a minute
/* never in the middle of a walk: then it waits for the menu or the last page */
function thankNow(){
 if(!thanks||loading)return;const end=mode==='over'&&$('box').querySelector('[data-do=menu]');if(mode!=='menu'&&!end&&!(mode==='notes'&&from==='treat'))return;
 thanks=false;const h=$('box').innerHTML;payTab=null;      // their page stays open: it may be showing the receipt
 from='treat';show(`<h2>${T('Thank you!')}</h2><div class="treat you"><canvas aria-hidden="true" data-m="${suit(picked().who)}" data-crown="1" data-x="40" data-y="26"></canvas><div><p>${T('The khuushuur arrived hot. We ate it standing up, with our gloves on.')}</p><p class="note">${T('The crown is yours to keep. You can take it off where you choose who is walking.')}</p></div></div><div class="row"><button class="go" data-do="close">${T('Put it on')}</button></div>`,'notes');
 if(end)back=()=>{show(h,'over');purse()};play('chest');play('level')}
function openReview(){
 from='review';stars=0;
 show(`<h2>${T('Feedback')}</h2><p class="note">${T('How was the walk? Only the one who made the game reads this.')}</p><div class="stars" role="group" aria-label="${T('Stars')}">${[1,2,3,4,5].map(i=>`<button data-s="${i}" aria-pressed="false" aria-label="${T('{} of 5',i)}">*</button>`).join('')}</div><label class="words"><span>${T('What did you like? What should change?')}</span><textarea id="words" rows="4" maxlength="1000"></textarea></label><div class="row"><button class="go" data-do="send" disabled>${T('Send')}</button><button data-do="close">${T('Close')}</button><p class="note" id="sent" aria-live="polite"></p></div>`,'notes')}
const rate=n=>{stars=n;$('box').querySelectorAll('[data-s]').forEach(b=>{b.classList.toggle('on',+b.dataset.s<=n);b.setAttribute('aria-pressed',String(+b.dataset.s===n))});$('box').querySelector('[data-do=send]').disabled=!n};
function sendReview(){
 const b=$('box').querySelector('[data-do=send]');if(!stars||b.disabled)return;b.disabled=true;const e={n:me,stars,text:$('words').value.trim().slice(0,1000),lang};
 $('sent').textContent=T('Sending')+'...';mail(e).then(()=>{const el=$('sent');if(!el)return;const waits=(store('unsent')||[]).some(q=>q.stars);el.textContent=T(waits?'Thank you! It is saved here and will be sent when there is a connection.':'Thank you! It is sent.');el.classList.add('ok');$('words').disabled=true;$('box').querySelectorAll('[data-s]').forEach(b=>b.disabled=true);$('box').querySelector('[data-do=close]').focus()})}
function openBoard(){
 from='tops';store('beat',[]);$('news').hidden=true;tidings();show(`<h2>${T('Leaderboard')}</h2><p class="note">${me?T('You are {}.',`<b class="ini">${esc(me)}</b>`):T('Your initials are asked for after your first walk, or set them now.')}</p>${Online.on?`<div class="twin"><div>${spans(`<h3>${T('Everyone')}</h3>`)}<div id="all"></div></div><div><h3>${T('On this computer')}</h3>${tops(board(),10,-1)}</div></div>`:tops(board(),10,-1)}<div class="row"><button class="go" data-do="close">${T('Close')}</button><button data-do="rename">${T(me?'Change initials':'Set initials')}</button></div>`,'notes');
 if(Online.on)shared(10)}
/* Three letters or numbers: pick them from the grid, or type them. slot: the one you are choosing, abc: which alphabet the grid shows */
let slots=[],slot=0,named=null,abc='en';
function askName(then){
 named=then;slot=0;slots=me?[...me]:['','',''];abc=slots.some(c=>LETTERS.mn.includes(c))?'mn':slots.some(c=>LETTERS.en.includes(c))?'en':lang;
 show(`<h2>${T('Your initials')}</h2><p class="note">${T('Pick three letters or numbers for the leaderboard. You are asked only once, and can change them in the menu.')}</p><div class="abc">${[0,1,2].map(i=>`<button class="slot" data-l="${i}" aria-label="${T('Letter {}',i+1)}"><b></b></button>`).join('')}</div><div class="keyz" id="keyz"></div><div class="keyz">${DIGITS.map(c=>`<button data-c="${c}">${c}</button>`).join('')}</div><div class="row"><button class="go" data-do="name">${T("That's me")}</button><button data-do="abc" id="abc"></button></div>`,'name');
 grid1();onto(slots[0]||LETTERS[abc][0])}
function grid1(){$('keyz').className='keyz '+abc;$('keyz').innerHTML=LETTERS[abc].map(c=>`<button data-c="${c}">${c}</button>`).join('');$('abc').textContent=abc==='mn'?'ABC':'АБВ';spell()}
const onto=c=>{const b=[...$('box').querySelectorAll('[data-c]')].find(b=>b.dataset.c===c)||$('box').querySelector('[data-c]');b.focus({preventScroll:true})};
function spell(){
 $('box').querySelectorAll('.slot').forEach((e,i)=>{e.firstChild.textContent=slots[i]||'_';e.classList.toggle('on',i===slot);e.setAttribute('aria-pressed',String(i===slot))});
 $('box').querySelector('.go').disabled=slots.some(c=>!c);for(const b of $('box').querySelectorAll('[data-c]'))b.classList.toggle('on',b.dataset.c===slots[slot])}
/* one more. After the last one you only have to say that this is you */
function letter(c){slots[slot]=c;const last=slot===2,gap=slots.findIndex(c=>!c);slot=last?gap<0?2:gap:slot+1;spell();if(last&&gap<0)$('box').querySelector('.go').focus({preventScroll:true})}
function sign(){
 if(slots.some(c=>!c)){play('block');return}
 if(!me){const b=store('best');if(b&&b.score&&!board().length)store('board',[{n:slots.join(''),s:Math.round(b.score),k:Math.round(farthest(b)*10)/10,w:b.wins?1:0,e:0,d:0,t:0}])}      // the high score you already had
 me=slots.join('');store('name',me);const f=named;named=null;f()}
function spellKey(e){
 const c=e.code,k=(e.key||'').toUpperCase();if(c==='Tab')return;
 if((c==='Enter'||c==='Space')&&!e.repeat&&ready()&&$('box').contains(document.activeElement)&&document.activeElement.tagName==='BUTTON')return;      // the button does it
 e.preventDefault();if(!ready())return;
 if(/^Arrow/.test(c)){const b=[...$('box').querySelectorAll('button:enabled')],a=document.activeElement,to=toward(b,a,DIR[c])||toward(b,a,DIR[c],1);if(to)to.focus({preventScroll:true})}
 else if(e.repeat)return;
 else if(c==='Backspace'||c==='Escape'&&!me){if(!slots[slot]||slot===2&&!slots[2])slot=Math.max(0,slot-1);slots[slot]='';spell();onto(LETTERS[abc][0])}
 else if(c==='Enter')sign();
 else if(c==='Escape'&&me){const f=named;named=null;f()}
 else if(k.length===1&&(DIGITS.includes(k)||LETTERS.en.includes(k)||LETTERS.mn.includes(k))){letter(k);play('click')}
}
/* the music of the walk: four songs, each with a picture of its own. Press one and it plays to you for a little */
const SONG4=[['warm','n_warm','Slow and warm'],['bounce','n_bounce','Bouncing'],['drive','n_drive','Night drive'],['hard','n_hard','Hard']];
let tune=SONG4.some(s=>s[0]===store('tune'))?store('tune'):'warm';Sound.pick?.(tune);
const tunes=(big='')=>`<div class="tunes${big}" role="group" aria-label="${T('Walk music')}">${SONG4.map(([k,m,n])=>`<button data-tune="${k}" aria-pressed="${k===tune}">${shot(m,18,12)}<b>${T(n)}</b><i aria-hidden="true"></i></button>`).join('')}</div>`;
function setTune(k){
 tune=k;store('tune',k);if(mute)toggleMute();if(!vol.walk){vol.walk=1;store('vol',vol);Sound.level('walk',1);const e=$('box').querySelector('[data-v=walk]');if(e){e.value=100;e.nextElementSibling.textContent='100%'}}
 Sound.pick(k,1);for(const b of $('box').querySelectorAll('[data-tune]')){b.setAttribute('aria-pressed',String(b.dataset.tune===k));b.lastChild.textContent=''}tuneIcon()}
/* the little picture beside Music in the menu */
function tuneIcon(){const c=$('tunes')?.querySelector('canvas');if(!c)return;c.dataset.m=SONG4.find(s=>s[0]===tune)[1];portrait(c)}
/* while a song plays to you: how far it is. Leaving the page ends it */
let heard=false;
function trial(){
 const b=Sound.band;if(!b)return;if(b.show<0){if(heard){heard=false;for(const e of $('box').querySelectorAll('.tunes i'))e.textContent=''}return}heard=true;const e=!$('veil').hidden&&$('box').querySelector('.tunes [aria-pressed=true] i');if(!e){Sound.shush();return}
 const t=Sound.trying?'='.repeat(b.heat+1)+'-'.repeat(4-b.heat):(Sound.BEAT?b:Sound.calm).no?'x':'...';if(e.textContent!=='['+t+']')e.textContent='['+t+']'}
function openTunes(){from='tunes';show(`<h2>${T('Walk music')}</h2>${tunes(' big')}<div class="row"><button class="go" data-do="close">${T('Close')}</button></div>`,'notes');$('box').querySelector('[data-tune='+tune+']').focus({preventScroll:true})}
const sliders=(songs=S&&pocket)=>`<div class="vols">${[['street','Street noise'],['fx','Effects'],['walk','Walk music'],...(S?[]:[['song','Menu music']])].map(([k,n])=>{const v=Math.round(vol[k]*100);return`<label><span>${T(n)}</span><input type="range" min="0" max="100" step="5" value="${v}" data-v="${k}"><output>${v}%</output></label>`}).join('')}${songs?tunes():''}<div class="flips"><button data-do="mute">${T(mute?'Turn the sound on':'Turn the sound off')}</button><button data-do="shake">${shakeSay()}</button>${shakes()||pads.length?`<button data-do="buzz">${T(buzzing?'Turn the buzz off':'Turn the buzz on')}</button>`:''}</div><div class="sets"><div class="aims" role="group" aria-label="${T('Screen effects')}"><span>${T('Screen effects')}</span>${[['all','Normal'],['few','Fewer']].map(([k,n])=>`<button data-fx="${k}" aria-pressed="${(k==='few')===calm}">${T(n)}</button>`).join('')}</div><div class="aims" role="group" aria-label="${T('Aiming')}"><span>${T('Aiming')}</span>${[['auto','Auto'],['manual','Manual']].map(([k,n])=>`<button data-aim="${k}" aria-pressed="${k===aiming}">${T(n)}</button>`).join('')}</div></div>${thumbs()?`<div class="aims" role="group" aria-label="${T('Joystick')}"><span>${T('Joystick')}</span>${[['free','Follows your thumb'],['fixed','Stays in place']].map(([k,n])=>`<button data-stick="${k}" aria-pressed="${(k==='fixed')===pinnedStick}">${T(n)}</button>`).join('')}</div>`:''}<div class="still"><p class="note" id="aimIs" aria-live="polite">${aimLine()}</p>${ghosts(['auto','manual'].map(k=>`<p class="note">${aimLine(k)}</p>`))}</div>${!S&&Online.on?`<p class="note">${T('If something breaks, the game sends what broke, your level and your weapons. No names.')}</p>`:''}</div>`;
const aimLine=(aim=aiming)=>T(aim==='auto'?'Ranged weapons aim by themselves.':thumbs()?'Ranged weapons shoot where your right thumb points. Walk with the left one, and tap on the right to block.':'Ranged weapons shoot at the mouse pointer, and a click blocks. Without a mouse they shoot the way you walk.')+(pads.length&&aim==='manual'?' '+T('On a gamepad, the right stick aims.'):'');
/* fewer effects also turns the shaking off, and normal puts it back the way it was. You can still turn it on or off by itself */
const shakeSay=()=>T(shaking?'Turn off screen shake':'Turn on screen shake');
function setCalm(on){if(on!==calm){if(on)store('shook',shaking);shaking=on?false:store('shook')??true;store('shake',shaking)}calm=on;nomove=still0&&on;store('calm',on);document.body.classList.toggle('calm',on);dirty=true;
 for(const b of $('box').querySelectorAll('[data-fx]'))b.setAttribute('aria-pressed',String((b.dataset.fx==='few')===on));const b=$('box').querySelector('[data-do=shake]');if(b)b.textContent=shakeSay()}
function setAim(k){aiming=k==='manual'?k:'auto';store('aim',aiming);thumb=null;dirty=true;for(const b of $('box').querySelectorAll('[data-aim]'))b.setAttribute('aria-pressed',String(b.dataset.aim===aiming));$('aimIs').textContent=aimLine()}
/* onto the home screen of a phone (js/app.js). A phone that can ask, asks; for the others these are the steps */
const APPLE=['Tap the share button of the browser.','Choose "Add to Home Screen".','Tap "Add".'],HOWTO={apple:APPLE,menu:['Open the menu of the browser.','Choose "Add to Home screen".'],inside:['Tap the dots in the corner.','Choose "Open in browser".','Press this button again there.']};
function openApp(){
 const how=App.how;store('app',1);$('news').querySelector('[data-n=app]')?.remove();if(how==='ask'){App.add();return}
 from='app';show(`<div class="appy"><img src="icons/icon-192.png" width="84" height="84" alt=""><h2>${T('The game on your phone')}</h2></div><p class="note">${T('It gets its own icon, opens without the bar of the browser and works without internet.')}</p>${how==='inside'?`<p>${T('This is the small browser of another app. Open the link in Chrome or Safari first.')}</p>`:''}<ol class="steps">${HOWTO[how].map(t=>`<li>${esc(T(t))}</li>`).join('')}</ol>${App.apple&&how==='apple'&&kept()?`<p class="note">${T('Finish the walk you are on first. The icon starts without it.')}</p>`:''}<div class="row"><button class="go" data-do="close">${T('Close')}</button></div>`,'notes');
 App.carry(true)}
const canApp=()=>!S&&window.App&&App.can;
function openSettings(){from='settings';show(`<h2>${T('Settings')}</h2>${sliders()}<div class="row"><button class="go" data-do="close">${T('Close')}</button>${thumbs()?'':`<button data-do="keys">${T('Choose your keys')}</button>`}<button data-do="review">${T('Feedback')}</button>${canApp()?`<button data-do="app">${T('Put it on your phone')}</button>`:''}</div>`,'notes')}
/* Everything you collect, behind one button: whom you have met, what they left behind, the stickers, and the book. Closing one of them brings you back here */
const HOARD={foes:['Enemy library',()=>shot('rat',26,15),openFoes,()=>{const a=Object.keys(KEEP);return T('{} of {} met',a.filter(metYet).length,a.length)}],
 shelf:['Keepsakes',()=>shot('k_rat',26,15),openShelf,()=>{const a=Object.keys(KEEP);return T('{} of {} found',a.filter(k=>shelf[k]).length,a.length)}],
 sticks:['Stickers',()=>`<span class="stuck">${badge(Object.entries(stuck()).sort((a,b)=>b[1]-a[1])[0]?.[0]||'gandan')}</span>`,openStickers,()=>{const a=Object.keys(STICKERS),g=stuck();return T('{} of {} on the box',a.filter(k=>g[k]).length,a.length)}],
 notes:['User manual',()=>shot('c_book',26,15),()=>openBook('pairs'),()=>{const[a,b]=secrets();return T('{} of {} secrets found',a+b,Object.keys(W).length+MIXES.length)}]};
function openHoard(k='foes'){
 tally();from='hoard';back=null;
 show(`<h2>${T('Collection')}</h2><div class="hoard">${Object.entries(HOARD).map(([k,[n,m,,s]])=>`<button data-hoard="${k}">${m()}<b>${esc(T(n))}</b><small>${esc(s())}</small></button>`).join('')}</div><div class="row"><button data-do="close">${T('Close')}</button></div>`,'notes');
 $('box').classList.add('wide');$('box').querySelector(`[data-hoard="${k}"]`).focus({preventScroll:true})}
const both=()=>(duo?'[x] ':'[ ] ')+T('Two players'),hatOn=()=>`<i>${hatOff?'[ ]':'[x]'} </i>${T('Crown')}`;
const fresh=()=>S.newest?`<div class="new12"><h3>${T(S.newest.length>1?'New stickers on the box':'A new sticker on the box')}</h3>${S.newest.map(k=>`<div>${badge(k)}<b>${esc(T(STICKERS[k].name))}</b></div>`).join('')}</div>`:'';
const found=()=>{const a=Object.keys(S.kept);return a.length?`<div class="got"><h3>${T('Keepsakes from this walk')}</h3><div class="keeps few">${a.map(k=>tile('k_'+k,T(KEEP[k].name)+(S.kept[k].n>1?' x'+S.kept[k].n:''),T(KEEP[k].txt),S.kept[k].fresh?T('New'):'')).join('')}</div></div>`:''};
const room4=()=>SLOTS+(S.lv>=WIDE)+(S.lv>=WIDER),roomG=()=>SLOTS+(S.lv>=WIDER);          // how many tools and how much gear you can carry now
/* What turns into what, and what goes with what, stays a secret until you have made it happen. Whatever you found out is written in the book */
const grown=()=>store('grown')||{},knownEvo=k=>!!(grown()[k]||S&&S.w[k]&&S.w[k].lv===6);
function grew(k){const g=grown();if(g[k])return false;g[k]=1;store('grown',g);return true}
const secrets=()=>{const m=mixesSeen(),g=grown();return[Object.keys(W).filter(k=>g[k]).length,MIXES.filter(o=>m[o.k]).length]};
const sum2=k=>T(W[k].name)+' + '+T(P[W[k].pair].name);
/* what the card says about the other things you carry: by name if you know it already, and otherwise only that there is something */
function hints(k,lv,own,pair,on){
 const l=[];if(own)l.push(on?T('Pairs with your {}.',T(pair)):T('Pairs with something you carry.'));
 if(W[k]&&lv===1){const m=MIXES.filter(m=>m.b&&(m.a===k&&S.w[m.b]||m.b===k&&S.w[m.a])),s=mixesSeen(),q=m.filter(o=>s[o.k]);if(m.length>q.length)l.push(T('Reacts with something you carry.'));for(const o of q.slice(0,l.length?1:2))l.push(T('Reacts with your {}.',T(W[o.a===k?o.b:o.a].name)))}
 return l.map(s=>` <em>${esc(s)}</em>`).join('')}
const evos=()=>Object.keys(S.w).filter(k=>S.w[k].lv===5&&S.g[W[k].pair]);
const mates=k=>Object.keys(S.w).some(w=>W[w].pair===k);
function pool(){
 const o=[],nw=Object.keys(S.w).length,ng=Object.keys(S.g).length;
 for(const k in W){const l=S.w[k]?.lv||0;if(l?l<5:nw<room4()&&!W[k].main)o.push([k,l?1.5:1])}
 for(const k in P){const l=S.g[k]||0;if(l?l<P[k].max:ng<roomG())o.push([k,l?1.1:mates(k)?1.5:.9])}
 return o.map(([k,w])=>[k,Math.random()**(1/w)]).sort((a,b)=>b[1]-a[1]).map(a=>a[0]);
}
const offer=n=>{const o=[...evos(),...pool()].slice(0,n);for(const k in EXTRA)if(o.length<n)o.push(k);return o};
function take(k){
 (S.fresh=S.fresh||{})[k]=S.t;
 if(k==='soup')feast(40);
 else if(EXTRA[k]){S.more[k]=(S.more[k]||0)+1;if(k==='warm')S.p.hp+=EXTRA.warm.by}
 else if(W[k]){S.w[k]?S.w[k].lv++:S.w[k]={lv:1,t:.2};if(S.w[k].lv===6)grew(k)}
 else{S.g[k]=(S.g[k]||0)+1;if(k==='coat')S.p.hp+=15}
 recalc();
}
/* the drawing of anything you can carry */
const look=k=>['a_','p_','x_',''].map(q=>q+k).find(m=>Models.sheet[m])||'pcbox',face=(k,x=20,y=13)=>shot(look(k),x,y);
function card(k,i,tag='button',taken=false){
 if(k==='soup')return`<${tag} class="card" data-k="soup">${face('soup')}<b>${T('Hot khuushuur')}</b><i>${tag==='button'?i+1:''}</i><span>${T('Heal 40 health. Heals and revives both friends.')}</span></${tag}>`;
 if(EXTRA[k])return`<${tag} class="card" data-k="${k}">${face(k)}<b>${T(EXTRA[k].name)}</b><i>${S.more[k]?'x'+S.more[k]:''}${tag==='button'?`<q> [${i+1}]</q>`:''}</i><span>${T(EXTRA[k].txt)}.</span></${tag}>`;
 const w=W[k],d=w||P[k],lv=(w?S.w[k]?.lv||0:S.g[k]||0)+(taken?0:1),evo=w&&lv===6;
 const mates=w?[]:Object.keys(W).filter(x=>W[x].pair===k),mate=mates.find(x=>S.w[x])||mates[0],pair=w?P[w.pair].name:W[mate].name,own=w?S.g[w.pair]:S.w[mate];
 const on=knownEvo(w?k:mate);if(evo&&!taken&&!on)return`<${tag} class="card evo" data-k="${k}">${face(k)}<b>???</b><i>${T('Evolved')}${tag==='button'?`<q> [${i+1}]</q>`:''}</i><span>${esc(T('See what your {} turns into.',T(w.name)))}</span></${tag}>`;
 return`<${tag} class="card${evo?' evo':''}" data-k="${k}">${face(k)}<b>${esc(T(evo?w.evo:d.name))}</b><i>${evo?T('Evolved'):lv===1?T('New'):T('Level {}',lv)}${tag==='button'?`<q> [${i+1}]</q>`:''}</i><span>${esc(T(w?w.txt[lv-1]:d.txt))}.${evo?` <em>${esc(sum2(k))}</em>`:hints(k,lv,own,pair,on)}</span></${tag}>`;
}
let openAt=0,opts=[];
/* a panel that is taller than the window gets smaller until it fits. On a phone only a little: there you would rather scroll than squint */
function fit(){
 const v=$('veil'),b=$('box');if(v.hidden)return;b.style.zoom='';const room=(innerHeight-tall0)/ui-parseFloat(getComputedStyle(v).paddingTop)*2,tall=b.offsetHeight,k=room/tall,small=innerWidth<760||innerHeight<480;
 if(k<1&&(!small||k>.84)){let z=Math.max(.68,Math.floor(k*200)/200);b.style.zoom=z;
  for(let i=0;i<8&&z>.68&&v.scrollHeight>v.clientHeight;i++)b.style.zoom=z=Math.max(.68,z-.005)}}   // smaller letters can wrap differently, so look again
if(window.ResizeObserver)new ResizeObserver(fit).observe($('box'));
function show(html,m){if(from!=='app')window.App?.carry(false);mode=m;lib=null;$('box').dataset.m=m;$('box').classList.remove('open','all');$('box').classList.toggle('wide',html.includes('class="twin'));$('box').innerHTML=html;$('veil').hidden=false;queueMicrotask(fit);openAt=performance.now();const b=$('box').querySelector('h2');b.id='ttl';$('box').setAttribute('aria-labelledby','ttl');for(const c of $('box').querySelectorAll('canvas[data-m]'))portrait(c);const f=$('box').querySelector('button:enabled');if(f)f.focus({preventScroll:true});$('veil').scrollTop=0}
function hide(){$('veil').hidden=true;mode='play';last=performance.now()}
const cards=()=>3+(S.rig.screen||0);              // to choose from
function openLevel(keep){
 if(!keep){play('level');opts=S.offer||offer(cards())}S.offer=opts;     // S.offer: closing the page here does not deal you new cards
 const at=S.lv-S.pend+1;show(`<div class="head up"><canvas aria-hidden="true"></canvas><div><h2>${T('Level {}',at)}</h2><p>${T('Pick one.')}</p></div></div>${at===WIDE||at===WIDER?`<p class="note wide">${T(at===WIDE?'From now on you can carry five things that fight.':'From now on you can carry six things that fight and five that help.')}</p>`:''}${opts.map((k,i)=>card(k,i)).join('')}<div class="row"><button id="reroll"${S.rr?'':' disabled hidden'}>${T(pocket?'Reroll, {} left':'Reroll [R], {} left',S.rr)}</button></div>`,'level');Ascii.rise($('box').querySelector('.head.up canvas'));keepWalk();
}
function choose(i){if(!opts[i])return;play('click');take(opts[i]);S.pend--;S.offer=null;S.pend>0?openLevel():hide()}
function reroll(){if(S.rr<1)return;play('click');S.rr--;opts=offer(cards());openLevel(true)}
function openChest(){
 play('chest');const gift=S.gift,n=Math.min(3,S.chest+(Math.random()<.25?1:0)),got=[],last=Object.keys(EXTRA).sort(()=>Math.random()-.5);S.chest=0;S.gift=null;     // last: with nothing left to raise, a box still leaves you something for the rest of the way
 for(let i=0;i<n;i++){const own=pool().filter(k=>S.w[k]||S.g[k]),k=evos()[0]||own[0]||pool()[0]||last[i%last.length];take(k);got.push(card(k,i,'div',true))}
 show(`<div class="head crate">${shot('chest',22,14)}<div><h2>${T(gift?'That was worth it':'The box was not empty')}</h2><p>${T('No picking here. All of it is yours.')}</p></div></div>${gift?`<div class="gift"><b>${esc(T(GIFTS[gift.k].name))}</b><span>${esc(T(GIFTS[gift.k].txt))}. ${T('All the way home.')}</span><em>+${tug(gift.v)}</em></div>`:''}${got.join('')}<div class="row"><button class="go" data-do="resume">${T(n>1?'Take them':'Take it')}</button></div>`,'chest');
}
/* the kiosk window: each thing once, then it closes */
let sold={};const goods=()=>SHELF.map(k=>GOODS[k]).filter(o=>S.eve?!o.plain:!o.eve);
function openShop(keep,at){
 if(!keep){sold={};play('soul')}
 show(`<div class="till">${shot('kiosk',22,14)}<div><h2>ТҮЦ</h2><p class="note">${T('Buy as many of these as you like. Then it closes.')}</p></div><b class="cash"><small>${T('In your pocket')}</small>${tug(S.cash)}</b></div><div class="goods">${goods().map((o,i)=>{const p=price(o),gone=sold[o.k];return`<button data-b="${SHOP.indexOf(o)}"${gone||p>S.cash?' disabled':''} class="${gone?'gone':p>S.cash?'dear':''}">${shot(o.m||'a_'+mainOf(),20,13)}<b>${T(o.name)}</b><i>${gone?T('Sold'):tug(p)}</i><span>${dot(T(o.txt))}</span><kbd aria-hidden="true">${i+1}</kbd></button>`}).join('')}</div><div class="row stay"><button class="go" data-do="resume">${T(keep?'Keep walking':'Keep your money')}</button></div>`,'shop');
 $('box').classList.add('wide');
 if(at!==undefined){const l=[...$('box').querySelectorAll('.goods button')],i=l.findIndex(b=>+b.dataset.b===at),b=[...l.slice(i),...l.slice(0,i).reverse()].find(b=>!b.disabled);if(b)b.focus({preventScroll:true})}
}
/* from under the counter: up to three things you carry, and you pay when you pick one */
function openMore(){
 opts=[...evos(),...pool().filter(k=>S.w[k]||S.g[k])].slice(0,3);for(const k in EXTRA)if(opts.length<3)opts.push(k);
 show(`<h2>${T('From under the counter')}</h2><p class="note">${T('Pick one. It costs {}.',tug(price(GOODS.more)))}</p>${opts.map((k,i)=>card(k,i)).join('')}<div class="row"><button data-do="shop">${T('Back')}</button></div>`,'more')}
function raise1(i){const k=opts[i],j=SHOP.indexOf(GOODS.more);if(!k||sold.more||price(GOODS.more)>S.cash)return;take(k);buy(j,1)}
function openTrade(){const k=mainOf();if(!k)return;
 show(`<h2>${T('Trade your weapon')}</h2><p class="note">${T('You are holding: {}, level {}. The new one keeps the level.',T(S.w[k].lv===6?W[k].evo:W[k].name),S.w[k].lv)}</p>${armTiles(k,0)}<div class="row"><button class="go" data-do="shop">${T('Keep this one')}</button></div>`,'swap');$('box').classList.add('wide')}
function trade(k){const old=mainOf(),i=SHOP.findIndex(o=>o.k==='swap');if(!W[k]||!W[k].main||k===old||sold.swap||price(SHOP[i])>S.cash)return;S.w=Object.fromEntries(Object.entries(S.w).map(([n,v])=>n===old?[k,{lv:v.lv,t:.3}]:[n,v]));if(S.w[k].lv===6)grew(k);S.lash=[];S.beams=[];buy(i,1);}
function buy(i,to){
 const o=SHOP[i];if(!o||(o.eve&&!S.eve)||sold[o.k]||price(o)>S.cash)return;if(o.k==='swap'&&!to){openTrade();return}if(o.k==='more'&&!to){openMore();return}const cost=price(o),p=S.p;S.cash-=cost;sold[o.k]=1;S.shut[S.at[2]]=1;stallT=0;
 if(o.k==='food'){feast(50);play('soup')}if(o.k==='tea'){S.tea=o.secs;play('soup')}
 if(o.k==='ticket'){S.rr++;play('chest');if(Math.random()<o.luck){const n=cost*o.pays;S.cash+=n;say(T('The ticket won: +{}',tug(n)),2.6);play('level');puff(p.x,p.y-20,['*','+','.'],C.gold,30,150,.9)}else say('No luck. One more reroll.',1.8)}
 if(o.k==='news'){S.news=o.n;play('page')}if(o.k==='sausage'){S.sausage=o.secs;play('soup')}if(o.k==='more')play('chest')
 if(o.k==='boom'){play('flare');strike(1);cam.sh=9;salvo(p);ignite(p.x,p.y,vw/2);for(const e of S.en)if(!e.dead&&Math.abs(e.x-p.x)<vw/2&&Math.abs(e.y-p.y)<vh/2)hurt(e,(120+age()*.4)*o.hit,'flare',160)}
 if(o.k==='units'){S.phone=100;S.dead=0;S.cut=rnd(COLD.to,COLD.from);grab(Math.random()<.5?'mum':'taxi')}
 if(o.k==='fizz'){S.fizz=o.secs;play('block');cam.sh=6;puff(S.p.x,S.p.y-20,['*','o','.','\''],C.gold,30,190,.9);near(S.p.x,S.p.y,150,e=>hurt(e,50+age()*.4,'fizz',420))}
 goods().some(o=>!sold[o.k]&&price(o)<=S.cash)?openShop(true,i):hide();
}
function pause(){if(mode==='play'&&S.phase==='play'){paused();keepWalk()}}
const mine=()=>{hud();return $('slots').innerHTML};
const paused=()=>{const many=Object.keys(S.thanks).length>2,gifts=Object.keys(S.thanks).length?`<p class="thx">${Object.keys(S.thanks).map(k=>`<span><b>${esc(T(GIFTS[k].name))}</b> ${esc(T(GIFTS[k].txt))}</span>`).join('')}</p>`:'',
  book=`<button class="shutbook" data-do="book">${shot('c_book',19,12)}<span><b>${T('Open the book')}</b>${T('What turns into what, and your computer at home')}</span></button>`;
 show(`<h2>${T('You were told not to put it down')}</h2><p class="note">${T('{} to go.',km(S.km))} ${T('Your walk is saved. You can go on with it later.')}</p>${pocket?`<div class="slotrow">${mine()}</div>${gifts}${book}`:`<div class="twin put"><div>${gifts}${book}${many?'':`<h3>${T('Music')}</h3>${tunes()}`}</div><div>${sliders(many)}</div></div>`}<div class="row"><button class="go" data-do="resume">${T('Pick it up')}</button>${pocket?`<button data-do="sets">${T('Settings')}</button>`:thumbs()?'':`<button data-do="keys">${T('Choose your keys')}</button>`}<button data-do="restart">${T('Restart')}</button><button data-do="menu">${T('Quit to title')}</button></div>`,'pause')};
const WHY={ride:'You looked left. It came from the right.',lid:'The lid was gone. You were looking at your phone.',mimic:'It was very cheap. Now you know why.',singer:'They are still waiting for the second verse.',zombie:'You told him who your father is.',skeleton:'The pavement has been cleared. You were on it.',hand:'It only wanted the cardboard.',ghost:'It was looking for you.',widow:'It was looking for you.',pumpkin:"You still don't know what time it is.",knight:'You got in.',hound:'It never did say how much.',vampire:'There are still three of you.',count:'He is carrying it very carefully.'};
const quip=won=>T(won?course().quip||'It started first time. You saved eight thousand t\u00f6gr\u00f6g.':WHY[S.by]||'Somebody else is carrying it now.');
const waiting=()=>{const d=S.pals.filter(f=>f.down);return d.length?' '+(d.length>1?T('Now go back for both of your friends.'):T('Now go back for {}.',T(d[0].name))):''};
/* Home. The three of you put it together first, then come the numbers. */
const nextYear=()=>{const d=new Date();return d.getFullYear()+(d.getMonth()||d.getDate()>15?1:0)};
const room=()=>({seats:[S.who==='hat'?'sit0':'sit1',{hood:'sit0',hat:'sit1',coat:'sit2'}[S.who]||'sit_'+S.who,S.who==='coat'?'sit0':'sit2'],out:S.pals.map(f=>f.down>0),dents:S.dents,eve:S.eve,day:S.day,year:nextYear(),kills:S.kills,four:!!S.kept.vampire,crown:crowned(),T});
function homeward(){
 if(S.stage!=='home'){finish(true);return}                     // the desk is only at home
 $('shout').textContent='';$('hud').hidden=true;keys.clear();stick=null;mode='home';
 Ending.play({...room(),play,done:()=>{$('hud').hidden=false;finish(true)}});
}
function finish(won){
 if(!me){askName(()=>finish(won));return}
 const c=course(),far=S.stage==='home',next=!S.eve&&STAGES[STAGES.indexOf(S.stage)+1];
 tally();dropWalk();if(won){const k=c.prize/POINTS.home;S.pts.home=Math.round(c.prize*(1+HEAT.pts*S.heat)/50)*50+Math.round((S.pals.filter(f=>!f.down).length*POINTS.friend+(S.dents?0:POINTS.whole))*k/50)*50;save(c.fare)}const place=enter(won);
 if(!S.eve){const a=trips(),h=a[S.stage]||{};a[S.stage]={s:Math.max(h.s||0,score()),n:(h.n||0)+(won?1:0)};store('stages',a);if(won&&next&&!a[next]?.n)store('stage',next)}
 $('shout').textContent='';
 const b=store('best')||{t:0,kills:0,wins:0},all=score(),top=all>(b.score||0),q=S.pts;
 store('best',{score:Math.max(b.score||0,all),km:Math.max(farthest(b),gone()),t:Math.max(b.t,age()),kills:Math.max(b.kills,S.kills),combo:Math.max(b.combo||0,S.comboTop),wins:b.wins+(won&&far?1:0)});
 S.over={won,score:all,top};
 const d=Object.entries(S.dealt).filter(a=>a[1]>=1).sort((a,b)=>b[1]-a[1]),m=d.length?d[0][1]:1;
 show(`<h2>${T(won?c.won:'You put the box down')}${far?'':` <small>${esc(T(c.name))}</small>`}</h2><p class="note">${won&&S.eve?T('Happy New Year!')+' ':''}${quip(won)}${!won&&farthest(b)&&gone()>farthest(b)?' '+T('Your longest walk so far.'):''}${won?waiting():''}</p>
 <div class="twin"><div><div class="total">${num(all)} <small>${T('points')}</small>${top?` <em>${T('New high score!')}</em>`:''}${Online.on?spans():''}</div>
 ${Online.on?'<div id="all"></div>':tops(board(),pocket?3:5,place-1)}
 <div class="how">${[['Distance',q.walk],['Enemies',q.foes],['Clean blocks',q.blocks],['Bosses',q.bosses],['At the stops',q.jobs],[far?'Home':'Getting there',q.home]].filter((a,i)=>i<4||a[1]).map(([k,v])=>`<span>${T(k)} <b>${num(v)}</b></span>`).join('')}${S.comboTop>=COMBO.from?`<span>${T('Best combo')} <b>x${S.comboTop}</b></span>`:''}</div></div>
 <div><div class="nums"><div><b>${km(gone())}</b>${T('walked')}</div><div><b>${S.kills}</b>${T('left behind')}</div><div><b>${S.lv}</b>${T('level')}</div><div><b>${tug(S.cash)}</b>${T('in your pocket')}</div></div><p class="note" id="purse" data-n="${S.cash+(won?c.fare:0)}"></p>
 <div class="dealt">${d.map(([k,v])=>`<span>${esc(T(W[k]?(S.w[k]?.lv===6?W[k].evo:W[k].name):k==='shove'?'The box':k==='pals'?'Your friends':k==='super'?'Super items':k==='kick'?'What you kicked':k==='bomb'?"Somebody's speaker":k==='react'?'Reactions':k==='road'?'Cars in the street':k==='fizz'?'Champagne':'Fireworks'))}</span><span>${'#'.repeat(Math.max(1,Math.round(v/m*28)))}</span><span>${Math.round(v).toLocaleString('en-US')}</span>`).join('')}</div></div></div>${fresh()}${found()}
 <div class="row">${won&&next?`<button class="go" data-do="next" data-trip="${next}">${T('Next: {}',T(STAGE[next].name))}</button><button data-do="restart">`:'<button class="go" data-do="restart">'}${T('Walk it again')}</button><button class="pic" data-do="pic">${T('Share picture')}</button><button data-do="again">${T('Change character or weapon')}</button><button data-do="rig"${canUpgrade()?' class="can"':''}>${T('Upgrades')}</button><button data-do="menu">${T('Quit to title')}</button><button data-do="review">${T('Feedback')}</button>${won&&treat()?`<button data-do="treat">${T('Buy us a khuushuur')}</button>`:''}${pocket?`<button data-do="nums" aria-expanded="false">${T('All the numbers')}</button>`:''}</div>`,'over');purse();
 if(Online.on)shared(pocket?3:5);
}
/* The share picture: js/share.js draws it from the walk that just ended. Phones hand it to another app, computers copy or save it.
   Nothing is sent anywhere unless you press a button. */
let pic=null;
const sends=()=>{try{return!!(thumbs()&&navigator.canShare&&navigator.canShare({files:[new File(['x'],'x.jpg',{type:'image/jpeg'})]}))}catch{return false}},copies=()=>!!(!thumbs()&&navigator.clipboard&&navigator.clipboard.write&&window.ClipboardItem);
async function openPic(){
 const h=$('box').innerHTML,o=S.over,run=S,arm=mainOf(),f=document.fonts;
 if(f)await Promise.race([Promise.all([f.load('600 90px Handjet','0A\u044f'),f.load(`700 30px ${Render.FONT}`,'0A\u044f'),f.load(`500 30px ${Render.FONT}`,'0A\u044f')]),new Promise(r=>setTimeout(r,1500))]).catch(()=>{});
 if(S!==run||mode!=='over')return;render(0);
 const c=Share.card({lang,T,view:cv,won:o.won,home:S.stage==='home'?room():null,title:o.won?course().won:'',place:S.stage==='home'?'':T(course().name),who:S.who,crown:crowned(),free:S.by==='thief',by:S.by,foe:KEEP[S.by]&&T(KEEP[S.by].foe),out:S.pals.map(p=>p.down>0),quip:o.won&&S.eve?T('Happy New Year!'):quip(o.won),name:me,score:o.score,num,top:o.top,km:Math.min(UB.ROUTES[S.stage].km,gone()),all:UB.ROUTES[S.stage].km,kills:S.kills,armName:T(S.w[arm].lv===6?W[arm].evo:W[arm].name),tags:[S.eve?T("New Year's Eve"):'',S.duo?T('Two players'):''].filter(Boolean)});
 const phone=thumbs(),list=[...(sends()?[['psend','Share']]:[]),...(copies()?[['pcopy','Copy picture']]:[]),['psave','Save picture'],['plink','Copy link'],['close','Close']];
 show(`<h2>${T('Share your walk')}</h2><img id="pic" width="${c.width}" height="${c.height}" alt="${esc(T(o.won?course().won:'You put the box down')+'. '+num(o.score)+' '+T('points')+'. '+km(Math.min(UB.ROUTES[S.stage].km,gone()))+'.')}"><p class="note" id="picSay" aria-live="polite">${phone?T('You can also hold your finger on the picture to save it.'):''}</p><div class="row">${list.map(([d,n],i)=>`<button${i?'':' class="go"'} data-do="${d}">${T(n)}</button>`).join('')}</div>`,'notes');
 back=()=>{pic=null;show(h,'over');$('box').querySelector('[data-do=pic]').focus({preventScroll:true})};
 const p=pic={c,name:`cheaper-to-walk-${o.score}.jpg`,file:null};$('pic').src=c.toDataURL('image/jpeg',.92);$('box').querySelector('.go').focus({preventScroll:true});
 Share.file(c,'image/jpeg',.92).then(b=>{p.file=new File([b],p.name,{type:'image/jpeg'})}).catch(()=>{});
}
async function givePic(d){
 const p=pic,tell=(s,x='')=>{const e=$('picSay');if(e)e.textContent=T(s)+x};if(!p)return;
 try{
  if(d==='psend'){if(!p.file)return;await navigator.share({files:[p.file],text:T('Can you get it home?')+' '+SITE})}
  if(d==='pcopy'){await navigator.clipboard.write([new ClipboardItem({'image/png':Share.file(p.c,'image/png')})]);tell('Copied. Paste it into a chat.')}
  if(d==='psave'){if(!p.file)return;const a=document.createElement('a'),u=URL.createObjectURL(p.file);a.href=u;a.download=p.name;a.click();setTimeout(()=>URL.revokeObjectURL(u),9999);tell('Saved with your downloads.')}
  if(d==='plink'){try{await navigator.clipboard.writeText(SITE);tell('Copied. Paste it into a chat.')}catch{tell('The address: ',SITE)}}
 }catch(e){if(e&&e.name==='AbortError')return;tell('That did not work here. Save the picture instead.')}
}
/* the sign and the list slide off while the walk is already starting */
let leaving=0;
function leave(){const m=$('menu');m.inert=true;m.classList.add('leave');clearTimeout(leaving);leaving=setTimeout(()=>{m.hidden=true},nomove?0:430)}
/* two players need two halves of a keyboard */
const thumbs=()=>matchMedia('(hover: none) and (pointer: coarse)').matches;
function begin(run,eve=0,on=0){            // on: you are going on with a walk that was kept, so everybody stays where they are
 Sound.wake();Sound.songs(false);tally();if(!on)dropWalk();keptT=0;sky.length=0;endCue();tempo=1;slowFor=paying=0;fade=1;S=run||newRun(eve?1:0,duo&&!thumbs()?1:0);recalc();fx=[];nums=[];fallen=[];chips=[];prints=[];powder=[];air=[];feet=[];cam.sh=0;acc=0;thumb=padAim=null;$('shout').textContent='';for(const k in seen)delete seen[k];
 if(!on)line(S.p.x,S.p.y);aim=null;aimT=0;glide=null;if(!$('menu').hidden){if(!on)glideOn();leave()}$('hud').hidden=false;$('hud').classList.toggle('day',!!S.day);$('wave').hidden=true;flagT=0;juice=S.dark>0?0:1;fume=0;zoomTo=ZOOM.play;hide();if(!run&&full())S.silk=1;
}
/* everything written on the title screen, in the language you picked */
function words(){
 document.documentElement.lang=lang;document.title=T('Cheaper to walk');Logo(lang);
 for(const e of document.querySelectorAll('[data-t]')){e.dataset.t=e.dataset.t||e.textContent;e.textContent=T(e.dataset.t)}
 for(const[k,s]of[['mute','Toggle sound'],['pause','Pause'],['view','A winter street in Ulaanbaatar']])$(k).setAttribute('aria-label',T(s));
 $('menu').classList.toggle('duo',duo);$('treat').hidden=!treat();if(treat())portrait($('treat').querySelector('canvas'));
 $('lang').textContent=lang==='mn'?'English':'\u041c\u043e\u043d\u0433\u043e\u043b';$('lang').lang=lang==='mn'?'en':'mn';
 const g=kept();$('goon').hidden=!g;$('menu').classList.toggle('has',!!g);mid();if(g)$('left').textContent=(g.stage&&g.stage!=='home'?T(STAGE[g.stage].name)+'. ':'')+T('Level {}, {} to go',g.lv,km(g.km));
 hint();padHint();tidings();const b=store('best');$('high').hidden=!(b&&b.score);if(b&&b.score)$('high').textContent=(me?me+'  ':'')+num(b.score);
 tale.s=$('story').textContent.split(/(?<=\.)\s+/);tale.i=0;tale.t=0;$('tale').textContent='';if(scene.at)setScene(scene.at);
 $('best').hidden=!b;if(b)$('best').textContent=(b.wins?T(b.wins===1?'Got it home once.':'Got it home {} times.',b.wins):T('Longest walk: {}.',km(farthest(b))))+' '+T('Most left behind: {}.',b.kills)+(b.combo>=COMBO.from?' '+T('Best combo: x{}.',b.combo):'');
}
/* on the night itself, that walk is the first choice */
const tonight=()=>{const d=new Date(),n=d.getMonth()*100+d.getDate();return n===1131||n===1};
function toMenu(){
 back=null;$('wave').hidden=true;tally();keepWalk();S=null;scene.at=scene.want='';zoomTo=ZOOM.menu;keys.clear();stick=null;cv.style.cursor='';mode='menu';endCue();tempo=1;slowFor=0;fade=1;$('veil').hidden=true;$('hud').hidden=true;clearTimeout(leaving);$('menu').classList.remove('leave');$('menu').inert=false;$('menu').hidden=false;
 words();dress();tuneIcon();Sound.songs(true);Logo.enter();mid();
 const b=$($('goon').hidden?tonight()?'eve':'start':'goon');for(const x of $('pick').querySelectorAll('button'))x.classList.toggle('on',x===b);b.focus({preventScroll:true});news();gifted();if(thanks)thankNow();else askPaid();
}

/* ------------------------------------------------------------------
   6. INPUT AND MAIN LOOP
   ------------------------------------------------------------------ */
const cv=$('view'),keys=new Set();let stick=null,last=0,acc=0;
/* ---- Your keys. Every action has one key, and so has everything the second player does (the names that end in 2). Give an action a key that
   something else has and the two change places, so nothing is ever left without one. SPARE: work as well, as long as nobody gave them to
   something else. In the panels the arrows, WASD, Enter, Space and Escape always work, whatever you choose. ---- */
const KEY0={up:'KeyW',left:'KeyA',down:'KeyS',right:'KeyD',block:'Space',up2:'ArrowUp',left2:'ArrowLeft',down2:'ArrowDown',right2:'ArrowRight',block2:'Enter',help:'KeyE',pause:'KeyP',mute:'KeyM'},
 SPARE={KeyF:'help',ShiftRight:'help',NumpadEnter:'block2',ArrowUp:'up2',ArrowLeft:'left2',ArrowDown:'down2',ArrowRight:'right2'},WAY={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]},
 ACTION={up:'Up',left:'Left',down:'Down',right:'Right',block:'Block',up2:'Up',left2:'Left',down2:'Down',right2:'Right',block2:'Shove',help:'Friend helps',pause:'Pause',mute:'Sound'},
 USABLE=/^(Key[A-Z]|Digit\d|Numpad\w+|Arrow\w+|Space|Enter|Shift(Left|Right)|Comma|Period|Slash|Semicolon|Quote|Bracket(Left|Right)|Backslash|Minus|Equal|Backquote|Intl\w+|Backspace|Delete|Insert|Home|End|Page(Up|Down))$/,
 CAP={ArrowUp:'\u2191',ArrowDown:'\u2193',ArrowLeft:'\u2190',ArrowRight:'\u2192',ShiftLeft:'L Shift',ShiftRight:'R Shift',NumpadAdd:'Num +',NumpadSubtract:'Num -',NumpadMultiply:'Num *',NumpadDivide:'Num /',NumpadDecimal:'Num .',Comma:',',Period:'.',Slash:'/',Semicolon:';',Quote:"'",BracketLeft:'[',BracketRight:']',Backslash:'\\',Minus:'-',Equal:'=',Backquote:'`',PageUp:'PgUp',PageDown:'PgDn',Delete:'Del',Insert:'Ins'};
/* bound: the key of every action. acts: the action of every key. caps: what is printed on a key, where that is not what we would call it */
const bound={...KEY0},acts={},caps={};let askFor=null,tookKey='';
const capOf=c=>caps[c]||CAP[c]||c.replace(/^(Key|Digit)/,'').replace(/^Numpad/,'Num ');
/* the way a key walks you, and whose it is. Alone, the arrows walk you too */
const stepOf=c=>{const a=acts[c],two=!!a&&a.endsWith('2'),w=a&&WAY[two?a.slice(0,-1):a];return w&&(!two||S&&S.duo||/^(Arrow\w+|Key[WASD])$/.test(c))?[w[0],w[1],two?2:1]:null};
function rekey(){for(const c in acts)delete acts[c];Object.assign(acts,SPARE);for(const a in bound)acts[bound[a]]=a;acts.Escape='pause';keys.clear();caption()}
/* the four that walk you, short: WASD, or the arrows */
function walkIs(who){const l=['up','left','down','right'].map(a=>bound[a+(who===2?2:'')]),n=l.map(capOf);
 return l.every((c,i)=>c==='Arrow'+['Up','Left','Down','Right'][i])?'\u2191\u2193\u2190\u2192':n.every(s=>s.length===1)?n.join(''):n.every(s=>/^Num .$/.test(s))?'Num '+n.map(s=>s[4]).join(''):n.join(' ')}
/* the keys that are named at the bottom of the menu */
function caption(){const s={walk:walkIs(1),walk2:walkIs(2),block:capOf(bound.block),block2:capOf(bound.block2),help:capOf(bound.help),pause:capOf(bound.pause),mute:capOf(bound.mute)};
 for(const e of $('how').querySelectorAll('[data-cap]')){const k=e.dataset.cap;if(k==='arrows')e.hidden=s.walk[0]==='\u2191'||!['Up','Left','Down','Right'].every(d=>acts['Arrow'+d]===d.toLowerCase()+'2');else e.textContent=s[k]}}
{const k=store('keys')||{};for(const a in KEY0)if(k.b&&typeof k.b[a]==='string'&&USABLE.test(k.b[a]))bound[a]=k.b[a];if(new Set(Object.values(bound)).size<Object.keys(KEY0).length)Object.assign(bound,KEY0);for(const c in k.n||{})if(/^[!-~]$/.test(k.n[c]))caps[c]=k.n[c]}
function saveKeys(){const b={};for(const a in KEY0)if(bound[a]!==KEY0[a])b[a]=bound[a];store('keys',{b,n:caps});rekey();dirty=true}
/* the page. It says what to do in one line, which keeps its place */
const whose=a=>(a.endsWith('2')?T('Second player')+': ':'')+T(ACTION[a]);
function openKeys(){askFor=null;const row=a=>`<button data-key="${a}"><span>${T(ACTION[a])}</span><kbd></kbd></button>`;
 show(`<h2>${T('Choose your keys')}</h2><p class="note" id="keySay" aria-live="polite"></p><div class="binds"><div><h3>${T('You')}</h3>${['up','left','down','right','block'].map(row).join('')}</div><div><h3>${T('Second player')}</h3>${['up2','left2','down2','right2','block2'].map(row).join('')}</div></div><div class="binds three">${['help','pause','mute'].map(row).join('')}</div><div class="row"><button class="go" data-do="close">${T('Close')}</button><button data-do="keys0">${T('Reset keys')}</button></div>`,'notes');keyPage()}
function keyPage(s){const e=$('keySay');if(!e)return;e.textContent=s||T(askFor?'{}: press the new key. Esc to cancel.':'Choose one, then press the key you want for it.',askFor?whose(askFor):'');
 for(const b of $('box').querySelectorAll('[data-key]')){const a=b.dataset.key,on=a===askFor;b.classList.toggle('ask',on);b.lastElementChild.textContent=on?'...':capOf(bound[a]);b.setAttribute('aria-label',whose(a)+', '+capOf(bound[a]))}}
function askKey(a){askFor=askFor===a?null:a;keyPage()}
/* the next key you press is the new one. true: it was for this page, and for nothing else */
function takeKey(e){const c=e.code,a=askFor;if(!$('keySay')||$('veil').hidden){askFor=null;return false}
 if(c==='Tab'){askFor=null;keyPage();return false}if(!e.isTrusted&&c!=='Escape')return true;      // a gamepad's cross is no key
 e.preventDefault();if(e.repeat)return true;tookKey=c;if(c==='Escape'){askFor=null;keyPage();return true}
 if(!USABLE.test(c)){play('block');keyPage(T('That key cannot be used. Press another one.'));return true}
 const old=bound[a],other=Object.keys(bound).find(k=>k!==a&&bound[k]===c),n=/^[!-~]$/.test(e.key)&&!e.shiftKey&&!/^Numpad/.test(c)?e.key.toUpperCase():'';delete caps[c];if(n&&n!==capOf(c))caps[c]=n;
 if(other)bound[other]=old;bound[a]=c;askFor=null;saveKeys();play('click');
 keyPage(other?T('{} was taken, so now {} is {}.',capOf(c),whose(other),capOf(old)):T('{} is now {}.',whose(a),capOf(c)));return true}
const DIR={KeyW:[0,-1],ArrowUp:[0,-1],KeyS:[0,1],ArrowDown:[0,1],KeyA:[-1,0],ArrowLeft:[-1,0],KeyD:[1,0],ArrowRight:[1,0]};
let bot=null,bot2=null;
/* half: 0 every key, 1 only yours, 2 only the second player's */
const held=half=>{let x=0,y=0;for(const k of keys){const w=stepOf(k);if(!w||half&&w[2]!==half)continue;x+=w[0];y+=w[1]}return[Math.sign(x),Math.sign(y)]};
/* what moves you about in the panels */
const navOf=c=>DIR[c]||(/^(Space|Enter|NumpadEnter)$/.test(c)?null:stepOf(c));
const steer=()=>bot?bot(S):stick?[stick.dx,stick.dy]:padMove(1)||held(S&&S.duo?1:0),steer2=()=>bot2?bot2(S):padMove(2)||held(2);
const ready=()=>performance.now()-openAt>300;     // ignore presses meant for the fight
const setMute=()=>{$('mute').style.textDecoration=mute?'line-through':'none';$('mute').setAttribute('aria-pressed',String(mute));const b=$('box').querySelector('[data-do=mute]');if(b)b.textContent=T(mute?'Turn the sound on':'Turn the sound off')};
const toggleMute=()=>{mute=!mute;store('mute',mute);Sound.mute(mute);setMute()};
/* Arrows and a pad's cross go where they point. Left and right stay in the row and go round in it; up and down go to the nearest row, to
   whatever is closest to the column you came from (lane). In the book you stay on your page, and left and right change pages. */
let lane={b:null,x:0};
function toward(list,at,[dx,dy],round){
 const all=list.map(b=>{const r=b.getBoundingClientRect(),low=b.closest('.stay')?1e5:0;return{b,l:r.left,r:r.right,t:r.top+low,d:r.bottom+low,x:(r.left+r.right)/2,y:(r.top+r.bottom)/2+low,pg:b.closest('.pg')}}),me=all.find(q=>q.b===at);
 if(!me)return list[dx+dy>0?0:list.length-1];
 const by=(a,f)=>a.reduce((m,q)=>m&&f(m)<=f(q)?m:q,null),level=(p,q)=>Math.min(p.d,q.d)-Math.max(p.t,q.t)>.5*Math.min(p.d-p.t,q.d-q.t);
 if(dx){
  const row=all.filter(q=>q!==me&&level(q,me)),on=row.filter(q=>(q.x-me.x)*dx>0),leaf=all.filter(q=>me.pg&&q.pg&&q.pg!==me.pg&&(q.x-me.x)*dx>0);
  return(by(on,q=>Math.abs(q.x-me.x))||by(leaf,q=>Math.abs(q.y-me.y))||by(row,q=>q.x*dx))?.b}
 const x=lane.b===at?lane.x:me.x,rest=all.filter(q=>q!==me&&!level(q,me));let a=round?rest:rest.filter(q=>(q.y-me.y)*dy>0);
 if(!round){if(me.pg){const own=a.filter(q=>q.pg===me.pg);a=own.length?own:a.filter(q=>!q.pg)}else{const near=a.filter(q=>{const r=q.pg&&q.pg.getBoundingClientRect();return!r||(x>=r.left&&x<=r.right)});if(near.length)a=near}}
 const first=by(a,q=>dy>0?q.t:-q.d),to=first&&by(a.filter(q=>q===first||level(q,first)),q=>Math.max(q.l-x,x-q.r,0)*1e3+Math.abs(q.x-x));
 if(to)lane={b:to.b,x};return to?.b}
addEventListener('keydown',e=>{
 if(askFor&&takeKey(e))return;
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 const c=e.code;if(e.isTrusted)padOn(0);
 if(e.target.id==='sum'&&!/^Arrow(Up|Down)$/.test(c)){if(c==='Escape')$('box').querySelector('[data-do=close]').click();if(c==='Enter'||c==='NumpadEnter'){e.preventDefault();payNow()}return}
 if(e.target.tagName==='TEXTAREA'){if(c==='Escape')$('box').querySelector('[data-do=close]').click();return}      // you are writing
 if(mode==='name'){spellKey(e);return}
 if(acts[c]==='mute'&&!e.repeat&&(mode==='play'||!navOf(c)&&!/^(Space|Enter|NumpadEnter|KeyR|Digit\d|Numpad\d)$/.test(c)))toggleMute();      // not where the same key does something else
 if(mode==='home'){if(['Enter','Space','Escape'].includes(c)){e.preventDefault();if(!e.repeat)Ending.skip()}return}
 if(S&&stepOf(c))keys.add(c);                        // tracked in panels too, so a held key keeps you walking
 if(mode==='menu'){                               // the list: arrows move the box, Enter opens
  const b=[...$('pick').querySelectorAll('button')].filter(x=>x.offsetParent),i=b.findIndex(x=>x.classList.contains('on')),d=navOf(c);
  if(d){e.preventDefault();const to=toward(b,b[i],d)||toward(b,b[i],d,1);if(to){to.focus({preventScroll:true});play('click')}}
  else if((c==='Enter'||c==='Space')&&!e.repeat&&!$('pick').contains(document.activeElement)){e.preventDefault();b[i].click()}
  return}
 if(mode==='play'){const a=acts[c];if(c==='Space'||stepOf(c)||a&&(S.duo||!a.endsWith('2')))e.preventDefault();if(e.repeat)return;if(a==='block')brace();if(a==='block2'&&S.duo)shove();if(a==='help')helpOut();if(a==='pause')pause();return}
 const nav=navOf(c);if(nav&&!$('veil').hidden){                   // arrows move between buttons in panels, and left and right move a slider
  const a=document.activeElement;if(a&&a.type==='range'&&nav[0]){if(!/^Arrow/.test(c)){a.value=+a.value+nav[0]*5;a.dispatchEvent(new Event('input',{bubbles:true}))}return}
  e.preventDefault();if(e.repeat)return;const b=[...$('box').querySelectorAll('button:enabled:not([hidden]),input')].filter(x=>x.offsetParent),d=nav,v=$('veil'),left=d[1]>0?v.scrollHeight-v.clientHeight-v.scrollTop:v.scrollTop;if(!b.length)return;
  let to=toward(b,a,d);if(!to&&d[1]&&left>1){v.scrollBy({top:d[1]*v.clientHeight*.4,behavior:nomove?'auto':'smooth'});return}      // nothing more that way, but the page goes on
  to=to||toward(b,a,d,1);if(to)to.focus();return}
 if(e.repeat){if(c==='Enter'||c==='Space')e.preventDefault();return}
 if(mode==='level'&&ready()){const n=/^(?:Digit|Numpad)([1-4])$/.exec(c);if(n)choose(n[1]-1);if(c==='KeyR')reroll()}
 if(mode==='shop'&&ready()){const n=/^(?:Digit|Numpad)([1-9])$/.exec(c),o=n&&goods()[n[1]-1];if(o)buy(SHOP.indexOf(o));else if(c==='Escape')hide()}
 if((mode==='swap'||mode==='more')&&c==='Escape')openShop(true,SHOP.indexOf(GOODS[mode]));if(mode==='more'&&ready()){const n=/^(?:Digit|Numpad)([1-3])$/.exec(c);if(n)raise1(n[1]-1)}
 if(mode==='pause'&&acts[c]==='pause'&&!/^(Space|Enter|NumpadEnter)$/.test(c))hide();
 if(mode==='notes'&&c==='Escape')$('box').querySelector('[data-do=close]').click();
});
addEventListener('keyup',e=>{keys.delete(e.code);if(e.code===tookKey){tookKey='';e.preventDefault()}if(e.code==='Space'&&mode==='play')e.preventDefault()});
rekey();
addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){if(mouse&&mouse.x===e.clientX&&mouse.y===e.clientY)return;mouse={x:e.clientX,y:e.clientY};padAim=null;padOn(0)}});
/* the joystick on a touch screen: it comes up under your thumb, or stays in its corner if you want it to. stickHome: where that is */
let pinnedStick=store('stick')==='fixed';
const stickHome=()=>({x:Math.max(84,Math.min(120,innerWidth*.13)),y:innerHeight-(innerHeight<480?86:112)});
const tilt=e=>{let x=(e.clientX-stick.x)/46,y=(e.clientY-stick.y)/46;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}stick.dx=x;stick.dy=y};
function setStick(k){pinnedStick=k==='fixed';store('stick',pinnedStick?'fixed':'free');stick=null;dirty=true;for(const b of $('box').querySelectorAll('[data-stick]'))b.setAttribute('aria-pressed',String((b.dataset.stick==='fixed')===pinnedStick))}
/* the right button does not open the browser's menu. It still does where you need it: to paste, on a link, and to save a picture */
addEventListener('contextmenu',e=>{if(!(e.target.closest&&e.target.closest('textarea,input:not([type=range]),a,img')))e.preventDefault()});
/* aiming yourself: a mouse button blocks; on a touch screen the right half of the picture aims, and a tap there blocks */
cv.addEventListener('pointerdown',e=>{if(mode!=='play'||e.pointerType==='mouse'&&e.button&&!hand())return;
 if(hand()){if(e.pointerType==='mouse'){mouse={x:e.clientX,y:e.clientY};brace();return}
  mouse=null;if(e.clientX>innerWidth/2){if(thumb&&thumb.id!==null){brace();return}thumb={a:0,d:0,...thumb,id:e.pointerId,x:e.clientX,y:e.clientY,at:performance.now(),moved:0};try{cv.setPointerCapture(e.pointerId)}catch{}return}}
 const still=pinnedStick&&e.pointerType!=='mouse';if(stick||still&&e.clientX>innerWidth/2){brace();return}stick={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0};if(still){Object.assign(stick,stickHome());tilt(e)}try{cv.setPointerCapture(e.pointerId)}catch{}});
cv.addEventListener('pointermove',e=>{if(thumb&&e.pointerId===thumb.id){const x=e.clientX-thumb.x,y=e.clientY-thumb.y,d=Math.min(1,Math.hypot(x,y)/46);if(d>.25){thumb.a=Math.atan2(y,x);thumb.d=d;thumb.moved=1}return}if(stick&&e.pointerId===stick.id)tilt(e)});
for(const n of['pointerup','pointercancel'])cv.addEventListener(n,e=>{if(thumb&&e.pointerId===thumb.id){thumb.id=null;if(n==='pointerup'&&!thumb.moved&&performance.now()-thumb.at<300&&mode==='play')brace();return}if(stick&&e.pointerId===stick.id)stick=null});
$('start').onclick=()=>openWhere();$('hoard').onclick=()=>openHoard();$('goon').onclick=()=>goOn();
$('pick').addEventListener('focusin',e=>{for(const b of $('pick').querySelectorAll('button'))b.classList.toggle('on',b===e.target)});
$('pick').addEventListener('pointerover',e=>{const b=e.target.closest('button');if(b&&e.pointerType==='mouse')b.focus({preventScroll:true})});
/* a button under the mouse. A panel that opens under a mouse at rest stays quiet. */
let lastOver=null;
addEventListener('pointerover',e=>{if(e.pointerType!=='mouse')return;const x=e.clientX,y=e.clientY,still=[mouse,lastOver].some(m=>m&&m.x===x&&m.y===y);lastOver={x,y};if(still)return;
 const at=x=>x&&x.closest?x.closest('#pick button,#box button'):null,b=at(e.target);if(b&&!b.disabled&&b!==at(e.relatedTarget))play('hover')});
$('eve').onclick=()=>openPick(1);$('settings').onclick=()=>openSettings();$('treat').onclick=()=>openTreat();$('tunes').onclick=()=>openTunes();$('tops').onclick=()=>openBoard();$('rig').onclick=()=>{from='rig';openBook('rig')};
$('skip').onclick=()=>Ending.end();
$('box').addEventListener('input',e=>{const k=e.target.dataset.v,v=+e.target.value;if(!k)return;vol[k]=v/100;store('vol',vol);e.target.nextElementSibling.textContent=v+'%';if(mute)toggleMute();Sound.level(k,vol[k]);if(k==='fx')play('block')});
$('news').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.n==='beat'){span='all';openBoard()}else if(b.dataset.n==='app')openApp();else{b.disabled=true;b.textContent=T('Loading')+'...';Fresh.get()}};
$('lang').onclick=()=>{lang=lang==='mn'?'en':'mn';store('lang',lang);words()};
$('push').addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&!pocket)return;e.preventDefault();e.stopPropagation();brace()});
$('help').addEventListener('pointerdown',e=>{e.preventDefault();helpOut()});$('help').addEventListener('click',e=>{if(!e.detail)helpOut()});
$('pause').onclick=()=>pause();$('mute').onclick=toggleMute;
/* browsers keep a page silent until you touch it, so the first click or key anywhere switches the sound on */
for(const n of['pointerup','click','keydown','touchend'])addEventListener(n,()=>Sound.wake(),{capture:true,passive:true});
/* every button clicks, except the ones with a sound of their own */
addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button');if(!b)return;
 if(b.id==='help')return;if(b.dataset.do==='close'&&$('box').classList.contains('open')&&!$('veil').hidden)play('shut');else if(!b.matches('[data-hoard=notes],#rig,[data-r],[data-ch],[data-do=book],[data-do=rig]')&&!(b.dataset.arm&&mode!=='swap'))play('click')},true);
$('box').addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;const d=b.dataset.do;
 if(mode==='level'){if(!ready())return;if(b.id==='reroll')reroll();else choose([...$('box').querySelectorAll('.card')].indexOf(b));return}
 if(mode==='more'&&b.dataset.k){if(ready())raise1([...$('box').querySelectorAll('.card')].indexOf(b));return}
 if(mode==='shop'&&!ready())return;if(b.dataset.b){buy(+b.dataset.b);return}
 if(d==='resume'){if(mode==='chest'&&!ready())return;hide()}
 if(mode==='name'){if(!ready())return;if(b.dataset.c)letter(b.dataset.c);else if(b.dataset.l){slot=+b.dataset.l;spell()}else if(d==='abc'){abc=abc==='mn'?'en':'mn';grid1()}else sign();return}
 if(b.dataset.s){rate(+b.dataset.s);return}if(d==='send'){sendReview();return}
 if(b.dataset.r){upgrade(b.dataset.r);return}
 if(b.dataset.span){spanTo(b.dataset.span);return}if(b.dataset.aim){setAim(b.dataset.aim);return}if(b.dataset.fx){setCalm(b.dataset.fx==='few');return}if(b.dataset.tune){setTune(b.dataset.tune);return}if(b.dataset.stick){setStick(b.dataset.stick);return}if(b.dataset.ch){turnTo(b.dataset.ch);return}
 if(d==='nums'){b.setAttribute('aria-expanded',String($('box').classList.toggle('all')));return}
 if(d==='app'){const f=back;openApp();if(from==='app')back=()=>{App.carry(false);openSettings();back=f};return}
 if(d==='sets'){openSettings();back=paused;return}
 if(b.dataset.key){askKey(b.dataset.key);return}if(d==='keys0'){askFor=null;Object.assign(bound,KEY0);for(const c in caps)delete caps[c];saveKeys();keyPage();return}
 if(d==='keys'){const f=back,set=mode!=='pause';openKeys();back=()=>{if(set){openSettings();back=f}else paused();$('box').querySelector('[data-do=keys]').focus()};return}
 if(d==='book'){openBook();back=()=>{paused();$('box').querySelector('[data-do=book]').focus()};return}
 if(d==='rig'){const h=$('box').innerHTML;openBook('rig');back=()=>{show(h,'over');purse();const c=$('box').querySelector('[data-do=rig]');c.classList.toggle('can',canUpgrade());c.focus()};return}
 if(b.dataset.sum){$('sum').value=num(+b.dataset.sum);sumOn();$('paid').textContent='';return}
 if(d==='pay'&&offers()){payNow();return}if(d==='topay'){if(payUrl)window.open(payUrl,'_blank','noopener,noreferrer');askedAt=performance.now();return}
 if(d==='pay'||d==='plain'){if(treat())window.open(treat(),'_blank','noopener,noreferrer');return}
 if(d==='treat'){const h=$('box').innerHTML;openTreat();back=()=>{show(h,'over');purse();$('box').querySelector('[data-do=treat]').focus()};return}
 if(d==='review'){const h=$('box').innerHTML;openReview();back=S?()=>show(h,'over'):openSettings;return}
 if(b.dataset.hoard){const k=b.dataset.hoard;HOARD[k][2]();back=()=>openHoard(k);return}if(d==='crown'){wearHat(hatOff);b.innerHTML=hatOn();b.setAttribute('aria-pressed',String(!hatOff));if(lib)lib.at=0;play('click');return}if(d==='duo'){duo=!duo;store('duo',duo);b.textContent=both();b.setAttribute('aria-pressed',String(duo));$('menu').classList.toggle('duo',duo);padHint();return}
 if(d==='pic'){openPic();return}if(d&&/^p(send|copy|save|link)$/.test(d)){givePic(d);return}
 if(d==='close'&&back){const f=back;back=null;f();return}
 if(d==='rename'){askName(openBoard);return}
 if(d==='walk'){back=null;begin(0,night);return}if(d==='again'){const e=S.eve,k=S.over&&S.over.won?going():S.stage;toMenu();if(!e)store('stage',k);openPick(e);return}
 if(b.dataset.trip){if(b.getAttribute('aria-disabled')){play('block');return}store('stage',b.dataset.trip);if(d==='next')toMenu();openPick(0);return}
 if(b.dataset.arm&&mode==='swap'){if(ready())trade(b.dataset.arm);return}if(b.dataset.who||b.dataset.arm||b.dataset.when){pick1(b);return}
 if(d==='shop'){openShop(true,SHOP.indexOf(GOODS[mode]));return}if(d==='mute')toggleMute();if(d==='shake'){shaking=!shaking;store('shake',shaking);b.textContent=shakeSay();return}if(d==='buzz'){buzzing=!buzzing;store('buzz',buzzing);b.textContent=T(buzzing?'Turn the buzz off':'Turn the buzz on');buzz('shove');return}if(d==='restart'){if(!S.eve)store('stage',S.stage);begin(0,S.eve)}if(d==='menu')toMenu();if(d==='close'){$('veil').hidden=true;lib=null;mode='menu';($(from)||$('start')).focus();from='start'}
});
addEventListener('pagehide',()=>{tally();keepWalk()});addEventListener('online',()=>{post();news()});
addEventListener('blur',()=>{keys.clear();stick=null;if(thumb)thumb.id=null;pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();keepWalk()}else{news();if(mode!=='play')askPaid();if(mode==='menu')gifted()}});
let rz=0;const again=()=>{clearTimeout(rz);rz=setTimeout(()=>{resize();fit()},80)};addEventListener('resize',again);addEventListener('orientationchange',()=>{again();for(const t of[350,900])setTimeout(again,t)});      // iPhones say that they are turned before the new size is there

/* ---- Gamepads and the buzz. A pad counts once you press something on it. Alone, you may use any of them. With two players, one pad is
   Monitor's and the keyboard is yours; with two pads, whoever pressed first is player one. In the panels a pad presses the same keys
   as a keyboard would, so everything there works the same. ---- */
const pads=[],padSeen={};let padAny=0,padLast=null,padNow=false;      // pads: their numbers, in the order they joined
const PADKEY={up:['KeyW','ArrowUp'],down:['KeyS','ArrowDown'],left:['KeyA','ArrowLeft'],right:['KeyD','ArrowRight']};
const padOf=who=>S&&S.duo?pads[who===2?pads.length-1:pads.length>1?0:-1]:who===1?padLast??undefined:undefined;
const padMove=who=>{const s=padSeen[padOf(who)];return s&&s.x!==undefined&&(s.x||s.y)?[s.x,s.y]:null};
/* the button that blocks: at the bottom of the four, whatever is printed on it */
const padName=i=>{const n=padSeen[i]?.id||'';return/054c|dual ?(shock|sense)|playstation|^wireless controller/i.test(n)?'\u00d7':/057e|nintendo|switch|joy-con/i.test(n)?'B':'A'};
const padTop=i=>{const n=padName(i);return n==='A'?'Y':n==='B'?'X':'\u25b3'},helpKey=()=>{const i=padOf(1);return i!==undefined&&padNow?padTop(i):capOf(bound.help)};
const keyIs=who=>{const i=padOf(who);return i!==undefined&&(padNow||S.duo)?padName(i):capOf(who===2?bound.block2:bound.block)},keyOf=who=>esc(keyIs(who));      // keyOf: for the page
/* on: the last thing you touched was a pad */
function padOn(on){on=!!on;if(padNow===on)return;padNow=on;document.body.classList.toggle('pad',on)}
function padHint(){const e=$('pads');e.hidden=!pads.length;if(pads.length)e.innerHTML=duo&&!thumbs()?`<b>${pads.length>1?'1 + 2':'2'}</b>${T('Gamepad')}<kbd>${padName(pads[0])}</kbd>${T('Block')}`:`<b>${T('Gamepad')}</b><kbd>${padName(pads[0])}</kbd>${T('Block')}<kbd>Start</kbd>${T('Pause')}`}
function padTap(c){const el=document.activeElement||document.body;for(const t of['keydown','keyup'])el.dispatchEvent(new KeyboardEvent(t,{code:c,bubbles:true,cancelable:true}))}
function padPress(){
 const a=document.activeElement,b=$('veil').hidden?$('pick'):$('box');if(a&&a.tagName==='BUTTON'&&b.contains(a)){a.click();return}
 if(b===$('pick'))padTap('Enter');else{const g=b.querySelector('.go')||b.querySelector('button:enabled');if(g)g.focus()}}
/* Steam and DS4Windows show one controller to the browser twice. A pad that presses the same button as another at the same moment is that
   other one's echo and is left out, until it presses something on its own. */
const ECHO=140;                                   // milliseconds
function padStep(now,dt){
 for(const g of navigator.getGamepads()){
  if(!g||!g.connected)continue;const i=g.index,s=padSeen[i]||(padSeen[i]={id:g.id,was:[],dir:'',at:0}),b=g.buttons.map(q=>q.pressed||q.value>.5),hit=n=>b[n]&&!s.was[n],ax=n=>g.axes[n]||0;
  let x=(b[15]?1:0)-(b[14]?1:0),y=(b[13]?1:0)-(b[12]?1:0);if(x||y){const l=Math.hypot(x,y);x/=l;y/=l}else{const m=Math.hypot(ax(0),ax(1)),k=m<.24?0:Math.min(1,(m-.24)/.6)/m;x=ax(0)*k;y=ax(1)*k}
  const rx=ax(2),ry=ax(3),r=Math.hypot(rx,ry),any=b.some((v,n)=>v&&!s.was[n]);s.x=x;s.y=y;
  const n=any?b.findIndex((v,n)=>v&&!s.was[n]):-1,join=()=>{s.echo=null;pads.push(i);padHint()};if(any)s.hit={n,at:now};
  if(s.echo){const h=padSeen[s.echo.of]?.hit;if(any)s.echo.hit=s.hit;const e=s.echo.hit;if(e){if(h&&h.n===e.n&&Math.abs(h.at-e.at)<ECHO)s.echo.hit=null;else if(now-e.at>ECHO)join()}}
  else if(any&&!pads.includes(i)){const of=pads.find(k=>{const h=padSeen[k]?.hit;return h&&h.n===n&&now-h.at<ECHO});if(of===undefined)join();else s.echo={of,hit:null}}
  if(pads.includes(i)){
   if(any||x||y||r>.35){padLast=i;padOn(1)}
   if(mode==='play'){
    s.dir='';const who=S&&S.duo?(pads.length>1&&pads[0]===i?1:2):1;
    if(who===1){if(r>.35){padAim={a:Math.atan2(ry,rx),d:Math.min(1,r)};mouse=null}else if(x||y)mouse=null}
    if(hit(3))helpOut();if([0,1,2,4,5,6,7].some(hit))who===2?shove():brace();
    if(hit(9)||hit(8))pause();
   }else{
    const d=Math.hypot(x,y)<.5?'':Math.abs(x)>Math.abs(y)?(x>0?'right':'left'):y>0?'down':'up';
    if(d&&(d!==s.dir||now>s.at)){s.at=now+(d===s.dir?130:380);if(mode!=='home')padTap(PADKEY[d][mode==='name'?1:0])}s.dir=d;
    if(Math.abs(ry)>.35)$('veil').scrollTop+=ry*dt*900;
    if(hit(0)){if(mode==='home')padTap('Enter');else padPress()}else if(hit(1)||(hit(9)&&(mode==='pause'||mode==='home')))padTap('Escape');else if(hit(3)&&mode==='level')padTap('KeyR');
   }}
  s.was=b}
}
addEventListener('gamepadconnected',()=>{padAny++});if(navigator.getGamepads)for(const g of navigator.getGamepads())if(g&&g.connected)padAny++;      // or it was already there while the page was loading
addEventListener('gamepaddisconnected',e=>{const i=e.gamepad.index,k=pads.indexOf(i);padAny=Math.max(0,padAny-1);delete padSeen[i];if(padLast===i)padLast=null;if(k>=0){pads.splice(k,1);padHint();padAim=null;pause()}});
/* a phone shakes in your hand, a pad in yours or Monitor's. For a phone: milliseconds on and off. For a pad: how long, how hard the heavy
   and the light motor turn, and a pause before it. A shove is both motors at full; a clean block cuts it off and rings the light one once. */
const BUZZ={hit:[[60],60,.7,.4],shove:[[70],170,1,1],ding:[[0,45,40],130,.1,1,45],fall:[[110,60,240],410,1,.8]};let buzzing=store('buzz')??!still0;
const shakes=()=>thumbs()&&'vibrate'in navigator;
function buzz(k,who=1){
 if(!buzzing)return;const[ms,duration,strongMagnitude,weakMagnitude,startDelay=0]=BUZZ[k];if(shakes())navigator.vibrate(ms);
 const i=padOf(who),g=i===undefined?null:navigator.getGamepads()[i],m=g&&g.vibrationActuator;if(m&&m.playEffect)m.playEffect('dual-rumble',{duration,startDelay,strongMagnitude,weakMagnitude}).catch(()=>{});
}
const DT=1/60;
/* If a frame goes wrong, the walk goes on all the same. Whatever is in the air is let go of; if that was not it, whoever is near you and
   what lies on the ground goes too. How far you are, what you carry and your money always stay. */
let bad=0,badAt=-1e9;const oops=new Set();
function mend(e){
 const n=performance.now(),k=String(e&&e.message||e);bad=n-badAt<3000?bad+1:1;badAt=n;if(!oops.has(k)){oops.add(k);console.error(e);Crash.report(e)}if(!S)return;
 for(const q of AIR)S[q]=[];S.glare=S.burst=null;fx=[];nums=[];fallen=[];chips=[];prints=[];powder=[];air=[];feet=[];
 if(bad>2){S.gems=[];S.items=[];S.sup={};if(S.bus&&bad>40)try{alight()}catch{S.bus=null}if(!S.bus)S.en=S.en.filter(e=>E[e.k]&&E[e.k].boss&&bad<40)}
}
/* what goes along when something breaks (js/online.js): where in the walk it was and what you carried. No names */
Crash.where=()=>({stage:S?(S.stage||'home')+(S.eve?' eve':'')+(S.day?' day':'')+(S.duo?' two':'')+(S.bus?' '+(S.bus.kind||'bus'):''):mode,at:S?Math.round(S.t):0,level:S?S.lv:0,weapons:S?[Object.entries(S.w).map(([k,w])=>k+' '+w.lv).join(', '),Object.entries(S.g).map(([k,n])=>k+' '+n).join(', ')].filter(Boolean).join(' + ').slice(0,300):'',who:S?S.who:'',screen:innerWidth+'x'+innerHeight+(thumbs()?' touch':'')});
function frame(now){
 requestAnimationFrame(frame);if(window.Load&&Load.hides()){last=now;return}
 const dt=Math.max(0,Math.min(.1,(now-last)/1000));last=now;if(padAny)padStep(now,dt);
 if(mode==='play')pace1(dt);
 try{if(cue&&mode==='play')showCue(dt);else if(hold>0)hold-=dt;else if(mode==='play'){acc+=dt;let n=0;while(acc>=DT&&mode==='play'&&!cue){acc-=DT;step(DT*tempo);if(++n>5){acc=0;break}}}}catch(e){acc=0;mend(e)}
 if(mode==='play'&&(keptT+=dt)>KEPT.every)keepWalk();
 trial();Sound.fight?.(heat(),mode!=='play'||!!S?.warm,dt);
 if(mode==='home'){Ending.step(dt);return}
 if(lib)strut(now);
 const live=mode==='play'||mode==='menu'||mode==='notes'||(mode==='name'&&!S);
 if(live)weather(dt);
 if(live||dirty){dirty=false;try{if(S){render(dt);hud()}else title(dt)}catch(e){mend(e)}}
}
function start(d){
 const fit=()=>{const c=document.createElement('canvas').getContext('2d');c.font=`500 14px ${Render.FONT}`;chw=c.measureText('=').width||8.4;Render.letters();Logo.size();mid();dirty=true};
 fit();resize();Sound.mute(mute);for(const k in vol)Sound.level(k,vol[k]);setMute();toMenu();post();Crash.post();Render.zoom(zoomNow=zoomTo);
 requestAnimationFrame(frame);
 const letters=()=>Promise.all([document.fonts.load(`700 16px ${Render.FONT}`),document.fonts.load(`500 16px ${Render.FONT}`),document.fonts.load('600 30px Handjet','Aя')]).then(fit).catch(()=>{});if(document.fonts){letters();$('fonts')?.addEventListener('load',letters)}
}
/* with a loading screen (js/load.js) the game starts behind it, once every picture is drawn */
if(!Render)for(const e of $('gl').querySelectorAll('[data-t]'))e.textContent=T(e.textContent);
if(!window.Load){if(Render)start()}else if(!Render)Load.off();else{Load.entered=()=>{Logo.enter();scene.at=scene.want='';$('pick').querySelector('button.on')?.focus({preventScroll:true});loading=false;thankNow()};Load.then(()=>{Render.repaint([[0,0,Models.SIZE,Models.TALL]]);start()})}

/* For tinkering from the browser console. */
window.walk={PILE,lure,stats,wound,get B(){return B},get S(){return S},SUPER,SHINE,KEEP,KNOWN,shelf,RIG,rig,setAim,bearing,hand,get aiming(){return aiming},set mouse(v){mouse=v},get thumb(){return thumb},openBook,turnTo,upgrade,get money(){return money},shine,grab,keepIt,openShelf,finish,PAL,knock,buy,SHOP,price,DROP,lost,T,get stall(){return stall},get mode(){return mode},get opts(){return opts},step,render,hud,brace,PARRY,choose,hide,begin,take,evos,strike,W,P,E,WHO,pool,picked,suit,openPick,openShop,openTrade,trade,mainOf,get B(){return B},set bot(f){bot=f},set bot2(f){bot2=f},shove,newRun,homeward,openFoes,tally,met,vol,POINTS,score,askName,sign,openBoard,openReview,board,enter,post,get me(){return me},set me(v){me=v},phone,rocket,sky,COLD,DOOR,EVE,TWO,ABOUT,get reach(){return UB.reach}};
}
