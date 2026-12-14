
'use strict';
const $=s=>document.querySelector(s),E=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
const rng=s=>()=>(s=(s*1664525+1013904223)>>>0)/4294967296,shuf=(a,r)=>{for(let i=a.length-1;i>0;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const GAMES=[
{id:'fg',n:'Forest Guardian',cat:'Platform adventure',dif:'Easy to expert',ico:'🌲',bg:'#2fae6e,#0b3a3f',d:'Run, jump and gather magic crystals across four worlds.',W:['Enchanted Forest','Ancient Ruins','Crystal Caverns','Guardian’s Realm'],T:['Move with A/D or arrows and jump with Space. Gather every crystal, then step through the door.','Moving platforms and keys appear. Grab the key 🗝️ before the door will open.','Spikes send you back to your last checkpoint 🚩. Time your jumps over them.','Every mechanic together. Collect all crystals and the key, then reach the door.']},
{id:'mm',n:'Magic Memory',cat:'Memory puzzle',dif:'Easy to expert',ico:'🔮',bg:'#6b46d8,#0b2a4a',d:'Match enchanted pairs with fewer moves and less time.',W:['Whispering Glade','Moon Pond','Starlit Grove','Archmage Vault'],T:['Flip two cards at a time and match every pair. Fewer moves earn more stars.','Longer boards and new symbols. Some levels have a move limit.','Time limits appear. On pattern levels every card is shown briefly at the start.','Unmatched cards reshuffle every 6 moves. Keep track of where things move.']},
{id:'cm',n:'Crystal Maze',cat:'Maze puzzle',dif:'Easy to expert',ico:'💎',bg:'#2aa7d8,#1b1450',d:'Collect every crystal, then escape through the glowing exit.',W:['Mossy Halls','Violet Depths','Frozen Vaults','Ember Labyrinth'],T:['Move with arrows or WASD, or the on-screen pad. Collect all crystals to unlock the exit.','Locked doors block the way. Find the matching key first.','Shadow wisps patrol the corridors. Touching one sends you back to the start.','More doors, more keys, more wisps. Plan your route.']},
{id:'sh',n:'Sky Hopper',cat:'Endless jumper',dif:'Easy to expert',ico:'☁️',bg:'#5cc8ff,#3b2fa0',d:'Bounce from cloud to cloud and climb to each summit.',W:['Morning Meadow','Sunset Drift','Dusk Currents','Starlit Summit'],T:['You bounce on your own. Steer with A/D or arrows and climb to the flag 🏁.','Blue platforms slide side to side.','Pale cloud platforms vanish after one bounce. Keep climbing.','Narrow platforms and every type together. Steer carefully to the final summit.']}];
/* ---------- storage ---------- */
const KEY='forestArcade.v1';let S;
const def=()=>{const g={};GAMES.forEach(x=>g[x.id]={st:Array(20).fill(0),sc:Array(20).fill(0),plays:0});return{g,coins:0,vol:.5,mute:false,gift:''}};
function load(){const d=def();try{const r=JSON.parse(localStorage.getItem(KEY));if(r&&typeof r==='object'){GAMES.forEach(x=>{const q=r.g&&r.g[x.id];if(q&&Array.isArray(q.st)){const o=d.g[x.id];for(let i=0;i<20;i++){let v=q.st[i]|0;if(v<0||v>3||(i>0&&o.st[i-1]==0))v=0;o.st[i]=v;const c=+(q.sc&&q.sc[i]);o.sc[i]=isFinite(c)&&c>=0?c:0}o.plays=Math.max(0,q.plays|0)}});d.coins=Math.max(0,r.coins|0);if(r.vol>=0&&r.vol<=1)d.vol=+r.vol;d.mute=!!r.mute;d.gift=typeof r.gift==='string'?r.gift.slice(0,10):''}}catch(e){}return d}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const unl=(g,i)=>i>=0&&i<20&&(i==0||S.g[g].st[i-1]>0);
/* ---------- audio ---------- */
let AC;function snd(f,d=.12,t='sine'){if(S.mute||S.vol<.01)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain(),n=AC.currentTime;o.type=t;o.frequency.value=f;g.gain.setValueAtTime(.2*S.vol,n);g.gain.exponentialRampToValueAtTime(.0001,n+d);o.connect(g);g.connect(AC.destination);o.start();o.stop(n+d)}catch(e){}}
const jingle=()=>[523,659,784,1047].forEach((f,k)=>setTimeout(()=>snd(f,.18),k*110));
/* ---------- input ---------- */
const K={},Pr={};let run=null;
addEventListener('keydown',e=>{if(!run)return;if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();if(e.code=='Escape'||e.code=='KeyP'){if(!e.repeat)togglePause();return}if(!e.repeat)Pr[e.code]=1;K[e.code]=1});
addEventListener('keyup',e=>{K[e.code]=0});
addEventListener('blur',()=>{for(const k in K)K[k]=0;if(run&&!run.over&&!run.ov&&!run.paused)pause(true)});
function pads(g){const t=$('#tc');t.innerHTML='';const m={fg:[['◀','ArrowLeft'],['▶','ArrowRight'],['⤒','Space']],sh:[['◀','ArrowLeft'],['▶','ArrowRight']],cm:[['◀','ArrowLeft'],['▲','ArrowUp'],['▼','ArrowDown'],['▶','ArrowRight']],mm:[]}[g];m.forEach(([l,k])=>{const b=E('button','',l);b.setAttribute('aria-label',k);b.onpointerdown=ev=>{ev.preventDefault();K[k]=1;Pr[k]=1};['pointerup','pointerleave','pointercancel'].forEach(n=>b['on'+n]=()=>{K[k]=0});t.append(b)});t.style.display=m.length?'flex':'none'}
/* ---------- engines ---------- */
const ENG={};
const LV={fg:['Mossy Trailhead|8df|efd|6b7|5c6|0|f|-','Whispering Pines|9cf|dfe|386|4a5|1|l|spring','Mushroom Hollow|c9f|fde|a7c|e7a|4|f|-','Windy Meadow|7cf|fff|7c8|6d7|0|l|wind','Elder Grove|365|9c7|243|7b5|1|f|crumble','Sunken Steps|db8|fea|b96|ca7|2|-|-','Dust Temple|ea6|fd9|a74|dc8|7|-|wind','Crumbling Bridge|a98|edc|765|bb9|2|-|crumble','Torchlit Halls|432|865|321|a86|2|e|dark','Sandstorm Run|fb7|fe9|c85|eb8|7|-|fast,wind','Glow Tunnels|214|536|325|7df|3|b|-','Frozen Veins|9bd|dff|68a|cff|3|s|ice','Echo Chamber|324|647|435|c8f|3|b|lowg','Prism Falls|136|47a|258|6fd|3|b|spring,crumble','Deep Dark|102|324|213|f8f|3|f|dark,ice','Storm Gate|345|789|234|9ab|5|r|wind','Ember Bastion|412|a52|301|f94|5|e|crumble,fast','Sky Citadel|68c|cdf|457|adf|6|l|lowg,wind','Void Stairs|102|535|201|d6f|5|e|dark,spring,crumble','Guardian’s Throne|301|a36|202|fd6|5|e|ice,wind,crumble,fast'],
mm:['Clover Patch|1a8|0a5|0d3b2e|✿|-','Bee Meadow|fb2|c80|3a3b12|✦|fade','Mushroom Ring|e6a|93c|3a1b3a|❀|wiggle','Fern Hollow|6c4|284|0e3b2a|☘|-','Heart Oak|f88|a33|3b1a1a|❦|peek','Lily Pads|4cd|27a|0b2a4a|❂|-','Frog Choir|7e9|2a6|0a3a3a|✧|swap','Moonbeam Dock|ccf|66a|1b2250|☾|fade','Koi Lantern|fa6|d43|3a1a2a|❋|wiggle','Still Mirror|9df|58b|102a50|◈|tilt,peek','Comet Trail|fd6|a5e|241048|★|tilt','Owl Roost|ca8|754|2a1e18|❖|swap,fade','Nebula Pool|c6f|63c|1a0f3a|✺|wiggle','Aurora Gate|6fc|36a|0d2a3a|❈|peek,swap','Midnight Orrery|ffd|873|18102e|⚝|tilt,swap,fade','Rune Library|fc4|a60|2e1c08|✠|fade','Alchemy Lab|7f8|283|0c2a14|⚗|swap,wiggle','Dragon Hoard|f64|a21|3a0c0c|♛|tilt,peek','Time Vault|8cf|46a|0a1e3a|⌛|swap,peek,fade','Archmage Sanctum|f8f|85f|1a0830|✹|tilt,swap,peek,fade,wiggle'],
cm:['Moss Entrance|052|175|7fc|-','Root Maze|321|542|fc8|rooms','Glow Moss|041|263|af8|portal','Spore Gallery|243|486|fda|rich','Heart of Moss|031|164|8ff|rooms,portal','Amethyst Gate|214|436|dbf|-','Mirror Vault|325|547|fbf|portal','Violet Rooms|203|425|c9f|rooms,swarm','Echo Maze|113|335|9bf|dark','Shadow Core|102|324|f8f|portal,swarm,rich','Ice Antechamber|135|379|bef|ice','Slip Hall|024|268|9df|ice,rich','Glacier Rooms|146|38a|cff|ice,rooms','Frostbite Run|037|27b|8ef|ice,swarm','Frozen Heart|025|15a|fff|ice,portal,swarm','Cinder Gate|310|621|fa6|fog','Magma Rooms|400|731|fc4|rooms,fog','Ash Portals|201|512|f84|portal,fog,swarm','Forge Dark|200|410|ff8|dark,rich,swarm','Dragon’s Maze|301|824|fe8|dark,portal,rooms,swarm'],
sh:['Cloud Steps|5cf|dff|c|-|5d7|-','Balloon Fair|8df|fef|b|l|fd5|spring','Rainy Hop|89a|cde|c|r|8c9|-','Breezy Ridge|7bf|eff|c|l|7d8|wind','Songbird Run|9ef|ffe|c|-|fa6|birds','Golden Hour|f96|fe9|c|-|fc6|-','Slide Show|f87|fdb|b|-|6cf|slide','Ember Skies|e65|fb8|c|e|fb6|birds,spring','Gust Alley|d78|fca|c|l|f9c|wind,slide','Sunset Rush|f75|fd7|b|-|ff8|lowg,slide','Violet Veil|43a|b7d|c|-|c9f|cloud','Mist Storm|557|aac|c|r|9ce|cloud,wind','Heavy Mist|33a|88c|c|s|bcd|heavy','Lightfall|52b|d9e|c|b|fbd|magnet,cloud','Dusk Gauntlet|42a|c7d|c|-|cf9|birds,cloud,wind,narrow','First Stars|015|33a|s|-|9bf|narrow','Planet Hop|102|53a|p|-|fcf|lowg,magnet','Meteor Rain|001|225|s|e|fb7|heavy,birds','Aurora Way|021|2a6|s|b|7fc|slide,cloud,wind','Summit of Stars|003|63b|p|s|ffd|narrow,heavy,slide,cloud,wind,birds']};
const HINT={ice:'Ice: you slide.',lowg:'Low gravity: you float.',heavy:'Heavy gravity: shorter, faster hops.',wind:'Wind pushes you sideways.',crumble:'Some platforms crumble when you stand on them.',dark:'Darkness: you only see a small area around you.',fast:'You run faster.',spring:'Orange springs launch you high.',slide:'Many platforms slide side to side.',cloud:'Cloud platforms vanish after one bounce.',narrow:'Platforms are narrow.',birds:'Birds knock you down if you touch them.',magnet:'Stars drift toward you.',fade:'Matched cards fade away.',swap:'Two hidden cards swap places every 5 moves.',peek:'Every 8 moves all cards flash briefly.',wiggle:'The cards wobble.',tilt:'The board is tilted.',rooms:'Open rooms break up the corridors.',portal:'Portals teleport you between two spots.',fog:'Fog hides far corridors.',swarm:'Extra wisps patrol here.',rich:'Extra crystals to collect.'};
const HT=s=>s.split('|').pop().split(',').map(f=>HINT[f]).filter(Boolean).join(' ');
function wx(c,k,T,W,H){if(!k||k=='-')return;for(let j=0;j<40;j++){const u=(j*97.3)%W,v=(j*53.7)%H;let x,y,s=3;if(k=='r'){x=(u+T*60)%W;y=(v+T*520)%H;c.strokeStyle='#cfe8ffaa';c.beginPath();c.moveTo(x,y);c.lineTo(x-4,y+12);c.stroke();continue}if(k=='s'){x=(u+Math.sin(T+j)*20+W)%W;y=(v+T*50)%H;c.fillStyle='#fff'}else if(k=='e'){x=(u+Math.sin(T*2+j)*15+W)%W;y=H-(v+T*60)%H;c.fillStyle='#ff9a3c'}else if(k=='l'){x=(u+T*40+Math.sin(T+j)*20)%W;y=(v+T*35)%H;c.fillStyle='#7bd36a';s=5}else if(k=='b'){x=(u+Math.sin(T+j)*10+W)%W;y=H-(v+T*30)%H;c.fillStyle='#aef4ffaa';s=5}else{x=(u+Math.sin(T*.7+j)*30+W)%W;y=(v+Math.sin(T+j)*12+H)%H;c.globalAlpha=.4+.4*Math.sin(T*2+j);c.fillStyle='#fff7a8'}c.fillRect(x,y,s,s);c.globalAlpha=1}}
function sc(c,k,cam,col,H){c.fillStyle=col;const o=-cam*.4;for(let j=0;j<8;j++){const x=((j*240+o)%1920+1920)%1920-200,h=70+(j*37%60);if(k==0){c.beginPath();c.arc(x,H+30,130+(j%3)*30,0,7);c.fill()}else if(k==1){c.beginPath();c.moveTo(x-40,H);c.lineTo(x,H-120-h);c.lineTo(x+40,H);c.fill()}else if(k==2){c.fillRect(x,H-100-h,36,200)}else if(k==3){c.beginPath();c.moveTo(x-30,0);c.lineTo(x,50+h);c.lineTo(x+30,0);c.fill();c.beginPath();c.moveTo(x+60,H);c.lineTo(x+90,H-60-h/2);c.lineTo(x+120,H);c.fill()}else if(k==4){c.fillRect(x+16,H-80,8,80);c.beginPath();c.arc(x+20,H-80,34,Math.PI,0);c.fill()}else if(k==5){c.fillRect(x,H-140-h,50,200);c.fillRect(x-6,H-150-h,12,14);c.fillRect(x+22,H-150-h,12,14);c.fillRect(x+44,H-150-h,12,14)}else if(k==6){c.beginPath();c.ellipse(x,H-170-h,60,18,0,0,7);c.fill();c.fillRect(x-4,H-160-h,8,60)}else{c.beginPath();c.moveTo(x-110,H);c.lineTo(x,H-80-h);c.lineTo(x+110,H);c.fill()}}}
const FX=[];function burst(x,y,col,n=10,sp=120){for(let k=0;k<n;k++){const a=Math.random()*6.28,v=sp*(.4+Math.random());FX.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-40,l:.7,m:.7,c:col})}}
function fxUpd(dt){for(let k=FX.length-1;k>=0;k--){const f=FX[k];f.l-=dt;if(f.l<=0){FX.splice(k,1);continue}f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=200*dt}}
function fxDraw(c){FX.forEach(f=>{c.globalAlpha=Math.max(0,f.l/f.m);c.fillStyle=f.c;c.fillRect(f.x-2,f.y-2,4,4)});c.globalAlpha=1}
const shake=()=>{const s=$('#stage');s.classList.remove('shake');void s.offsetWidth;s.classList.add('shake')};
ENG.fg=(i,X)=>{const L=LV.fg[i].split('|'),F=L[7],w=i/5|0,r=rng(1000+i*77),cv=X.cv,c=X.c;cv.width=640;cv.height=400;
 const Ps=[{x:-60,y:340,by:340,w:320,t:0,ph:0,py:340}];let x=260,y=340;
 while(x<1800+i*140){const pm=Ps[Ps.length-1].t==1,mv=w>=1&&r()<.25,gap=(mv||pm)?40+r()*30:40+r()*(40+w*8+(i%5)*3);const pw=Math.max(70,90+r()*120-w*10);y=Math.max(160,Math.min(340,y+(r()-.5)*(80+w*10+(i*13%50))));x+=gap;Ps.push({x,y,by:y,w:pw,t:mv?1:0,ph:r()*6,py:y});x+=pw}
 Ps.push({x:x+60,y:340,by:340,w:300,t:0,ph:0,py:340});const W=x+360,n=Ps.length-1,goal=Ps[n];
 const cpi=n>6?[Math.round(n/3),Math.round(2*n/3)]:[Math.round(n/2)];cpi.forEach(k=>{Ps[k].t=0;Ps[k].cp=1});
 Ps.forEach((q,k)=>{if(k>1&&k<n&&!q.cp&&q.t==0){if(F.includes('crumble')&&r()<.45)q.cru=1;else if(F.includes('spring')&&r()<.3)q.sp=1}});
 const cand=[];for(let k=1;k<n;k++)cand.push(k);const N=Math.min(cand.length,3+Math.floor(i*.8));
 const CR=[];for(let k=0;k<N;k++){const p=Ps[cand[Math.floor(k*cand.length/N)]];CR.push({x:p.x+p.w/2,y:p.by-30,got:0})}
 const needKey=w>=1,mid=Math.floor(n/2)+1,kp=Ps[mid],key={x:kp.x+kp.w*.2,y:kp.by-30,got:0};
 const SP=[];if(w>=2)for(let k=2;k<n-1;k++){const p=Ps[k];if(!p.cp&&p.t==0&&p.w>=100&&r()<.45)SP.push({x:p.x+p.w*.55,y:p.by-14,w:24,h:14})}
 const SL=[];if(w>=1&&i%5>=2)for(let k=2;k<n-1;k++){const q=Ps[k];if(!q.cp&&q.t==0&&q.w>=110&&!SP.some(s=>s.x>q.x&&s.x<q.x+q.w)&&r()<.4)SL.push({p:q,x:q.x+q.w*.5,d:1,dead:0})}
 const door={x:goal.x+goal.w-70,y:340-44,w:32,h:44},par=W/200*1.7+4;
 const p={x:40,y:314,vx:0,vy:0,w:18,h:26,g:false,coy:0,f:1,ph:0,on:null};let cp={x:40,y:314},T=0,deaths=0,score=0;
 const die=()=>{deaths++;burst(p.x+9,p.y+13,'#ff6b6b',16,160);shake();p.x=cp.x;p.y=cp.y;p.vx=p.vy=0;snd(140,.25,'sawtooth')};
 const G={obj:'Collect '+N+' crystals'+(needKey?', find the key':'')+', then reach the door.'+(SL.length?' Stomp or dodge the slimes.':''),
 update(dt){T+=dt;Ps.forEach(q=>{q.py=q.y;if(q.t==1)q.y=q.by+Math.sin(T*1.5+q.ph)*30;if(q.cr>0){q.cr-=dt;if(q.cr<=0)q.fl=2.5}if(q.fl>0){q.fl-=dt;q.y+=500*dt;if(q.fl<=0){q.y=q.by;q.fl=0;q.cr=0}}});
  const a=(K.ArrowRight||K.KeyD?1:0)-(K.ArrowLeft||K.KeyA?1:0);p.vx+=(a*(F.includes('fast')?270:200)+(F.includes('wind')&&!p.g?Math.sin(T*.5+i)*55:0)-p.vx)*Math.min(1,(F.includes('ice')?2.5:12)*dt);if(a)p.f=a;p.ph+=dt*Math.abs(p.vx)*.06;
  if(p.g&&p.on&&p.on.t==1)p.y=p.on.y-p.h;
  if((Pr.Space||Pr.ArrowUp||Pr.KeyW)&&p.coy>0){p.vy=F.includes('lowg')?-450:-560;p.g=false;p.coy=0;p.on=null;burst(p.x+9,p.y+26,'#ffffff',6,60);snd(520,.1)}Pr.Space=Pr.ArrowUp=Pr.KeyW=0;
  const pb=p.y+p.h;p.vy+=(F.includes('lowg')?900:1400)*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.x<0){p.x=0;p.vx=0}if(p.x>W-p.w)p.x=W-p.w;
  p.g=false;p.coy-=dt;
  for(const q of Ps){const ov=p.x+p.w>q.x&&p.x<q.x+q.w;if(!ov||q.fl>0)continue;
   if(p.vy>=0&&pb<=q.py+4&&p.y+p.h>=q.y){p.y=q.y-p.h;p.vy=0;p.g=true;p.coy=.1;p.on=q;if(q.cru&&!q.cr&&!q.fl)q.cr=.6;if(q.sp&&p.x+9>q.x+q.w*.76){p.vy=-820;p.g=false;p.on=null;p.coy=0;burst(p.x+9,p.y+26,'#ff9f43',12,90);snd(660,.15)}}
   else if(p.vy<0&&p.y<q.y+16&&p.y>q.y-p.h&&p.y-p.vy*dt>=q.y+12){p.y=q.y+16;p.vy=0}}
  Ps.forEach(q=>{if(q.cp&&!q.hit&&p.x>q.x+q.w*.2){q.hit=1;cp={x:q.x+q.w*.2,y:q.by-28};snd(660,.15)}});
  if(p.y>520)die();
  SP.forEach(s=>{if(p.x+p.w>s.x+3&&p.x<s.x+s.w-3&&p.y+p.h>s.y+2&&p.y<s.y+s.h)die()});
  SL.forEach(s=>{if(s.dead)return;s.x+=s.d*50*dt;if(s.x<s.p.x+8||s.x>s.p.x+s.p.w-24)s.d*=-1;const sy=s.p.y-14;if(p.x+p.w>s.x&&p.x<s.x+20&&p.y+p.h>sy&&p.y<sy+14){if(p.vy>0&&p.y+p.h-sy<14){s.dead=1;p.vy=-420;score+=50;burst(s.x+10,sy+7,'#9be564',12);snd(700,.1)}else die()}});
  CR.forEach(q=>{if(!q.got&&Math.hypot(p.x+9-q.x,p.y+13-q.y)<20){q.got=1;score+=100;burst(q.x,q.y,'#5ff0ff',12);snd(880,.1)}});
  if(needKey&&!key.got&&Math.hypot(p.x+9-key.x,p.y+13-key.y)<22){key.got=1;burst(key.x,key.y,'#ffd166',14);snd(760,.2)}
  if(p.x+p.w>door.x&&p.x<door.x+door.w&&p.y+p.h>door.y&&CR.every(q=>q.got)&&(!needKey||key.got)){const st=1+(deaths==0?1:0)+(T<=par?1:0);G.res={win:true,stars:st,score:Math.max(0,1000+score-deaths*100+Math.round(Math.max(0,par*2-T)*10)),info:'Time '+T.toFixed(1)+'s, '+deaths+' falls. 3★ needs no falls and under '+par.toFixed(0)+'s.'}}},
 hud(){const n=CR.filter(q=>q.got).length;return'💎 '+n+'/'+N+(needKey?(key.got?'  🗝️ got it':'  🗝️ needed'):'')+'  ⏱ '+T.toFixed(0)+'s  Falls '+deaths},
 draw(){const SK=['#'+L[1],'#'+L[2],'#'+L[3]],PC=['#000','#'+L[4]];
  const cam=Math.max(0,Math.min(W-640,p.x-250)),g=c.createLinearGradient(0,0,0,400);g.addColorStop(0,SK[0]);g.addColorStop(1,SK[1]);c.fillStyle=g;c.fillRect(0,0,640,400);
  sc(c,+L[5],cam,SK[2],400);wx(c,L[6],T,640,400);
  
  c.save();c.translate(-cam,0);
  Ps.forEach(q=>{if(q.fl>0&&q.y>q.by+300)return;const sx=q.cr>0?Math.sin(T*60)*1.5:0;c.fillStyle=PC[1];c.fillRect(q.x+sx,q.y,q.w,q.t==1?10:16);c.fillStyle='#0007';c.fillRect(q.x+sx,q.y+5,q.w,q.t==1?5:11);c.fillStyle=q.t==1?'#ffffff':PC[1];c.fillRect(q.x+sx,q.y,q.w,5);if(q.cru){c.fillStyle='#0006';for(let k=8;k<q.w;k+=18)c.fillRect(q.x+k,q.y+2,2,12)}if(q.sp){c.fillStyle='#ff9f43';c.fillRect(q.x+q.w*.78,q.y-7,q.w*.2,7)}if(q.cp){c.font='22px sans-serif';c.fillText(q.hit?'🚩':'⚑',q.x+q.w*.2,q.y-4)}});
  c.fillStyle='#c0c8d0';SP.forEach(s=>{for(let k=0;k<3;k++){c.beginPath();c.moveTo(s.x+k*8,s.y+s.h);c.lineTo(s.x+k*8+4,s.y);c.lineTo(s.x+k*8+8,s.y+s.h);c.fill()}});
  SL.forEach(s=>{if(s.dead)return;const sy=s.p.y-14;c.fillStyle='#8be04e';c.beginPath();c.ellipse(s.x+10,sy+9,10,7+Math.sin(T*6+s.x)*1.5,0,0,7);c.fill();c.fillStyle='#111';c.fillRect(s.x+6,sy+5,2,3);c.fillRect(s.x+12,sy+5,2,3)});
  CR.forEach(q=>{if(q.got)return;const yy=q.y+Math.sin(T*3+q.x)*3;c.fillStyle=i%2?'#ff7ad9':'#5ff0ff';c.beginPath();c.moveTo(q.x,yy-10);c.lineTo(q.x+7,yy);c.lineTo(q.x,yy+10);c.lineTo(q.x-7,yy);c.fill()});
  c.font='20px sans-serif';if(needKey&&!key.got)c.fillText('🗝️',key.x-10,key.y+8);
  const open=CR.every(q=>q.got)&&(!needKey||key.got);c.globalAlpha=open?1:.5;c.fillText('🚪',door.x-2,door.y+34);c.font='34px sans-serif';c.fillText('🚪',door.x-2,door.y+40);c.globalAlpha=1;
  const bob=p.g&&Math.abs(p.vx)<5?Math.sin(T*3)*1.5:0,lg=Math.sin(p.ph)*5;c.save();c.translate(p.x+9,p.y+26);c.scale(p.f,1);
  c.fillStyle='#e0a526';c.beginPath();c.moveTo(-4,-20);c.lineTo(-14-Math.abs(p.vx)*.04,-6);c.lineTo(-4,-8);c.fill();c.fillStyle='#3b2a1a';c.fillRect(-6+lg*.5,-6,5,6);c.fillRect(2-lg*.5,-6,5,6);
  c.fillStyle='#2f9e63';c.fillRect(-8,-22+bob,16,16);c.fillStyle='#f3d9b1';c.beginPath();c.arc(0,-26+bob,8,0,7);c.fill();c.fillStyle='#1f7a4a';c.beginPath();c.moveTo(-9,-28+bob);c.lineTo(0,-40+bob);c.lineTo(9,-28+bob);c.fill();c.fillStyle='#111';c.fillRect(2,-27+bob,2,3);c.restore();fxDraw(c);if(F.includes('dark')){const gr=c.createRadialGradient(p.x+9,p.y+13,30,p.x+9,p.y+13,190);gr.addColorStop(0,'#0000');gr.addColorStop(1,'#000d');c.fillStyle=gr;c.fillRect(cam,0,640,400)}c.restore()}};return G};

ENG.mm=(i,X)=>{const L=LV.mm[i].split('|'),F=L[5],fd=F.includes('fade'),sw=F.includes('swap'),pk=F.includes('peek'),c=i/5|0,pairs=Math.min(18,4+Math.floor(i*.75)),n=pairs*2,cols=n<=16?4:n<=20?5:6,r=rng(3000+i*17+Date.now()%997),bd=X.bd;
 const SETS=['🍄 🌿 🍀 🐞 🦋 🐝 🌻 🌸 🍎 🍓 🥕 🌰 🍃 🌷 🐌 🦔 🐿 🐸','🔮 ⭐ 🌙 ☀ 💎 🪄 📜 🗝 🕯 🧪 ⚗ 🪙 🏺 🛡 ⚔ 👑 🧿 🪐','🐉 🦄 🦉 🦊 🐺 🦅 🐙 🦑 🐬 🐳 🦈 🐢 🦎 🐍 🦇 🕷 🦂 🐲','❄ 🔥 💧 ⚡ 🌪 🌊 🌋 ☄ 🌈 🌀 🍂 🌫 🪨 🌵 🍁 🌱 🪵 🧊'].join(' ').split(' ');SETS.push(...SETS.splice(0,(i*13)%72));SETS.length=18;
 const syms=shuf(SETS.slice(),r).slice(0,pairs),vals=shuf([...syms,...syms],r);
 const lim=i%5>=2?Math.ceil(pairs*2.6)-c:0,tl=i%5>=3?pairs*8+12-c*4:0,pre=i%5==4?2+pairs*.2:0,sh=c==3&&i%5>=1,f=sh?1.3:sw?1.2:1;
 let bonus=0,combo=0,best=0,sel=[],lock=false,moves=0,T=0,prev=pre,matched=0,tm=[];const el=[];
 bd.style.gridTemplateColumns='repeat('+cols+',1fr)';bd.innerHTML='';bd.style.background='#'+L[3];bd.style.setProperty('--c1','#'+L[1]);bd.style.setProperty('--c2','#'+L[2]);bd.className='board'+(F.includes('wiggle')?' wg':'')+(F.includes('tilt')?' tl':'');
 vals.forEach((v,k)=>{const b=E('button','cd','<div class="in"><div class="fa">'+L[4]+'</div><div class="fb"></div></div>');b.setAttribute('aria-label','card '+(k+1));b.querySelector('.fb').textContent=v;b.onclick=()=>click(k);bd.append(b);el.push(b)});
 if(pre)el.forEach(b=>b.classList.add('up'));
 const G={obj:pairs+' pairs.'+(lim?' Move limit '+lim+'.':'')+(tl?' Time limit '+tl+'s.':'')+(pre?' All cards are shown for '+pre.toFixed(1)+'s first.':'')+(sh?' Unmatched cards reshuffle every 6 moves.':''),
 stop(){tm.forEach(clearTimeout)},
 update(dt){if(prev>0){prev-=dt;if(prev<=0)el.forEach(b=>{if(!b.classList.contains('ok'))b.classList.remove('up')});return}T+=dt;if(tl&&T>=tl&&!G.res)G.res={win:false,msg:'Time ran out.'}},
 hud(){return'Moves '+moves+(combo>1?'  🔥x'+combo:'')+(lim?'/'+lim:'')+'  Pairs '+matched+'/'+pairs+'  Time '+(tl?Math.max(0,tl-T).toFixed(0)+'s left':T.toFixed(0)+'s')+(prev>0?'  Memorise!':'')}};
 function click(k){const R=X.run();if(!R||R.paused||R.ov||R.over||prev>0||lock||el[k].classList.contains('up')||el[k].classList.contains('ok'))return;
  el[k].classList.add('up');sel.push(k);snd(400,.06);if(sel.length<2)return;moves++;lock=true;const[a,b]=sel;if(vals[a]!=vals[b]){el[a].classList.add('bad');el[b].classList.add('bad')}
  if(vals[a]==vals[b]){el[a].classList.add('ok');el[b].classList.add('ok');if(fd)setTimeout(()=>{el[a].classList.add('gone');el[b].classList.add('gone')},700);matched++;combo++;best=Math.max(best,combo);bonus+=combo*20;sel=[];lock=false;snd(784+combo*40,.15);
   if(matched==pairs){const st=moves<=Math.ceil(pairs*1.7*f)?3:moves<=Math.ceil(pairs*2.3*f)?2:1;G.res={win:true,stars:st,score:Math.max(0,pairs*150-moves*10+Math.round(Math.max(0,(tl||90)-T))*2+bonus),info:moves+' moves, best combo x'+best+', in '+T.toFixed(0)+'s. 3★ needs '+Math.ceil(pairs*1.7*f)+' moves or fewer.'}}}
  else tm.push(setTimeout(()=>{combo=0;el[a].classList.remove('up','bad');el[b].classList.remove('up','bad');sel=[];lock=false;snd(200,.12,'square');
   if(lim&&moves>=lim&&!G.res)G.res={win:false,msg:'Out of moves.'};
   else if(sh&&moves%6==0){const u=[];vals.forEach((v,q)=>{if(!el[q].classList.contains('ok'))u.push(q)});const vs=shuf(u.map(q=>vals[q]),r);u.forEach((q,z)=>{vals[q]=vs[z];el[q].querySelector('.fb').textContent=vs[z]});snd(330,.2,'triangle')}else if(sw&&moves%5==0){const u=[];vals.forEach((v,q)=>{if(!el[q].classList.contains('ok'))u.push(q)});if(u.length>3){const z=shuf(u,r),x=z[0],y=z[1];[vals[x],vals[y]]=[vals[y],vals[x]];el[x].querySelector('.fb').textContent=vals[x];el[y].querySelector('.fb').textContent=vals[y];snd(330,.2,'triangle')}}else if(pk&&moves%8==0){el.forEach(b=>{if(!b.classList.contains('ok'))b.classList.add('up')});prev=1.2;snd(520,.2,'triangle')}},650))}
 G.draw=()=>{};return G};

ENG.cm=(i,X)=>{const L=LV.cm[i].split('|'),F=L[4],w=i/5|0,N=9+2*Math.min(8,Math.floor(i*.45)),cv=X.cv,c=X.c;cv.width=cv.height=480;const cs=Math.floor(480/N),off=(480-cs*N)/2,nb=[[1,0],[-1,0],[0,1],[0,-1]];
 let M,DR,KY,CR,EN,PT=[],sk=N+1,ek=(N-2)*N+N-2,ok=false,sd=2000+i*31,tries=0;
 const bfs=(s,bl)=>{const D=new Array(N*N).fill(-1),P=new Array(N*N).fill(-1),q=[s];D[s]=0;for(let h=0;h<q.length;h++){const u=q[h],ux=u%N,uy=u/N|0;for(const[dx,dy]of nb){const x=ux+dx,y=uy+dy,k=y*N+x;if(x<0||y<0||x>=N||y>=N||M[k]||D[k]>=0||(bl&&bl.has(k)))continue;D[k]=D[u]+1;P[k]=u;q.push(k)}}return{D,P}};
 function build(sd){const r=rng(sd);M=new Array(N*N).fill(1);M[sk]=0;const st=[[1,1]];
  while(st.length){const[x,y]=st[st.length-1],o=shuf(nb.slice(),r).filter(([dx,dy])=>{const a=x+2*dx,b=y+2*dy;return a>0&&b>0&&a<N-1&&b<N-1&&M[b*N+a]});if(!o.length){st.pop();continue}const[dx,dy]=o[0];M[(y+dy)*N+x+dx]=0;M[(y+2*dy)*N+x+2*dx]=0;st.push([x+2*dx,y+2*dy])}
  let k=Math.floor(N*(.6+w*.5));for(let t=0;t<3000&&k>0;t++){const x=1+(r()*(N-2)|0),y=1+(r()*(N-2)|0);if(M[y*N+x]&&(x%2)!=(y%2)){M[y*N+x]=0;k--}}
  if(F.includes('rooms'))for(let t=0;t<2+w;t++){const x0=1+2*Math.floor(r()*((N-3)/2)),y0=1+2*Math.floor(r()*((N-3)/2));for(let yy=y0;yy<y0+3;yy++)for(let xx=x0;xx<x0+3;xx++)M[yy*N+xx]=0}
  const{D,P}=bfs(sk),path=[];for(let u=ek;u!=-1;u=P[u])path.unshift(u);
  const nd=w==0?0:w==1?1:2,fr=[.45,.72];DR=[];for(let j=0;j<nd;j++)DR.push(path[Math.floor(path.length*fr[j])]);
  KY=DR.map((d,j)=>{const R=bfs(sk,new Set(DR.slice(j))).D,cd=[];R.forEach((v,q)=>{if(v>=3&&!DR.includes(q)&&q!=ek)cd.push(q)});return cd[r()*cd.length|0]});
  const used=new Set([sk,ek,...DR,...KY]),cd=[];D.forEach((v,q)=>{if(v>=4&&!used.has(q))cd.push(q)});shuf(cd,r);PT=F.includes('portal')?cd.splice(0,2):[];CR=cd.slice(0,3+Math.floor(i*.6)+(F.includes('rich')?3:0));
  const ne=(w>=2?w-1+(i%5>=3?1:0):0)+(F.includes('swarm')?2:0),ec=[];D.forEach((v,q)=>{if(v>=8&&!DR.includes(q))ec.push(q)});shuf(ec,r);EN=ec.slice(0,ne).map(q=>({k:q,t:0}));
  const al=bfs(sk).D;return al[ek]>=0&&CR.length>0&&CR.every(q=>al[q]>=0)&&KY.every((q,j)=>q!==undefined&&bfs(sk,new Set(DR.slice(j))).D[q]>=0)}
 while(!ok&&tries++<30)ok=build(sd+tries*101);
 let par=0;{let cur=sk;const left=[...KY,...CR];while(left.length){const d=bfs(cur).D;left.sort((a,b)=>d[a]-d[b]);const q=left.shift();par+=d[q];cur=q}par+=bfs(cur).D[ek]}
 let px=1,py=1,moves=0,T=0,hits=0,cd=0,et=0;const have=[],open=[],cg=new Set();
 const dirs={ArrowUp:[0,-1],KeyW:[0,-1],ArrowDown:[0,1],KeyS:[0,1],ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0]};
 const hit=()=>{if(EN.some(e=>e.k==py*N+px)){burst((px+.5)*cs,(py+.5)*cs,'#b05cff',14,140);shake();px=1;py=1;hits++;snd(140,.25,'sawtooth')}};
 function mv(d){const x=px+d[0],y=py+d[1],k=y*N+x;if(M[k])return 0;const di=DR.indexOf(k);if(di>=0&&!open[di]){if(have[di]){open[di]=1;snd(500,.15)}else{snd(120,.1,'square');return 0}}
  px=x;py=y;moves++;const ki=KY.indexOf(k);if(ki>=0&&!have[ki]){have[ki]=1;burst((px+.5)*cs,(py+.5)*cs,'#ffd166',14,110);snd(760,.2)}if(CR.includes(k)&&!cg.has(k)){cg.add(k);burst((px+.5)*cs,(py+.5)*cs,'#7fe0ff',12,100);snd(880,.1)}if(PT.length&&(k==PT[0]||k==PT[1])){const o=k==PT[0]?PT[1]:PT[0];px=o%N;py=o/N|0;burst((px+.5)*cs,(py+.5)*cs,'#ff7ad9',14,100);snd(980,.15)}hit();return 1}
 function step(d){const h0=hits;let ok=mv(d);while(ok&&F.includes('ice')&&hits==h0){const q=py*N+px;if(KY.includes(q)||CR.includes(q)||q==ek||PT.includes(q))break;ok=mv(d)}}
 const PAL=['#'+L[1],'#'+L[2],'#'+L[3]];
 const G={obj:'Collect all '+CR.length+' crystals'+(DR.length?', use '+KY.length+' key'+(KY.length>1?'s':''):'')+', then reach the exit.',
 update(dt){T+=dt;cd-=dt;let d=null;for(const k in dirs)if(Pr[k]){d=dirs[k];Pr[k]=0;cd=.15}
  if(!d&&cd<=0)for(const k in dirs)if(K[k]){d=dirs[k];cd=.12;break}if(d)step(d);
  et+=dt;if(et>.5){et=0;EN.forEach(e=>{const o=nb.map(([dx,dy])=>(e.k/N|0)*N+e.k%N+dy*N+dx).filter(q=>!M[q]&&!(DR.includes(q)&&!open[DR.indexOf(q)]));if(o.length)e.k=o[Math.random()*o.length|0]});hit()}
  if(px==N-2&&py==N-2&&cg.size==CR.length){const s=1+(moves<=par*2.4?1:0)+(moves<=par*1.6?1:0);G.res={win:true,stars:s,score:Math.max(0,1000+CR.length*100-moves*5-hits*100-Math.round(T)),info:moves+' moves, '+hits+' wisp hits. 3★ needs '+Math.floor(par*1.6)+' moves or fewer.'}}},
 hud(){return'💎 '+cg.size+'/'+CR.length+(KY.length?'  🗝️ '+have.filter(Boolean).length+'/'+KY.length:'')+'  Moves '+moves+'  ⏱ '+T.toFixed(0)+'s'},
 draw(){c.fillStyle=PAL[0];c.fillRect(0,0,480,480);c.save();c.translate(off,off);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const k=y*N+x;c.fillStyle=M[k]?PAL[0]:PAL[1];c.fillRect(x*cs,y*cs,cs,cs);c.globalAlpha=.22;c.strokeStyle=c.fillStyle=PAL[2];if(M[k]){const s=i%4;if(s==0)c.strokeRect(x*cs+1,y*cs+1,cs-2,cs-2);else if(s==1)c.fillRect(x*cs+cs/2-2,y*cs+cs/2-2,4,4);else if(s==2){c.beginPath();c.moveTo(x*cs,y*cs+cs);c.lineTo(x*cs+cs,y*cs);c.stroke()}else c.fillRect(x*cs+2,y*cs+2,cs-4,cs-4)}else if((x+y)%2){c.globalAlpha=.07;c.fillRect(x*cs,y*cs,cs,cs)}c.globalAlpha=1}
  const mid=q=>[(q%N+.5)*cs,((q/N|0)+.5)*cs],f=Math.max(10,cs*.6);c.font=f+'px sans-serif';c.textAlign='center';c.textBaseline='middle';
  const all=cg.size==CR.length;c.globalAlpha=all?.7+Math.sin(T*5)*.3:.45;c.fillStyle=PAL[2];c.fillRect((N-2)*cs+3,(N-2)*cs+3,cs-6,cs-6);c.globalAlpha=1;c.fillStyle='#000';c.fillText('⛩',...mid(ek));
  DR.forEach((q,j)=>{if(!open[j]){const[x,y]=mid(q);c.fillStyle=['#e0a526','#ff6b6b'][j];c.fillRect(x-cs*.4,y-cs*.4,cs*.8,cs*.8);c.fillStyle='#000';c.fillText('🔒',x,y)}});
  PT.forEach(q=>{const[x,y]=mid(q);c.strokeStyle='#ff7ad9';c.lineWidth=2;c.beginPath();c.arc(x,y,cs*.34,T*3,T*3+4.5);c.stroke();c.beginPath();c.arc(x,y,cs*.2,-T*4,-T*4+4);c.stroke();c.lineWidth=1});
  KY.forEach((q,j)=>{if(!have[j])c.fillText('🗝️',...mid(q))});
  CR.forEach(q=>{if(cg.has(q))return;const[x,y]=mid(q),s=cs*.3+Math.sin(T*4+q)*1.5;c.fillStyle=PAL[2];c.beginPath();c.moveTo(x,y-s);c.lineTo(x+s*.7,y);c.lineTo(x,y+s);c.lineTo(x-s*.7,y);c.fill()});
  EN.forEach(e=>{const[x,y]=mid(e.k);c.fillStyle='#b05cff';c.beginPath();c.arc(x,y,cs*.32,0,7);c.fill();c.fillStyle='#fff';c.fillRect(x-cs*.14,y-cs*.08,cs*.1,cs*.1);c.fillRect(x+cs*.05,y-cs*.08,cs*.1,cs*.1)});
  const[x,y]=mid(py*N+px);c.fillStyle='#f0c35a';c.beginPath();c.arc(x,y,cs*.33,0,7);c.fill();c.fillStyle='#111';c.fillRect(x-cs*.14,y-cs*.1,cs*.08,cs*.12);c.fillRect(x+cs*.06,y-cs*.1,cs*.08,cs*.12);fxDraw(c);if(F.includes('fog')||F.includes('dark')){const R=cs*(F.includes('dark')?3:5.5),gr=c.createRadialGradient(x,y,R*.4,x,y,R);gr.addColorStop(0,'#0000');gr.addColorStop(1,'#000e');c.fillStyle=gr;c.fillRect(-off,-off,480,480)}c.restore()}};
 if(!ok)G.res={win:false,msg:'Could not validate this maze. Please restart.'};return G};

ENG.sh=(i,X)=>{const L=LV.sh[i].split('|'),F=L[6],sc2=L[3],mg=F.includes('magnet'),gv=F.includes('lowg')?1100:F.includes('heavy')?1900:1500,bv=F.includes('lowg')?-540:F.includes('heavy')?-740:-640,w=i/5|0,r=rng(4000+i*53),cv=X.cv,c=X.c;cv.width=400;cv.height=560;
 const Hh=800+i*220,sp=70+i*1.5,Ps=[{cx:200,w:200,y:0,t:4,ph:0,x:100}],ST=[],nw=F.includes('narrow')?50:w==3?58:w==2?64:72;let y=0,bx=200,row=0,lm=false,nc=600;
 while(-y<Hh){y-=sp+r()*14;row++;
  if(-y>=nc){Ps.push({cx:200,w:200,y,t:4,ph:0,x:100});bx=200;nc+=600;lm=false;continue}
  const q=r(),mvp=F.includes('slide')?.6:w>=1?(w==1?.4:.3):0,t=q<mvp?1:(w>=2||F.includes('cloud'))&&q<mvp+.35?2:0,lim=(lm||t==1)?70:120;bx=Math.max(nw/2+70,Math.min(400-nw/2-70,bx+(r()*2-1)*lim));lm=t==1;
  Ps.push({cx:bx,w:nw,y,t,ph:r()*6,x:bx-nw/2});if(row%3==0)ST.push({x:bx,y:y-48,got:0});
  if(r()<.5)Ps.push({cx:30+r()*340,w:nw,y:y+(r()-.5)*30,t:r()<(F.includes('spring')?.4:.1)?3:0,ph:0,x:0})}
 const BD=[];if(F.includes('birds'))for(let k=1;k*350<Hh;k++)BD.push({x:r()*400,y:-k*350-120,d:r()<.5?1:-1,cd:0});
 const top={cx:200,w:240,y:y-sp,t:5,ph:0,x:80};Ps.push(top);const goalH=-top.y;
 const p={x:200,y:-14,vx:0,vy:bv};let cp=Ps[0],cam=-300,T=0,maxH=0,falls=0;
 const G={obj:'Climb to the summit flag at '+Math.round(goalH/10)+' m. Stars are optional but count for your rating.',
 update(dt){T+=dt;Ps.forEach(q=>{q.x=(q.t==1?q.cx+Math.sin(T*1.3+q.ph)*60:q.cx)-q.w/2;if(q.dis>0){q.dis-=dt;if(q.dis<=0)q.gone=1}});
  const a=(K.ArrowRight||K.KeyD?1:0)-(K.ArrowLeft||K.KeyA?1:0);const wd=F.includes('wind')?Math.sin(T*.7+i)*45:0;p.vx+=(a*260+wd-p.vx)*Math.min(1,10*dt);
  const pb=p.y;p.vy+=gv*dt;p.y+=p.vy*dt;p.x+=p.vx*dt;if(p.x<-10)p.x=410;if(p.x>410)p.x=-10;
  if(p.vy>0)for(const q of Ps){if(q.gone)continue;if(pb<=q.y+4&&p.y>=q.y&&p.x+10>q.x&&p.x-10<q.x+q.w){p.y=q.y;p.vy=q.t==3?bv*1.5:bv;burst(p.x,p.y,q.t==3?'#ffb347':'#ffffff',q.t==3?14:5,70);snd(q.t==3?700:q.t==2?300:440,.1);if(q.t==2)q.dis=.12;if(q.t==4)cp=q;
   if(q.t==5){G.res={win:true,stars:1+(ST.filter(s=>s.got).length>=ST.length*.5?1:0)+(falls==0&&ST.filter(s=>s.got).length>=ST.length*.7?1:0),score:Math.max(0,Math.round(goalH/10)*10+ST.filter(s=>s.got).length*50-falls*100),info:ST.filter(s=>s.got).length+'/'+ST.length+' stars, '+falls+' falls. 2★ needs half the stars; 3★ needs 70% and no falls.'}}break}}
  maxH=Math.max(maxH,-p.y);if(Math.random()<.5)burst(p.x,p.y-4,w==3?'#b0b8ff':'#ffffff88',1,20);
  BD.forEach(b=>{b.x+=b.d*90*dt;if(b.x<-30)b.x=430;if(b.x>430)b.x=-30;b.cd-=dt;if(b.cd<=0&&Math.abs(p.x-b.x)<22&&Math.abs(p.y-14-b.y)<18){b.cd=1;p.vy=Math.max(p.vy,300);burst(b.x,b.y,'#ffffff',10,100);snd(180,.15,'square')}});cam=Math.min(cam,p.y-230);
  ST.forEach(s=>{if(!s.got&&mg&&Math.hypot(p.x-s.x,p.y-14-s.y)<150){s.x+=(p.x-s.x)*dt*3;s.y+=(p.y-14-s.y)*dt*3}if(!s.got&&Math.abs(p.x-s.x)<24&&Math.abs(p.y-14-s.y)<26){s.got=1;burst(s.x,s.y,'#ffe066',12);snd(988,.1)}});
  if(p.y>cam+590){falls++;shake();Ps.forEach(q=>{q.gone=0;q.dis=0});p.x=cp.cx;p.y=cp.y;p.vy=bv;cam=cp.y-300;snd(150,.3,'sawtooth')}},
 hud(){return'Height '+Math.round(maxH/10)+'/'+Math.round(goalH/10)+' m  ⭐ '+ST.filter(s=>s.got).length+'/'+ST.length+'  Falls '+falls},
 draw(){const SK=['#'+L[1],'#'+L[2]],g=c.createLinearGradient(0,0,0,560);g.addColorStop(0,SK[0]);g.addColorStop(1,SK[1]);c.fillStyle=g;c.fillRect(0,0,400,560);
  c.fillStyle=sc2=='s'||sc2=='p'?'#ffffffaa':'#ffffffcc';for(let k=0;k<12;k++){const cy=(((k*131-cam*.25)%700)+700)%700-70,cx=(k*97)%400;if(sc2=='s'){c.fillRect(cx,cy,2,2)}else if(sc2=='p'){c.beginPath();c.arc(cx,cy,8+k%4*6,0,7);c.fill()}else if(sc2=='b'){c.fillStyle=['#ff6b6b','#ffd166','#6bcb77','#4d96ff'][k%4];c.beginPath();c.ellipse(cx,cy,12,15,0,0,7);c.fill();c.fillStyle='#fff';c.fillRect(cx-1,cy+15,2,12)}else{c.beginPath();c.arc(cx,cy,22,0,7);c.arc(cx+24,cy+6,16,0,7);c.arc(cx-22,cy+6,16,0,7);c.fill()}}
  wx(c,L[4],T,400,560);c.save();c.translate(0,-cam);
  Ps.forEach(q=>{if(q.gone||q.y<cam-20||q.y>cam+580)return;c.globalAlpha=q.dis>0?.4+Math.sin(T*60)*.3:1;c.fillStyle=['#'+L[5],'#5fb8ff','#f4f8ff','#ff9f43','#ffd166','#ffd166'][q.t];c.beginPath();c.roundRect(q.x,q.y,q.w,12,6);c.fill();if(q.t==5){c.font='30px sans-serif';c.fillText('🏁',q.cx-14,q.y-4)}c.globalAlpha=1});
  c.font='24px sans-serif';BD.forEach(b=>{c.save();c.translate(b.x,b.y);c.scale(b.d,1);c.fillText('🐦',-12,8);c.restore()});
  c.font='20px sans-serif';ST.forEach(s=>{if(!s.got&&s.y>cam-20&&s.y<cam+580)c.fillText('⭐',s.x-10,s.y+7+Math.sin(T*3+s.x)*3)});
  const sq=Math.max(-.2,Math.min(.2,p.vy/3500)),cx=p.x,cy=p.y-14;c.fillStyle='#ff8fb1';c.beginPath();c.moveTo(cx-10,cy-8);c.lineTo(cx-8,cy-24);c.lineTo(cx-2,cy-12);c.moveTo(cx+10,cy-8);c.lineTo(cx+8,cy-24);c.lineTo(cx+2,cy-12);c.fill();c.beginPath();c.ellipse(cx,cy,14*(1-sq),14*(1+sq),0,0,7);c.fill();c.fillStyle='#fff';c.fillRect(cx-7,cy-5,5,6);c.fillRect(cx+2,cy-5,5,6);c.fillStyle='#222';c.fillRect(cx-5,cy-3,3,4);c.fillRect(cx+4,cy-3,3,4);fxDraw(c);c.restore()}};return G};

/* ---------- views ---------- */
const V=['home','lv','play'];function show(v){V.forEach(x=>$('#'+x).hidden=x!=v);scrollTo(0,0)}
function ach(){const a=GAMES.map(g=>S.g[g.id].st),n=a.map(s=>s.filter(v=>v>0).length),all=a.flat();return[['First Steps','Clear any level',n.some(x=>x>=1)],['Star Collector','Earn 25 stars',all.reduce((x,y)=>x+y,0)>=25],['Perfectionist','Earn 3 stars on a level',all.includes(3)],['World Walker','Clear 5 levels in one game',n.some(x=>x>=5)],['Halfway Hero','Clear 10 levels in one game',n.some(x=>x>=10)],['Arcade Champion','Clear all 20 levels of a game',n.some(x=>x>=20)],['Coin Hoarder','Hold 200 coins',S.coins>=200]]}
function home(){const cs=$('#cards');cs.innerHTML='';let done=0,sess=0,cl=0;
 GAMES.forEach(g=>{const r=S.g[g.id],ds=r.st.filter(x=>x>0).length,stars=r.st.reduce((a,b)=>a+b,0);done+=ds==20?1:0;sess+=r.plays;cl+=ds;
  const d=E('article','card','<div class="art" style="background:linear-gradient(135deg,'+g.bg+')">'+g.ico+'</div>');const b=E('div','cb','<div><span class="tag">'+g.cat+'</span> <span class="tag">'+g.dif+'</span></div><h3>'+g.n+'</h3><p>'+g.d+'</p><p class="m">Levels '+ds+'/20 · ★ '+stars+'/60 · Best score '+Math.max(...r.sc)+'</p>');const p=E('button','btn','Play');p.onclick=()=>lvls(g.id);b.append(p);d.append(b);cs.append(d)});
 const A=ach(),na=A.filter(x=>x[2]).length;
 const ts=GAMES.reduce((a,g)=>a+S.g[g.id].st.reduce((x,y)=>x+y,0),0),RK=[[0,'Seedling'],[10,'Sprout'],[25,'Sapling'],[50,'Woodland Scout'],[80,'Grove Keeper'],[120,'Forest Warden'],[170,'Archdruid'],[220,'Guardian Legend']];let ri=0;RK.forEach((q,k)=>{if(ts>=q[0])ri=k});const nx=RK[ri+1];$('#rank').innerHTML='<b>🌳 '+RK[ri][1]+'</b> · '+ts+'/240 stars'+(nx?' · next rank: '+nx[1]+' at '+nx[0]:' · top rank!')+'<div class="rk"><i style="width:'+(nx?(ts-RK[ri][0])/(nx[0]-RK[ri][0])*100:100)+'%"></i></div>';
 const today=new Date().toISOString().slice(0,10),gb=$('#gift');gb.textContent=S.gift==today?'🎁 Daily gift claimed':'🎁 Claim daily gift (+25 coins)';gb.disabled=S.gift==today;gb.onclick=()=>{S.gift=today;S.coins+=25;save();jingle();home()};
 $('#stats').innerHTML=[['Games',4],['Levels cleared',cl+'/80'],['Games completed',done+'/4'],['Play sessions',sess],['Achievements',na+'/'+A.length],['Coins',S.coins]].map(x=>'<div class="st"><b>'+x[1]+'</b>'+x[0]+'</div>').join('');
 $('#pt').innerHTML='<tr><th>Game</th><th>Levels</th><th>Stars</th><th>Sessions</th></tr>'+GAMES.map(g=>{const r=S.g[g.id];return'<tr><td>'+g.n+'</td><td>'+r.st.filter(x=>x>0).length+'/20</td><td>'+r.st.reduce((a,b)=>a+b,0)+'/60</td><td>'+r.plays+'</td></tr>'}).join('');
 $('#ach').innerHTML=A.map(x=>'<div class="'+(x[2]?'on':'')+'"><b>'+(x[2]?'🏆 ':'🔒 ')+x[0]+'</b><br><span class="m">'+x[1]+'</span></div>').join('');
 $('#snd').textContent=S.mute?'🔇':'🔊'}
let cur=null;
function lvls(gid){stop();cur={g:gid};const g=GAMES.find(x=>x.id==gid),r=S.g[gid];show('lv');$('#lt').textContent=g.ico+' '+g.n;const m=$('#lm');m.innerHTML='';
 g.W.forEach((wn,w)=>{m.append(E('h3','wl','World '+(w+1)+': '+wn));const row=E('div','lg');for(let k=0;k<5;k++){const i=w*5+k,u=unl(gid,i),s=r.st[i],b=E('button','lb'+(s?' dn':'')+(u&&!s?' nx':''),(i+1)+'<small>'+(u?(s?'★'.repeat(s)+'☆'.repeat(3-s):'Play'):'🔒')+'</small>');b.disabled=!u;b.title=LV[gid][i].split('|')[0]+' · '+['Easy','Easy','Medium','Medium','Hard'][k];b.onclick=()=>open(gid,i);row.append(b)}m.append(row)});
 $('#lr').onclick=()=>confirmReset(gid)}
/* ---------- runner ---------- */
const X={cv:$('#cv'),c:$('#cv').getContext('2d'),bd:$('#bd'),run:()=>run};
function stop(){FX.length=0;if(run){cancelAnimationFrame(run.raf);run.G.stop&&run.G.stop();run=null}for(const k in K)K[k]=0;for(const k in Pr)Pr[k]=0;$('#ov').hidden=true}
function ov(h,btns){const o=$('#ov');o.innerHTML=h;const r=E('div','r');btns.forEach(([l,f])=>{const b=E('button','btn',l);b.onclick=f;r.append(b)});o.append(r);o.hidden=false;const f=r.firstChild;f&&f.focus&&f.focus()}
function open(g,i){if(!unl(g,i))return;stop();cur={g,i};show('play');if(document.activeElement)document.activeElement.blur();
 const gm=GAMES.find(x=>x.id==g),mm=g=='mm';$('#cv').hidden=mm;$('#bd').hidden=!mm;pads(g);
 const G=ENG[g](i,X);run={g,i,G,paused:false,over:false,ov:true,last:0,raf:0};$('#bp').textContent='Pause';
 const w=i/5|0;ov('<h2>Level '+(i+1)+': '+LV[g][i].split('|')[0]+'</h2><p class="m">'+gm.W[w]+'</p><p>'+(i%5==0?gm.T[w]:'')+'</p><p><b>Goal:</b> '+G.obj+'</p><p><b>New here:</b> '+(HT(LV[g][i])||'Classic rules.')+'</p><p class="m">Esc or P pauses.</p>',[['Start',()=>{run.ov=false;S.g[g].plays++;save();$('#ov').hidden=true;snd(600,.1)}],['Levels',()=>lvls(g)]]);
 run.raf=requestAnimationFrame(loop)}
function loop(t){if(!run)return;run.raf=requestAnimationFrame(loop);const dt=Math.min(.033,(t-run.last)/1000||0);run.last=t;const G=run.G;
 if(!run.paused&&!run.ov&&!run.over){G.update(dt);fxUpd(dt)}G.draw();$('#hud').textContent=G.hud();if(G.res&&!run.over)finish(G.res)}
function pause(on){if(!run||run.over||run.ov)return;run.paused=on;$('#bp').textContent=on?'Resume':'Pause';if(on){ov('<h2>Paused</h2>',[['Resume',()=>pause(false)],['Restart',()=>open(run.g,run.i)],['Levels',()=>lvls(run.g)]])}else $('#ov').hidden=true}
function togglePause(){if(run)pause(!run.paused)}
const starsHtml=n=>'<p class="stars">'+[0,1,2].map(k=>k<n?'<span style="animation-delay:'+k*.35+'s">★</span>':'<span class="no">☆</span>').join('')+'</p>';
function confetti(){const s=$('#stage');for(let k=0;k<36;k++){const e=E('i','cf');e.style.cssText='left:'+Math.random()*100+'%;background:'+['#f0c35a','#34d399','#ff8fb1','#7fe0ff'][k%4]+';animation-delay:'+Math.random()*.6+'s';s.append(e);setTimeout(()=>e.remove(),3300)}}
function finish(res){run.over=true;const{g,i}=run,r=S.g[g];
 if(res.win){const first=r.st[i]==0;r.st[i]=Math.max(r.st[i],res.stars);r.sc[i]=Math.max(r.sc[i],res.score);const coin=res.stars*10+(first?25:0)+(i==19?100:0);S.coins+=coin;save();jingle();confetti();
  const b=[];if(i<19)b.push(['Next level',()=>open(g,i+1)]);b.push(['Replay',()=>open(g,i)],['Levels',()=>lvls(g)]);
  if(i==19){const t=r.st.reduce((a,c)=>a+c,0);ov('<h2>🎉 All 20 levels cleared!</h2><p>You finished '+GAMES.find(x=>x.id==g).n+' with '+t+' of 60 stars. Replay any level to improve your stars.</p><p>'+'★'.repeat(res.stars)+'☆'.repeat(3-res.stars)+' · Score '+res.score+' · +'+coin+' coins</p>',[...b,['Home',()=>{stop();show('home');home()}]])}
  else ov('<h2>Level '+(i+1)+' complete!</h2>'+starsHtml(res.stars)+'<p>Score '+res.score+' (best '+r.sc[i]+') · +'+coin+' coins</p><p class="m">'+res.info+'</p>',b)}
 else{snd(150,.3,'sawtooth');ov('<h2>Not this time</h2><p>'+res.msg+'</p>',[['Retry',()=>open(g,i)],['Levels',()=>lvls(g)]])}}
/* ---------- modal & wiring ---------- */
function modal(h,btns){const b=$('#mb');b.innerHTML=h;btns.forEach(([l,f])=>{const x=E('button','btn',l);x.onclick=()=>{$('#md').hidden=true;f&&f()};b.append(x)});$('#md').hidden=false}
function confirmReset(gid){modal('<h3 style="margin:0">Reset progress?</h3><p style="margin:0">This permanently erases stars, scores and unlocks for '+(gid?GAMES.find(x=>x.id==gid).n:'all games')+'.</p>',[['Cancel',null],['Reset',()=>{if(gid)S.g[gid]=def().g[gid];else{const k=S.vol,m=S.mute;S=def();S.vol=k;S.mute=m}save();gid?lvls(gid):home()}]])}
function settings(){modal('<h3 style="margin:0">Settings</h3><label>Volume <input id="vol" type="range" min="0" max="1" step=".05" value="'+S.vol+'"></label><label><input id="mu" type="checkbox" '+(S.mute?'checked':'')+'> Mute sound</label>',[['Reset all progress',()=>confirmReset(null)],['Close',null]]);
 $('#vol').oninput=e=>{S.vol=+e.target.value;save();snd(520,.08)};$('#mu').onchange=e=>{S.mute=e.target.checked;save();home()}}
S=load();
$('#snd').onclick=$('#bs').onclick=()=>{S.mute=!S.mute;save();home();snd(500,.08)};
$('#bp').onclick=togglePause;$('#br').onclick=()=>run&&open(run.g,run.i);$('#bl').onclick=()=>run&&lvls(run.g);$('#bh').onclick=$('#lh').onclick=()=>{stop();show('home');home()};
$('#bf').onclick=()=>{try{const s=$('#stage');document.fullscreenElement?document.exitFullscreen():s.requestFullscreen()}catch(e){}};
$('#pn').onclick=()=>lvls('fg');$('#ex').onclick=()=>$('#games').scrollIntoView({behavior:'smooth'});
document.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{const n=b.dataset.n;if(n=='set')return settings();stop();show('home');home();n!='home'&&$('#'+n).scrollIntoView()});
for(let k=0;k<18;k++){const s=E('span','pt');s.style.cssText='left:'+(k*5.6+2)+'%;bottom:'+(k*7%40)+'px;animation-delay:'+(k*.7%7)+'s;animation-duration:'+(5+k%4)+'s';$('#pts').append(s)}
home();
