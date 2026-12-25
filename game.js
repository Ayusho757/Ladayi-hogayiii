import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.164.1/build/three.module.js';
import { RoomEnvironment } from 'https://cdn.jsdelivr.net/npm/three@0.164.1/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'https://cdn.jsdelivr.net/npm/three@0.164.1/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'https://cdn.jsdelivr.net/npm/three@0.164.1/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'https://cdn.jsdelivr.net/npm/three@0.164.1/examples/jsm/postprocessing/UnrealBloomPass.js';

const socket=io();
const roster=[
 {name:'No-Man',tone:0xf1c49f,outfit:'Pajamas',cloth:0x668fc4,weapon:'Tiffin box',hair:0x211b19},
 {name:'Ai-yush',tone:0xe8c09f,outfit:'Vibranium armour',cloth:0x172b49,weapon:'Spoon / Omnitrix',hair:0x211b19},
 {name:'Huh? Mad!',tone:0xf0c9aa,outfit:'Kurta',cloth:0x3c8d69,weapon:'Paratha',hair:0x30231e},
 {name:'Huss Huss Un',tone:0xb77b4e,outfit:'Football kit',cloth:0xd52d39,weapon:'Football smash',hair:0x171514},
 {name:'Ow Kick',tone:0xd6a47d,outfit:'Taekwondo uniform',cloth:0xf1eee5,weapon:'Taekwondo combo',hair:0x211a18},
 {name:'FAHH-z',tone:0x81502f,outfit:'Army outfit',cloth:0x596c3e,weapon:'Salute / hair flip',hair:0x211b19},
 {name:'Gajar Badmosh',tone:0xf5dfd0,outfit:'Bhoot costume',cloth:0xe9edf4,weapon:'Gajar throw',hair:0x17141b}
];
let selected=0,mode='cpu',scene,camera,renderer,composer,clock,players=[],remote=null,localPlayer,keys={},gameStarted=false,isHost=false,roomCode='';
const $=id=>document.getElementById(id);
const icons=['🩳','🛡️','👘','⚽','🥋','🪖','👻'];
roster.forEach((f,i)=>{const el=document.createElement('button');el.className='fighter'+(i===0?' selected':'');el.innerHTML=`<div style="font-size:26px">${icons[i]}</div><b>${f.name}</b><small>${f.outfit}</small>`;el.onclick=()=>{selected=i;document.querySelectorAll('.fighter').forEach((x,j)=>x.classList.toggle('selected',i===j));};$('fighters').appendChild(el);});
function setStatus(t){$('roomStatus').textContent=t;}
function playerInfo(){return {username:$('username').value.trim()||'Player',fighter:selected};}
$('createBtn').onclick=()=>{mode='online';isHost=true;socket.emit('createRoom',playerInfo(),r=>{if(!r.ok)return setStatus(r.error);roomCode=r.code;setStatus('ROOM CODE: '+r.code+' — share this with your friend');$('lobbyPlayers').textContent=r.players.map(p=>p.username+' • '+roster[p.fighter].name).join('  |  ');$('startBtn').classList.remove('hidden');});};
$('joinBtn').onclick=()=>{mode='online';isHost=false;socket.emit('joinRoom',{...playerInfo(),code:$('roomCode').value},r=>{if(!r.ok)return setStatus(r.error);roomCode=r.code;$('startBtn').classList.add('hidden');setStatus('JOINED ROOM '+r.code+' — waiting for host');$('lobbyPlayers').textContent=r.players.map(p=>p.username+' • '+roster[p.fighter].name).join('  |  ');});};
socket.on('roomUpdate',r=>{$('lobbyPlayers').textContent=r.players.map(p=>p.username+' • '+roster[p.fighter].name).join('  |  ');if(r.players.length===2&&isHost)setStatus('Friend joined. Host can start the match.');});
$('startBtn').onclick=()=>socket.emit('startMatch');socket.on('matchStarted',data=>startGame('online',data));
$('cpuBtn').onclick=()=>{mode='cpu';startGame('cpu');};$('localBtn').onclick=()=>{mode='local';startGame('local');};$('exitBtn').onclick=()=>location.reload();
function material(color,metal=0,rough=.48,extra={}){return new THREE.MeshStandardMaterial({color,metalness:metal,roughness:rough,...extra});}
function mesh(parent,geo,mat,pos,scale,rot){const m=new THREE.Mesh(geo,mat);m.position.set(...pos);if(scale)m.scale.set(...scale);if(rot)m.rotation.set(...rot);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
function sphere(parent,mat,pos,scale,seg=32){return mesh(parent,new THREE.SphereGeometry(1,seg,Math.max(16,Math.floor(seg*.75))),mat,pos,scale);}
function box(parent,mat,pos,scale,bevel=.06){const geo=new THREE.BoxGeometry(...scale);return mesh(parent,geo,mat,pos,null);}
function link(parent,a,b,r1,r2,mat,radial=18){const d=new THREE.Vector3().subVectors(b,a);const m=mesh(parent,new THREE.CylinderGeometry(r2,r1,d.length(),radial),mat,[0,0,0]);m.position.copy(a).add(b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return m;}
function makeFighter(index,x,yaw=0){
 const f=roster[index],g=new THREE.Group();g.position.set(x,0,0);g.rotation.y=yaw;g.userData={index,attack:'',arms:[],legs:[]};
 const skin=material(f.tone,0,.64),cloth=material(f.cloth,index===1?.72:.02,index===1?.24:.68),dark=material(0x171923,.08,.6),hair=material(f.hair,0,.82),white=material(0xf3f1e9),gold=material(0xd8b66b,.75,.28),metal=material(0x9cbad5,.92,.2),glow=material(0x3adfff,.6,.18,{emissive:0x087ba7,emissiveIntensity:1.8});
 // Proportioned body, neck and sculpted head
 sphere(g,cloth,[0,1.52,0],[.43,.58,.29],40);sphere(g,cloth,[0,1.06,0],[.34,.22,.25],32);
 sphere(g,skin,[0,2.17,0],[.145,.2,.14]);sphere(g,skin,[0,2.53,.015],[.33,.43,.29],48);
 for(const s of [-1,1]){sphere(g,skin,[s*.325,2.54,0],[.075,.12,.075]);sphere(g,white,[s*.125,2.62,.265],[.065,.046,.025]);sphere(g,dark,[s*.125,2.62,.287],[.028,.033,.012]);link(g,new THREE.Vector3(s*.07,2.715,.275),new THREE.Vector3(s*.19,2.735,.27),.025,.018,hair,12);}
 sphere(g,skin,[0,2.49,.285],[.055,.095,.065]);sphere(g,material(0x7d3e3b),[0,2.365,.27],[.085,.018,.012]);
 // Hairstyles / character silhouettes
 if(index===3){sphere(g,hair,[0,2.88,-.015],[.36,.18,.32]);for(let i=0;i<9;i++){const a=i/9*Math.PI*2;sphere(g,hair,[Math.cos(a)*.26,2.86,Math.sin(a)*.2],[.1,.2,.1],20);}}
 else if(index===6){sphere(g,hair,[0,2.73,-.11],[.4,.52,.23]);for(const s of [-1,1]){link(g,new THREE.Vector3(s*.28,2.75,-.1),new THREE.Vector3(s*.38,1.38,-.1),.12,.045,hair,14);}}
 else {sphere(g,hair,[0,2.86,-.025],[.35,.16,.31]);for(let k=0;k<7;k++)sphere(g,hair,[(k-3)*.09,2.89,.08],[.075,.14,.11],18);}
 // Outfit base, trousers and shoes
 const pants=index===0?material(0x9eb7d6):index===3?material(0x242b39):index===4?white:index===6?material(0xe8ebf1):cloth;
 const shirt=index===0?material(0x6f9ed0):index===2?material(0x3b8d68):cloth;
 // Outfit-specific torso silhouette
 if(index===1){ // segmented vibranium exosuit
  sphere(g,metal,[0,1.56,.035],[.46,.61,.31],40);sphere(g,cloth,[0,1.56,.27],[.33,.48,.055],32);
  for(let s of [-1,1]){sphere(g,metal,[s*.42,1.86,0],[.22,.24,.24]);sphere(g,glow,[s*.2,1.64,.325],[.035,.3,.018]);box(g,metal,[s*.22,1.22,.24],[.24,.12,.08]);}
  sphere(g,glow,[0,1.57,.34],[.13,.13,.035]);
  for(let j=0;j<3;j++)box(g,material(0x6c8eae,.9,.22),[0,1.93-j*.2,.285],[.28,.055,.035]);
 }else if(index===0){ // pajama top with piping and buttons
  sphere(g,shirt,[0,1.56,.02],[.45,.59,.3]);link(g,new THREE.Vector3(0,2.03,.27),new THREE.Vector3(0,1.08,.26),.018,.018,white,8);
  for(let j=0;j<4;j++)sphere(g,gold,[.035,1.88-j*.19,.285],[.022,.022,.012],12);
  for(let s of [-1,1])link(g,new THREE.Vector3(s*.22,1.95,.25),new THREE.Vector3(s*.18,1.12,.26),.018,.018,white,8);
 }else if(index===2){ // long kurta and collar
  const kurta=mesh(g,new THREE.CylinderGeometry(.34,.48,1.18,40),shirt,[0,1.48,0]);kurta.scale.z=.76;
  sphere(g,material(0xe7d8b7),[0,1.99,.23],[.12,.16,.025]);link(g,new THREE.Vector3(0,2.02,.25),new THREE.Vector3(0,1.62,.31),.018,.018,gold,8);
  for(let s of [-1,1])link(g,new THREE.Vector3(s*.36,1.9,.02),new THREE.Vector3(s*.38,1.13,.02),.02,.02,gold,8);
 }else if(index===3){ // football shirt with collar, number panel and shorts
  sphere(g,shirt,[0,1.58,0],[.45,.57,.29]);sphere(g,white,[0,1.6,.29],[.25,.08,.018]);
  box(g,white,[0,1.57,.3],[.23,.34,.025]);box(g,material(0x222632),[0,1.57,.32],[.15,.26,.018]);
  sphere(g,material(0xf6f1e9),[0,1.91,.29],[.13,.055,.018]);
 }else if(index===4){ // dobok with crossing lapels and belt
  sphere(g,white,[0,1.56,.01],[.44,.59,.29]);
  const lapel=material(0xc9c9c4);link(g,new THREE.Vector3(-.24,1.98,.24),new THREE.Vector3(.16,1.15,.27),.045,.035,lapel,12);link(g,new THREE.Vector3(.24,1.98,.24),new THREE.Vector3(-.12,1.15,.27),.045,.035,white,12);
  box(g,dark,[0,1.13,.28],[.66,.09,.1]);
 }else if(index===5){ // field jacket with webbing and pouches
  sphere(g,shirt,[0,1.56,.01],[.45,.59,.3]);
  for(let s of [-1,1]){link(g,new THREE.Vector3(s*.17,1.99,.27),new THREE.Vector3(s*.17,1.2,.3),.035,.035,material(0x34492d),10);box(g,material(0x3c4c30),[s*.25,1.48,.3],[.16,.2,.1]);}
  box(g,material(0x37472d),[0,1.96,.25],[.18,.07,.07]);
 }else { // ghost sheet, draped silhouette, dark eye holes
  const sheet=mesh(g,new THREE.CylinderGeometry(.31,.62,1.55,40,8,true),white,[0,1.35,0]);sheet.scale.z=.8;
  for(let i=0;i<5;i++){const x=-.42+i*.21;link(g,new THREE.Vector3(x,1.1,.2),new THREE.Vector3(x+(i%2?.06:-.06),.48,.2),.055,.03,white,10);}
  sphere(g,dark,[-.12,2.58,.29],[.045,.07,.02]);sphere(g,dark,[.12,2.58,.29],[.045,.07,.02]);
 }
 // Arms with articulated-looking sleeves, forearms and gloves
 const armMat=index===1?metal:(index===6?white:shirt),foreMat=index===1?metal:skin;
 for(const s of [-1,1]){const shoulder=new THREE.Vector3(s*.43,1.86,0),elbow=new THREE.Vector3(s*.62,1.43,.03),hand=new THREE.Vector3(s*.68,1.12,.12);link(g,shoulder,elbow,.145,.115,armMat);link(g,elbow,hand,.105,.075,foreMat);sphere(g,index===4?white:skin,[hand.x,hand.y,hand.z],[.105,.12,.105]);g.userData.arms.push({shoulder,elbow,hand});}
 // Legs: shorts, trousers or flowing ghost hem
 for(const s of [-1,1]){const hip=new THREE.Vector3(s*.19,.99,0),knee=new THREE.Vector3(s*.22,.55,.02),ankle=new THREE.Vector3(s*.22,.13,.02);
  if(index===3){link(g,hip,new THREE.Vector3(s*.22,.76,.02),.19,.17,material(0x242a37));}
  else if(index===6){link(g,hip,new THREE.Vector3(s*.22,.22,.02),.16,.1,white);}
  else link(g,hip,knee,index===0?.19:.18,.14,pants);
  link(g,index===3?new THREE.Vector3(s*.22,.76,.02):knee,ankle,.135,.095,index===4?white:pants);
  const boot=index===3?material(0x151923,.2,.3):index===4?white:material(0x202631,.18,.42);
  sphere(g,boot,[s*.22,.09,.17],[.16,.1,.29]);g.userData.legs.push({hip,knee,ankle});
 }
 // Distinct footwear, accessories and weapons
 if(index===3){for(const s of [-1,1]){sphere(g,material(0x151a22,.25,.25),[s*.22,.1,.18],[.17,.11,.31]);sphere(g,white,[s*.22,.13,.25],[.12,.025,.17]);}}
 if(index===4){for(const s of [-1,1])box(g,white,[s*.22,.08,.19],[.32,.14,.48]);}
 if(index===5){sphere(g,shirt,[0,2.91,0],[.39,.13,.32]);box(g,material(0x333e2b),[0,3.02,0],[.48,.08,.36]);box(g,gold,[0,2.98,.19],[.16,.045,.025]);}
 if(index===0){box(g,material(0xc5d2d9,.7,.24),[.82,1.1,.18],[.36,.26,.27]);box(g,gold,[.82,1.24,.18],[.38,.035,.29]);}
 if(index===1){const watch=mesh(g,new THREE.TorusGeometry(.13,.035,12,32),glow,[.68,1.17,.13]);watch.rotation.y=Math.PI/2;}
 if(index===3){sphere(g,material(0xf3f2e9),[.9,.68,.16],[.23,.23,.23]);for(let j=0;j<3;j++)link(g,new THREE.Vector3(.9,.68,.39),new THREE.Vector3(.9,.68,.39),.01,.01,dark);}
 if(index===6){mesh(g,new THREE.ConeGeometry(.095,.48,20),material(0xff7b19),[.72,1.22,.16],[1,1,1],[0,0,-.9]);}
 if(index===2){sphere(g,material(0xd5a35e),[.7,1.2,.18],[.18,.055,.18]);}
 g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});return g;
}
function addArena(){
 const floor=mesh(scene,new THREE.CylinderGeometry(10,10,.28,128),material(0x10182b,.55,.28),[0,-.18,0]);
 const top=mesh(scene,new THREE.CircleGeometry(9.7,128),material(0x18253c,.3,.38),[0,-.025,0]);top.rotation.x=-Math.PI/2;
 const ring=mesh(scene,new THREE.RingGeometry(5.4,5.52,128),new THREE.MeshBasicMaterial({color:0x40dcff,side:THREE.DoubleSide}),[0,.005,0]);ring.rotation.x=-Math.PI/2;
 const inner=mesh(scene,new THREE.RingGeometry(3.8,3.84,128),new THREE.MeshBasicMaterial({color:0xff397c,side:THREE.DoubleSide}),[0,.008,0]);inner.rotation.x=-Math.PI/2;
 // Octagonal ropes and corner pylons
 for(let i=0;i<8;i++){const a=i*Math.PI/4;const x=Math.cos(a)*7.7,z=Math.sin(a)*7.7;const post=mesh(scene,new THREE.CylinderGeometry(.16,.2,2.8,20),material(i%2?0x263f62:0x6d244c,.65,.28),[x,1.3,z]);for(let h of [.65,1.25,1.85]){const rope=mesh(scene,new THREE.CylinderGeometry(.035,.035,Math.PI*7.7/4,12),material(0x70eaff,.35,.25,{emissive:0x0c5269,emissiveIntensity:.6}),[0,h,0]);rope.rotation.y=a+Math.PI/8;rope.position.set(Math.cos(a+Math.PI/8)*7.7,h,Math.sin(a+Math.PI/8)*7.7);}}
 // Neon title wall and side screens
 const wallmat=material(0x111a2d,.4,.4);for(let s of [-1,1]){mesh(scene,new THREE.BoxGeometry(.35,5,20),wallmat,[s*10,2,-2]);}
 const sign=mesh(scene,new THREE.BoxGeometry(8.8,1.4,.35),material(0x102a43,.7,.22,{emissive:0x092a43,emissiveIntensity:.8}),[0,5,-8]);
 const titleCanvas=document.createElement('canvas');titleCanvas.width=1600;titleCanvas.height=240;const ctx=titleCanvas.getContext('2d');ctx.clearRect(0,0,1600,240);ctx.font='900 150px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.shadowColor='#40dfff';ctx.shadowBlur=34;ctx.fillStyle='#dffaff';ctx.fillText('LAFDA CENTRE',800,125);const titleTex=new THREE.CanvasTexture(titleCanvas);const title=new THREE.Mesh(new THREE.PlaneGeometry(7.8,1.15),new THREE.MeshBasicMaterial({map:titleTex,transparent:true,depthWrite:false}));title.position.set(0,5,-7.79);scene.add(title);
 // Crowd tiers: stylised spectator silhouettes, not flat backdrop
 for(let row=0;row<3;row++){for(let i=0;i<48;i++){const a=(i/48)*Math.PI*2;const r=10.5+row*.65;const x=Math.cos(a)*r,z=Math.sin(a)*r-1;const h=.45+((i*17+row*11)%7)*.055;const c=[0x24314a,0x35405a,0x4a2c4e,0x21465b][(i+row)%4];sphere(scene,material(c),[x,2.1+row*.65,z],[.13,h,.13],12);sphere(scene,material([0xd6a987,0x9c684c,0xe0c2a1][i%3]),[x,2.42+row*.65,z],[.105,.12,.105],12);}}
 // Spotlights, trusses and vertical beams
 for(let i=0;i<6;i++){const x=-8+i*3.2;const lamp=mesh(scene,new THREE.CylinderGeometry(.2,.28,.28,20),material(0x8aa9c7,.8,.2),[x,7,-5]);const light=new THREE.SpotLight(i%2?0x55cfff:0xff4d91,95,24,Math.PI/7,.45,1.2);light.position.set(x,7,-4);light.target.position.set(x*.35,0,0);scene.add(light,light.target);light.castShadow=i===2||i===3;}
 // scattered floating arena dust
 const count=450,positions=new Float32Array(count*3);for(let i=0;i<count;i++){positions[i*3]=(Math.random()-.5)*18;positions[i*3+1]=Math.random()*6;positions[i*3+2]=(Math.random()-.5)*16;}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(positions,3));const dust=new THREE.Points(geo,new THREE.PointsMaterial({color:0x8deaff,size:.035,transparent:true,opacity:.65}));scene.add(dust);
}
function startGame(m,matchData=null){$('menu').classList.add('hidden');$('game').classList.remove('hidden');gameStarted=true;scene=new THREE.Scene();scene.background=new THREE.Color(0x060914);scene.fog=new THREE.FogExp2(0x081326,.018);camera=new THREE.PerspectiveCamera(36,innerWidth/innerHeight,.1,120);camera.position.set(0,6.5,16);camera.lookAt(0,1.35,0);
 renderer=new THREE.WebGLRenderer({canvas:$('scene'),antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=true;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.16;renderer.outputColorSpace=THREE.SRGBColorSpace;
 const pmrem=new THREE.PMREMGenerator(renderer);scene.environment=pmrem.fromScene(new RoomEnvironment(),.04).texture;
 scene.add(new THREE.HemisphereLight(0xa7d5ff,0x21152b,1.55));const key=new THREE.DirectionalLight(0xffe5c7,3.8);key.position.set(-5,11,8);key.castShadow=true;key.shadow.mapSize.set(4096,4096);key.shadow.camera.left=-13;key.shadow.camera.right=13;key.shadow.camera.top=13;key.shadow.camera.bottom=-13;key.shadow.bias=-.00015;scene.add(key);
 const rim=new THREE.PointLight(0x25cfff,95,22);rim.position.set(6,5,-4);scene.add(rim);const pink=new THREE.PointLight(0xff367f,85,22);pink.position.set(-7,4,-3);scene.add(pink);const warm=new THREE.PointLight(0xffb35d,45,18);warm.position.set(0,7,6);scene.add(warm);addArena();
 localPlayer=makeFighter(selected,-2.35,Math.PI/2);scene.add(localPlayer);players=[localPlayer];const rosterPlayers=matchData?.players||[];const own=rosterPlayers.find(p=>p.id===socket.id);const other=rosterPlayers.find(p=>p.id!==socket.id);const enemyIndex=m==='online'?(other?.fighter??((selected+1)%7)):((selected+1)%7);remote=makeFighter(enemyIndex,2.35,-Math.PI/2);scene.add(remote);players.push(remote);
 $('p1name').textContent=playerInfo().username.toUpperCase()+' • '+roster[selected].name.toUpperCase();$('p2name').textContent=m==='cpu'?'CPU • '+roster[enemyIndex].name.toUpperCase():m==='local'?'PLAYER 2 • '+roster[enemyIndex].name.toUpperCase():(other?.username||'ONLINE OPPONENT').toUpperCase()+' • '+roster[enemyIndex].name.toUpperCase();
 clock=new THREE.Clock();composer=new EffectComposer(renderer);composer.addPass(new RenderPass(scene,camera));composer.addPass(new UnrealBloomPass(new THREE.Vector2(innerWidth,innerHeight),.65,.7,.18));showMessage('FIGHT!');animate(m);
}
function showMessage(t){$('fightMsg').textContent=t;$('fightMsg').style.opacity=1;clearTimeout(showMessage.timer);showMessage.timer=setTimeout(()=>$('fightMsg').style.opacity=0,1000);}
function attack(kind){if(!gameStarted)return;localPlayer.userData.attack=kind;showMessage(kind==='special'?'SPECIAL MOVE!':kind.toUpperCase());socket.emit('attack',{kind});if(mode!=='online'){const hp=$('hp2');let v=parseFloat(hp.dataset.v||'100');v=Math.max(0,v-(kind==='special'?22:kind==='kick'?12:kind==='punch'?8:0));hp.dataset.v=v;hp.style.width=v+'%';}setTimeout(()=>{if(localPlayer)localPlayer.userData.attack='';},430);}
document.querySelectorAll('[data-attack]').forEach(b=>b.addEventListener('pointerdown',e=>{e.preventDefault();attack(b.dataset.attack);}));
document.querySelectorAll('[data-move]').forEach(b=>{const k=b.dataset.move;b.addEventListener('pointerdown',e=>{e.preventDefault();keys[k]=true;});['pointerup','pointerleave','pointercancel'].forEach(ev=>b.addEventListener(ev,()=>keys[k]=false));});
window.addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;if(e.key===' '){e.preventDefault();attack('punch');}if(e.key.toLowerCase()==='j')attack('kick');if(e.key.toLowerCase()==='k')attack('special');});window.addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false;});
socket.on('opponentState',p=>{if(!remote)return;remote.position.x=p.x;remote.position.z=p.z;remote.rotation.y=p.yaw;$('p2name').textContent=(p.username||'OPPONENT').toUpperCase();$('hp2').style.width=(p.hp??100)+'%';});socket.on('opponentAttack',p=>showMessage('OPPONENT '+String(p.kind).toUpperCase()));socket.on('opponentLeft',()=>showMessage('OPPONENT LEFT'));socket.on('healthUpdate',h=>{if(h.for===socket.id){$('hp1').style.width=h.hp+'%';}else{$('hp2').style.width=h.hp+'%';}});
let lastSend=0;function animate(m){if(!gameStarted)return;requestAnimationFrame(()=>animate(m));const dt=Math.min(clock.getDelta(),.04),t=clock.elapsedTime,speed=4.4*dt;
 if(keys.left||keys.a)localPlayer.position.x-=speed;if(keys.right||keys.d)localPlayer.position.x+=speed;if(keys.up||keys.w)localPlayer.position.z-=speed;if(keys.down||keys.s)localPlayer.position.z+=speed;
 localPlayer.position.x=THREE.MathUtils.clamp(localPlayer.position.x,-5.2,5.2);localPlayer.position.z=THREE.MathUtils.clamp(localPlayer.position.z,-3,3);localPlayer.rotation.y=remote.position.x>localPlayer.position.x?Math.PI/2:-Math.PI/2;
 if(m==='cpu'){const dir=localPlayer.position.x>remote.position.x?1:-1;if(Math.abs(localPlayer.position.x-remote.position.x)>1.3)remote.position.x+=dir*dt*1.05;remote.position.z=Math.sin(t*1.15)*.72;}
 for(const p of players){const ud=p.userData,phase=t*7+(p===remote?1.7:0);p.position.y=Math.abs(Math.sin(phase))*.025;ud.legs.forEach((l,i)=>{l.knee.y=.55+Math.sin(phase+i*Math.PI)*.035;});if(ud.attack){p.rotation.z=Math.sin(t*32)*.12;ud.arms.forEach((a,i)=>{a.hand.z=.15+(ud.attack==='special'?.65:.34);});}else p.rotation.z=0;}
 const target=new THREE.Vector3((localPlayer.position.x+remote.position.x)*.5,1.15
