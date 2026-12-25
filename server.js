const express=require('express');
const http=require('http');
const {Server}=require('socket.io');
const path=require('path');
const app=express(); const server=http.createServer(app); const io=new Server(server,{cors:{origin:'*'}});
app.use(express.static(__dirname)); app.get('/',(_,res)=>res.sendFile(path.join(__dirname,'index.html')));
const rooms=new Map(), tournamentPlayers=new Map(), leaderboard=new Map();
const alphabet='0123456789AB';
function makeCode(){let code;do{code=Array.from({length:6},()=>alphabet[Math.floor(Math.random()*alphabet.length)]).join('')}while(rooms.has(code));return code;}
function cleanName(v){return String(v||'').trim().replace(/[<>]/g,'').slice(0,18)}
function snapshot(){return {players:[...tournamentPlayers.values()].map(p=>({username:p.username,fighter:p.fighter,status:p.status})),leaderboard:[...leaderboard.values()].sort((a,b)=>b.wins-a.wins||b.points-a.points).slice(0,20)};}
function broadcastTournament(){io.emit('tournamentUpdate',snapshot())}
function pairTournamentPlayers(){const waiting=[...tournamentPlayers.values()].filter(p=>p.status==='waiting');while(waiting.length>=2){const a=waiting.shift(),b=waiting.shift(),code=makeCode();const room={code,players:new Map(),started:true,tournament:true,finished:false};rooms.set(code,room);for(const p of [a,b]){p.status='playing';const player={id:p.id,username:p.username,fighter:p.fighter,x:p===a?-2:2,z:0,yaw:p===a?Math.PI/2:-Math.PI/2,hp:100,guard:false};room.players.set(p.id,player);const s=io.sockets.sockets.get(p.id);if(s){s.join(code);s.data.room=code;}}const players=[...room.players.values()];io.to(code).emit('matchStarted',{players,tournament:true,code});io.to(code).emit('tournamentMatch',{code,players});}broadcastTournament();}
function finishMatch(room,winnerId){if(!room||room.finished)return;room.finished=true;const winner=room.players.get(winnerId),loser=[...room.players.values()].find(p=>p.id!==winnerId);if(room.tournament&&winner){const row=leaderboard.get(winner.username)||{username:winner.username,wins:0,points:0,unlocked:[]};row.wins++;row.points+=3;const reward=['Inferno Burst','Tidal Shield','Vine Snare','Earthquake','Thunder Dash'][Math.floor(Math.random()*5)];if(!row.unlocked.includes(reward))row.unlocked.push(reward);leaderboard.set(winner.username,row);const entrant=tournamentPlayers.get(winnerId);if(entrant)entrant.status='winner';const defeated=tournamentPlayers.get(loser?.id);if(defeated)defeated.status='eliminated';io.to(room.code).emit('tournamentReward',{winner:winner.username,reward,leaderboard:[...leaderboard.values()].sort((a,b)=>b.wins-a.wins)});broadcastTournament();}io.to(room.code).emit('matchOver',{winner:winner?.username||'Unknown'});}
io.on('connection',socket=>{
 socket.on('createRoom',(data={},cb)=>{const username=cleanName(data.username);if(!username)return cb?.({ok:false,error:'Enter a username first.'});const code=makeCode(),room={code,players:new Map(),started:false,tournament:false,finished:false};rooms.set(code,room);socket.join(code);socket.data.room=code;room.players.set(socket.id,{id:socket.id,username,fighter:Number(data.fighter)||0,x:-2,z:0,yaw:Math.PI/2,hp:100,guard:false});cb?.({ok:true,code,players:[...room.players.values()]});});
 socket.on('joinRoom',(data={},cb)=>{const username=cleanName(data.username);if(!username)return cb?.({ok:false,error:'Enter a username first.'});const code=String(data.code||'').toUpperCase().trim();if(!/^[0-9AB]{6}$/.test(code))return cb?.({ok:false,error:'Room codes must be six characters using 0–9, A or B.'});const room=rooms.get(code);if(!room)return cb?.({ok:false,error:'Room not found. Check the code.'});if(room.players.size>=2||room.started)return cb?.({ok:false,error:'Room is full or already started.'});socket.join(code);socket.data.room=code;room.players.set(socket.id,{id:socket.id,username,fighter:Number(data.fighter)||0,x:2,z:0,yaw:-Math.PI/2,hp:100,guard:false});const players=[...room.players.values()];io.to(code).emit('roomUpdate',{players});cb?.({ok:true,code,players});});
 socket.on('startMatch',()=>{const r=rooms.get(socket.data.room);if(!r||r.players.size!==2||[...r.players.keys()][0]!==socket.id)return;r.started=true;io.to(r.code).emit('matchStarted',{players:[...r.players.values()]});});
 socket.on('state',state=>{const r=rooms.get(socket.data.room);if(!r?.started||r.finished)return;const p=r.players.get(socket.id);if(!p)return;p.x=clamp(state.x,-5,5);p.z=clamp(state.z,-2.5,2.5);p.yaw=Number(state.yaw)||0;p.guard=!!state.guard;socket.to(r.code).emit('opponentState',{...p,action:state.action||'idle',stamp:Date.now()});});
 socket.on('attack',data=>{const r=rooms.get(socket.data.room);if(!r?.started||r.finished)return;const a=r.players.get(socket.id),v=[...r.players.values()].find(p=>p.id!==socket.id);if(!a||!v)return;const kind=['punch','kick','special'].includes(data?.kind)?data.kind:null;socket.to(r.code).emit('opponentAttack',{id:socket.id,kind:kind||'block',ability:data?.ability||null});if(!kind)return;const now=Date.now();a.cooldowns??={};const cd=kind==='special'?1500:kind==='kick'?650:380;if(now-(a.cooldowns[kind]||0)<cd)return;a.cooldowns[kind]=now;const dist=Math.hypot(a.x-v.x,a.z-v.z),facing=Math.sign(v.x-a.x)===Math.sign(Math.sin(a.yaw))||Math.abs(v.x-a.x)<.4;if(dist>2.3||!facing)return;const unlocked=leaderboard.get(a.username)?.unlocked||[];const rewardActive=kind==='special'&&unlocked.includes(data?.ability);let damage=kind==='special'?(rewardActive?30:24):kind==='kick'?13:9;if(v.guard)damage=Math.ceil(damage*.25);v.hp=Math.max(0,v.hp-damage);io.to(r.code).emit('healthUpdate',{for:v.id,hp:v.hp});if(v.hp<=0)finishMatch(r,a.id);});
 socket.on('tournamentJoin',(data={},cb)=>{const username=cleanName(data.username);if(!username)return cb?.({ok:false,error:'Enter a username first.'});if(tournamentPlayers.has(socket.id))return cb?.({ok:true,...snapshot()});const entrant={id:socket.id,username,fighter:Number(data.fighter)||0,status:'waiting'};tournamentPlayers.set(socket.id,entrant);if(!leaderboard.has(username))leaderboard.set(username,{username,wins:0,points:0,unlocked:[]});cb?.({ok:true,...snapshot()});broadcastTournament();pairTournamentPlayers();});
 socket.on('tournamentSnapshot',()=>socket.emit('tournamentUpdate',snapshot()));
 socket.on('disconnect',()=>{const code=socket.data.room,r=rooms.get(code);if(r){r.players.delete(socket.id);if(!r.players.size)rooms.delete(code);else if(!r.finished)io.to(code).emit('opponentLeft');}const entrant=tournamentPlayers.get(socket.id);if(entrant&&entrant.status==='waiting'){tournamentPlayers.delete(socket.id);broadcastTournament();}});
});
function clamp(v,a,b){v=Number(v);return Number.isFinite(v)?Math.max(a,Math.min(b,v)):0;}
const port=process.env.PORT||3000;server.listen(port,()=>console.log(`Lafda Centre listening on ${port}`));


const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*' }
});

// Serve the game files from the main folder
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/game.js', (req, res) => {
  res.sendFile(path.join(__dirname, 'game.js'));
});

app.get('/style.css', (req, res) => {
  res.sendFile(path.join(__dirname, 'style.css'));
});

const rooms = new Map();
const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function makeCode() {
  let s = '';
  do {
    s = '';
    for (let i = 0; i < 6; i++)
      s += alphabet[Math.floor(Math.random() * alphabet.length)];
  } while (rooms.has(s));
