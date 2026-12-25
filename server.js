JavaScript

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
  return s;
}

function clamp(v, a, b) {
  v = Number(v);
  return Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : 0;
}

io.on('connection', socket => {
  socket.on('createRoom', ({username, fighter}, cb) => {
    const code = makeCode();
    const room = {code, players: new Map(), started: false};
    rooms.set(code, room);
    socket.join(code);
    socket.data.room = code;

    room.players.set(socket.id, {
      id: socket.id,
      username: (username || 'Player 1').slice(0, 18),
      fighter: fighter || 0,
      x: -2, z: 0, yaw: Math.PI / 2,
      hp: 100, ready: true
    });

    cb?.({ok: true, code, players: [...room.players.values()]});
  });

  socket.on('joinRoom', ({code, username, fighter}, cb) => {
    code = String(code || '').toUpperCase().trim();
    const room = rooms.get(code);

    if (!room)
      return cb?.({ok: false, error: 'Room not found.'});

    if (room.players.size >= 2)
      return cb?.({ok: false, error: 'Room is full.'});

    if (room.started)
      return cb?.({ok: false, error: 'Match already started.'});

    socket.join(code);
    socket.data.room = code;

    room.players.set(socket.id, {
      id: socket.id,
      username: (username || 'Player 2').slice(0, 18),
      fighter: fighter || 1,
      x: 2, z: 0, yaw: -Math.PI / 2,
      hp: 100, ready: true
    });

    const players = [...room.players.values()];
    io.to(code).emit('roomUpdate', {players});
    cb?.({ok: true, code, players});
  });

  socket.on('startMatch', () => {
    const r = rooms.get(socket.data.room);
    if (!r || r.players.size !== 2 ||
        [...r.players.keys()][0] !== socket.id) return;

    r.started = true;
    io.to(r.code).emit('matchStarted', {
      players: [...r.players.values()]
    });
  });

  socket.on('state', state => {
    const r = rooms.get(socket.data.room);
    if (!r || !r.started) return;

    const p = r.players.get(socket.id);
    if (!p) return;

    Object.assign(p, {
      x: clamp(state.x, -5, 5),
      z: clamp(state.z, -2.5, 2.5),
      yaw: state.yaw,
      hp: clamp(state.hp, 0, 100)
    });

    socket.to(r.code).emit('opponentState', {
      id: socket.id, ...p,
      action: state.action || 'idle',
      stamp: Date.now()
    });
  });

  socket.on('attack', data => {
    const r = rooms.get(socket.data.room);
    if (!r?.started) return;

    const attacker = r.players.get(socket.id);
    if (!attacker) return;

    const victim = [...r.players.values()]
      .find(p => p.id !== socket.id);
    if (!victim) return;

    const kind = data?.kind || 'hit';
    socket.to(r.code).emit('opponentAttack', {
      id: socket.id, kind
    });

    const damage = kind === 'special' ? 22 :
      kind === 'kick' ? 12 :
      kind === 'punch' ? 8 : 0;

    const close = Math.hypot(
      attacker.x - victim.x,
      attacker.z - victim.z
    ) < 2.25;

    if (damage && close) {
      victim.hp = clamp(victim.hp - damage, 0, 100);
      io.to(r.code).emit('healthUpdate', {
        for: victim.id, hp: victim.hp
      });
    }
  });

  socket.on('disconnect', () => {
    const code = socket.data.room;
    const r = rooms.get(code);
    if (!r) return;

    r.players.delete(socket.id);

    if (r.players.size === 0) rooms.delete(code);
    else io.to(code).emit('opponentLeft');
  });
});

const port = process.env.PORT || 3000;
server.listen(port, () =>
  console.log(`Lafda Centre listening on ${port}`)
);
