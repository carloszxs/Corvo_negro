// Servidor do Corvo Negro: salas, anfitrião e retransmissão em tempo real (Socket.IO).
const path = require('path');
const AL = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // sem caracteres confusos (0/O, 1/I)
const rooms = new Map();
const gen = () => { let c; do { c = Array.from({ length: 6 }, () => AL[Math.random() * AL.length | 0]).join(''); } while (rooms.has(c)); return c; };
const clean = n => String(n || 'Jogador').replace(/[^\p{L}\p{N} _-]/gu, '').trim().slice(0, 14) || 'Jogador';
const info = r => ({ code: r.code, host: r.host, started: r.started, players: [...r.players.values()].map(p => ({ id: p.id, name: p.name })) });
const MAX = Number(process.env.MAX_PLAYERS) || 2; // capacidade da sala (padrão: 2 jogadores)

function attach(io) {
  io.on('connection', s => {
    let room = null;
    const ok = () => room && room.players.has(s.id);
    const leave = () => {
      if (!room) return;
      const r = room; room = null; s.leave(r.code); r.players.delete(s.id);
      if (!r.players.size) { rooms.delete(r.code); return; }
      if (r.host === s.id) { r.host = r.players.keys().next().value; io.to(r.host).emit('promoted'); } // transfere a liderança
      io.to(r.code).emit('room', info(r));
    };
    const enter = (r, name) => { room = r; r.players.set(s.id, { id: s.id, name: clean(name) }); s.join(r.code); io.to(r.code).emit('room', info(r)); };

    s.on('check', (c, cb) => { const r = rooms.get(String(c || '').toUpperCase()); if (typeof cb === 'function') cb({ ok: !!r && r.players.size < MAX, full: !!r && r.players.size >= MAX }); });
    s.on('create', (d, cb) => { leave(); const r = { code: gen(), host: s.id, started: false, players: new Map() }; rooms.set(r.code, r); enter(r, d && d.name); if (cb) cb({ ok: true, id: s.id, room: info(r) }); });
    s.on('join', (d, cb) => {
      const r = rooms.get(String(d && d.code || '').toUpperCase());
      if (!r) return cb && cb({ ok: false, err: 'CÓDIGO INVÁLIDO' });
      if (r.players.size >= MAX) return cb && cb({ ok: false, err: 'SALA CHEIA' });
      leave(); enter(r, d.name); if (cb) cb({ ok: true, id: s.id, room: info(r) });
    });
    s.on('start', () => { if (room && room.host === s.id) { room.started = true; io.to(room.code).emit('start', info(room)); } });
    s.on('kick', id => {
      if (!room || room.host !== s.id || id === s.id || !room.players.has(id)) return;
      const t = io.sockets.sockets.get(id); room.players.delete(id);
      if (t) { t.emit('kicked'); t.leave(room.code); }
      io.to(room.code).emit('room', info(room));
    });
    // retransmissões: 'st' estado do jogador, 'snap' mundo (só host), 'h' para o host, 'a' para todos, 't' para um jogador
    s.on('st', m => ok() && s.to(room.code).volatile.emit('st', { ...m, id: s.id }));
    s.on('snap', m => ok() && room.host === s.id && s.to(room.code).volatile.emit('snap', m));
    s.on('h', m => ok() && io.to(room.host).emit('h', { ...m, from: s.id }));
    s.on('a', m => ok() && s.to(room.code).emit('a', { ...m, from: s.id }));
    s.on('t', m => ok() && room.players.has(m.to) && io.to(m.to).emit('t', { ...m, from: s.id }));
    s.on('leave', leave);
    s.on('disconnect', leave);
  });
}

if (require.main === module) {
  const express = require('express'), http = require('http'), { Server } = require('socket.io');
  const app = express(), srv = http.createServer(app);
  const io = new Server(srv, { cors: { origin: '*' } });
  // Funciona com index.html dentro de /public ou solto na raiz do repositório (mais fácil de enviar pelo celular)
  const fs = require('fs');
  const PUB = fs.existsSync(path.join(__dirname, 'public', 'index.html')) ? path.join(__dirname, 'public') : __dirname;
  app.get('/', (q, r) => r.sendFile(path.join(PUB, 'index.html')));
  if (PUB !== __dirname) app.use(express.static(PUB));
  app.get('/health', (q, r) => r.send('ok'));
  attach(io);
  const PORT = process.env.PORT || 3000;
  srv.listen(PORT, () => console.log('Corvo Negro online na porta ' + PORT));
}
module.exports = { attach, rooms };
