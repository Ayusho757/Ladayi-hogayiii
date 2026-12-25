const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const os = require('os');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });
app.use(express.json({ limit: '16kb' }));
// The project files live in the repository root (not /public).
app.use(express.static(__dirname));

// Set DATA_DIR to a mounted persistent directory on the host for tags to survive redeploys.
const dataDir = process.env.DATA_DIR || path.join(os.homedir(), '.lafda-centre-data');
const playersFile = path.join(dataDir, 'players.json');
fs.mkdirSync(dataDir, { recursive: true });
function readPlayers() {
  try { const parsed = JSON.parse(fs.readFileSync(playersFile, 'utf8')); return parsed && Array.isArray(parsed.players) ? parsed : { nextTag: 1, players: [] }; }
  catch { return { nextTag: 1, players: [] }; }
}
let registry = readPlayers();
function savePlayers() {
  const temp = playersFile + '.tmp';
  fs.writeFileSync(temp, JSON.stringify(registry, null, 2));
  fs.renameSync(temp, playersFile);
}
function publicProfile(p) { return { username: p.username, tag: p.tag, playerTag: `#${p.tag}` }; }
function findToken(token) { return typeof token === 'string' ? registry.players.find(p => p.token === token) : null; }
app.post('/api/register', (req, res) => {
  const username = String(req.body?.username || '').trim().replace(/\s+/g, ' ');
  if (username.length < 3 || username.length > 18 || !/^[\p{L}\p{N}_ -]+$/u.test(username)) {
    return res.status(400).json({ ok: false, error: 'Use 3–18 letters, numbers, spaces, _ or -.' });
  }
  if (registry.players.some(p => p.username.toLowerCase() === username.toLowerCase())) {
    return res.status(409).json({ ok: false, error: 'That username is already taken. Choose another one.' });
  }
  const player = { username, tag: registry.nextTag++, token: crypto.randomBytes(32).toString('hex'), createdAt: new Date().toISOString() };
  registry.players.push(player);
  try { savePlayers(); } catch (err) { registry.players.pop(); registry.nextTag--; return res.status(500).json({ ok: false, error: 'Could not save your profile. Check server storage.' }); }
  res.json({ ok: true, profile: publicProfile(player), token: player.token });
});
app.get('/api/me', (req, res) => {
  const player = findToken(req.get('authorization')?.replace(/^Bearer\s+/i, ''));
  if (!player) return res.status(401).json({ ok: false, error: 'Profile not found on this server. Create a profile again.' });
  res.json({ ok: true, profile: publicProfile(player) });
});

io.use((socket, next) => {
  const player = findToken(socket.handshake.auth?.token);
  if (!player) return next(new Error('Create or load your player profile first.'));
  socket.data.profile = publicProfile(player);
  next();
});
const rooms = new Map();
const alphabet = '0123456789AB';
function makeCode() { let s; do { s = Array.from({ length: 6 }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join(''); } while (rooms.has(s)); return s; }
function clamp(v, a, b) { v = Number(v); return Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : 0; }
function roomPlayer(socket, fighter, x, yaw) { return { id: socket.id, username: socket.data.profile.username, tag: socket.data.profile.playerTag, fighter: clamp(fighter, 0, 6), x, z: 0, yaw, hp: 100 }; }
io.on('connection', socket => {
  socket.on('createRoom', ({ fighter } = {}, cb) => {
    const code = makeCode(); const room = { code, players: new Map(), started: false };
    rooms.set(code, room); socket.join(code); socket.data.room = code;
    room.players.set(socket.id, roomPlayer(socket, fighter, -2, Math.PI / 2));
    cb?.({ ok: true, code, players: [...room.players.values()] });
  });
  socket.on('joinRoom', ({ code, fighter } = {}, cb) => {
    code = String(code || '').toUpperCase().trim(); const room = rooms.get(code);
    if (!room) return cb?.({ ok: false, error: 'Room not found. Check the code.' });
    if (room.players.size >= 2) return cb?.({ ok: false, error: 'Room is full.' });
    if (room.started) return cb?.({ ok: false, error: 'Match already started.' });
    socket.join(code); socket.data.room = code;
    room.players.set(socket.id, roomPlayer(socket, fighter, 2, -Math.PI / 2));
    const players = [...room.players.values()]; io.to(code).emit('roomUpdate', { players }); cb?.({ ok: true, code, players });
  });
  socket.on('startMatch', () => { const r = rooms.get(socket.data.room); if (!r || r.players.size !== 2 || [...r.players.keys()][0] !== socket.id) return; r.started = true; io.to(r.code).emit('matchStarted', { players: [...r.players.values()] }); });
  socket.on('state', state => {
    const r = rooms.get(socket.data.room); if (!r || !r.started) return; const p = r.players.get(socket.id); if (!p) return;
    Object.assign(p, { x: clamp(state.x, -5, 5), z: clamp(state.z, -2.5, 2.5), yaw: Number(state.yaw) || 0 });
    socket.to(r.code).emit('opponentState', { ...p, action: state.action || 'idle' });
  });
  socket.on('attack', data => {
    const r = rooms.get(socket.data.room); if (!r?.started) return;
    const attacker = r.players.get(socket.id); if (!attacker) return;
    const victim = [...r.players.values()].find(p => p.id !== socket.id); if (!victim) return;
    const kind = ['special', 'kick', 'punch'].includes(data?.kind) ? data.kind : 'block';
    socket.to(r.code).emit('opponentAttack', { id: socket.id, kind });
    const damage = kind === 'special' ? 22 : kind === 'kick' ? 12 : kind === 'punch' ? 8 : 0;
    if (damage && Math.hypot(attacker.x - victim.x, attacker.z - victim.z) < 2.25) {
      victim.hp = clamp(victim.hp - damage, 0, 100);
      io.to(r.code).emit('healthUpdate', { for: victim.id, hp: victim.hp });
    }
  });
  socket.on('disconnect', () => {
    const code = socket.data.room; const r = rooms.get(code); if (!r) return;
    r.players.delete(socket.id); if (r.players.size === 0) rooms.delete(code); else io.to(code).emit('opponentLeft');
  });
});
const port = process.env.PORT || 3000;
server.listen(port, () => console.log(`Lafda Centre listening on ${port}`));
