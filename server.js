// Servidor do Corvo Negro: salas, anfitrião e retransmissão em tempo real (Socket.IO).
const path = require('path');
const AL = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // sem caracteres confusos (0/O, 1/I)
const rooms = new Map();
const gen = () => { let c; do { c = Array.from({ length: 6 }, () => AL[Math.random() * AL.length | 0]).join(''); } while (rooms.has(c)); return c; };
const str = v => typeof v === 'string' ? v : '';
const obj = m => !!m && typeof m === 'object' && !Array.isArray(m);
const clean = n => (str(n) || 'Jogador').replace(/[^\p{L}\p{N} _-]/gu, '').trim().slice(0, 14) || 'Jogador';
const info = r => ({ code: r.code, host: r.host, started: r.started, players: [...r.players.values()].map(p => ({ id: p.id, name: p.name })) });
const MAX = Number(process.env.MAX_PLAYERS) || 2; // capacidade da sala (padrão: 2 jogadores)

function attach(io) {
  io.on('connection', s => {
    let room = null, count = 0, since = Date.now();
    s.use((packet, next) => {
      if (Date.now() - since > 1000) { since = Date.now(); count = 0; }
      if (++count > 600) return s.disconnect(true); // abuso
      if (count <= 200) next(); // o excesso é descartado
    });
    const ok = () => !!room && room.players.has(s.id);
    s.data.forget = () => { room = null; };
    const leave = dropped => {
      if (!room) return;
      const r = room; room = null; s.leave(r.code); r.players.delete(s.id);
      if (!r.players.size) {
        if (dropped !== true) rooms.delete(r.code);
        else r.expire = setTimeout(() => rooms.delete(r.code), 180000); // tempo para reconectar
        return;
      }
      if (r.host === s.id) { r.host = r.players.keys().next().value; io.to(r.host).emit('promoted'); } // transfere a liderança
      io.to(r.code).emit('room', info(r));
    };
    const enter = (r, name, token) => {
      clearTimeout(r.expire); room = r;
      if (!r.players.size || (!r.started && token && token === r.owner)) r.host = s.id;
      r.players.set(s.id, { id: s.id, name: clean(name), token }); s.join(r.code); io.to(r.code).emit('room', info(r));
    };

    s.on('check', (c, cb) => { const r = rooms.get(str(c).toUpperCase()); if (typeof cb === 'function') cb({ ok: !!r && r.players.size < MAX, full: !!r && r.players.size >= MAX }); });
    s.on('create', (d, cb) => { leave(); const r = { code: gen(), host: s.id, owner: str(d && d.token), started: false, players: new Map() }; rooms.set(r.code, r); enter(r, d && d.name, str(d && d.token)); if (typeof cb === 'function') cb({ ok: true, id: s.id, room: info(r) }); });
    s.on('join', (d, cb) => {
      const r = rooms.get(str(d && d.code).toUpperCase());
      if (!r) return typeof cb === 'function' && cb({ ok: false, err: 'CÓDIGO INVÁLIDO' });
      if (room === r) return typeof cb === 'function' && cb({ ok: true, id: s.id, room: info(r) });
      // remove a conexão antiga do mesmo aparelho, se o servidor ainda não percebeu a queda
      for (const [id, p] of r.players) if (d.token && p.token === d.token && id !== s.id) { r.players.delete(id); io.sockets.sockets.get(id)?.disconnect(true); if (r.host === id) r.host = r.players.keys().next().value; }
      if (r.players.size >= MAX) return typeof cb === 'function' && cb({ ok: false, err: 'SALA CHEIA' });
      leave(); enter(r, d.name, str(d.token)); if (typeof cb === 'function') cb({ ok: true, id: s.id, room: info(r) });
    });
    s.on('start', () => { if (room && room.host === s.id) { room.started = true; io.to(room.code).emit('start', info(room)); } });
    s.on('kick', id => {
      if (!room || room.host !== s.id || id === s.id || !room.players.has(id)) return;
      const t = io.sockets.sockets.get(id); room.players.delete(id);
      if (t) { t.data.forget(); t.emit('kicked'); t.leave(room.code); }
      io.to(room.code).emit('room', info(room));
    });
    // retransmissões: 'st' estado do jogador, 'snap' mundo (só host), 'h' para o host, 'a' para todos, 't' para um jogador
    const host = () => ok() && room.host === s.id;
    s.on('st', m => ok() && obj(m) && [m.x, m.z, m.fa].every(Number.isFinite) && s.to(room.code).volatile.emit('st', { ...m, id: s.id }));
    s.on('snap', m => host() && obj(m) && [m.E, m.K, m.D].every(Array.isArray) && s.to(room.code).volatile.emit('snap', m));
    s.on('h', m => ok() && !host() && obj(m) && typeof m.t === 'string' && io.to(room.host).emit('h', { ...m, from: s.id }));
    s.on('a', m => ok() && obj(m) && (m.t === 'shot' || (m.t === 'revive' && room.players.has(m.to)) || (m.t === 'win' && host()) || (m.t === 'boom' && Number.isFinite(m.x) && Number.isFinite(m.z))) && s.to(room.code).emit('a', { ...m, from: s.id }));
    s.on('t', m => host() && obj(m) && room.players.has(m.to) && io.to(m.to).emit('t', { ...m, from: s.id }));
    s.on('leave', () => leave());
    s.on('disconnect', () => leave(true));
  });
}

if (require.main === module) {
  const express = require('express'), http = require('http'), { Server } = require('socket.io');
  const app = express(), srv = http.createServer(app);
  const extra = (process.env.ALLOWED_ORIGINS || '').split(',').filter(Boolean);
  const allowed = q => { const o = q.headers.origin; if (!o || extra.includes(o)) return true; try { return new URL(o).host === q.headers.host; } catch { return false; } };
  const io = new Server(srv, { maxHttpBufferSize: 65536, cors: extra.length ? { origin: extra } : undefined, allowRequest: (q, cb) => cb(null, allowed(q)) });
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
