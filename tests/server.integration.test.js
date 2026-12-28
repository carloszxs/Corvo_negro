const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { io } = require('socket.io-client');

const PORT = 3187;
const BASE = `http://127.0.0.1:${PORT}`;
let server;
const clients = [];

function connect() {
  return new Promise((resolve, reject) => {
    const s = io(BASE, { transports: ['websocket'], reconnection: false, timeout: 3000 });
    clients.push(s);
    s.once('connect', () => resolve(s));
    s.once('connect_error', reject);
  });
}
function emitAck(socket, event, payload = {}) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`Timeout: ${event}`)), 3000);
    socket.emit(event, payload, result => { clearTimeout(timer); resolve(result); });
  });
}
function waitEvent(socket, event) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`Timeout waiting for ${event}`)), 3000);
    socket.once(event, value => { clearTimeout(timer); resolve(value); });
  });
}

before(async () => {
  server = spawn(process.execPath, ['server.js'], {
    cwd: process.cwd(),
    env: { ...process.env, PORT: String(PORT), MAX_PLAYERS: '2' },
    stdio: 'ignore'
  });
  const deadline = Date.now() + 8000;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(`${BASE}/health`);
      if (response.ok && (await response.text()) === 'ok') return;
    } catch {}
    await new Promise(r => setTimeout(r, 150));
  }
  throw new Error('Servidor não iniciou ou health check falhou');
});

after(() => {
  for (const socket of clients) socket.close();
  if (server && !server.killed) server.kill();
});

test('modo normal: servidor inicia e entrega o jogo e health check', async () => {
  const health = await fetch(`${BASE}/health`);
  assert.equal(health.status, 200);
  assert.equal(await health.text(), 'ok');
  const home = await fetch(BASE);
  assert.equal(home.status, 200);
  assert.match(await home.text(), /Corvo Negro/);
});

test('multiplayer: cria sala, permite segundo jogador e inicia partida', async () => {
  const host = await connect();
  const guest = await connect();
  const created = await emitAck(host, 'create', { name: 'Host', token: 'host-test' });
  assert.equal(created.ok, true);
  assert.match(created.room.code, /^[A-Z2-9]{6}$/);

  const joined = await emitAck(guest, 'join', { code: created.room.code, name: 'Convidado', token: 'guest-test' });
  assert.equal(joined.ok, true);
  assert.equal(joined.room.players.length, 2);

  const started = waitEvent(guest, 'start');
  host.emit('start');
  const roomAtStart = await started;
  assert.equal(roomAtStart.started, true);
  assert.equal(roomAtStart.players.length, 2);
});

test('multiplayer: rejeita terceiro jogador quando a sala está cheia', async () => {
  const host = await connect();
  const guest = await connect();
  const third = await connect();
  const created = await emitAck(host, 'create', { name: 'Host', token: 'host-full' });
  const joined = await emitAck(guest, 'join', { code: created.room.code, name: 'Guest', token: 'guest-full' });
  assert.equal(joined.ok, true);
  const rejected = await emitAck(third, 'join', { code: created.room.code, name: 'Third', token: 'third-full' });
  assert.equal(rejected.ok, false);
  assert.equal(rejected.err, 'SALA CHEIA');
});
