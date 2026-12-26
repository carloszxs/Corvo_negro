const { test } = require('node:test');
const assert = require('node:assert/strict');
const { EventEmitter } = require('node:events');
const { attach, rooms } = require('../server');

class FakeSocket extends EventEmitter {
  constructor(io, id) {
    super();
    this.io = io;
    this.id = id;
    this.data = {};
    this.rooms = new Set();
    this.middleware = [];
    this.outbox = [];
    this.connected = true;
  }
  use(fn) { this.middleware.push(fn); }
  join(room) {
    this.rooms.add(room);
    if (!this.io.members.has(room)) this.io.members.set(room, new Set());
    this.io.members.get(room).add(this);
  }
  leave(room) {
    this.rooms.delete(room);
    this.io.members.get(room)?.delete(this);
  }
  client(event, ...args) {
    const handlers = this.listeners(event);
    for (const handler of handlers) handler(...args);
  }
  emit(event, ...args) {
    this.outbox.push({ event, args });
    return super.emit(event, ...args);
  }
  to(room) {
    return { volatile: { emit: (event, payload) => this.io.broadcast(room, event, payload, this.id) } };
  }
  disconnect(force) {
    if (!this.connected) return;
    this.connected = false;
    this.client('disconnect', force ? 'server namespace disconnect' : 'client namespace disconnect');
    this.io.sockets.sockets.delete(this.id);
  }
  take(event) { return this.outbox.filter(x => x.event === event).map(x => x.args[0]); }
}

class FakeIO extends EventEmitter {
  constructor() {
    super();
    this.sockets = { sockets: new Map() };
    this.members = new Map();
    this.connectionHandler = null;
  }
  on(event, fn) {
    if (event === 'connection') this.connectionHandler = fn;
    else super.on(event, fn);
    return this;
  }
  connect(id) {
    const socket = new FakeSocket(this, id);
    this.sockets.sockets.set(id, socket);
    this.connectionHandler(socket);
    return socket;
  }
  to(target) {
    return { emit: (event, payload) => {
      const direct = this.sockets.sockets.get(target);
      if (direct) direct.emit(event, payload);
      else this.broadcast(target, event, payload);
    } };
  }
  broadcast(room, event, payload, exceptId) {
    for (const socket of this.members.get(room) || []) {
      if (socket.id !== exceptId) socket.emit(event, payload);
    }
  }
}

function setup() {
  rooms.clear();
  const io = new FakeIO();
  attach(io);
  return io;
}
function create(socket, name = 'Jogador', token = 'token-host') {
  let result;
  socket.client('create', { name, token }, r => { result = r; });
  return result;
}
function join(socket, code, name = 'Convidado', token = 'token-guest') {
  let result;
  socket.client('join', { code, name, token }, r => { result = r; });
  return result;
}

test('cria sala com código de seis caracteres e anfitrião', () => {
  const io = setup();
  const host = io.connect('host');
  const result = create(host, 'Carlos');
  assert.equal(result.ok, true);
  assert.match(result.room.code, /^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{6}$/);
  assert.equal(result.room.host, 'host');
  assert.deepEqual(result.room.players.map(p => p.name), ['Carlos']);
});

test('permite segundo jogador e rejeita terceiro quando a sala está cheia', () => {
  const io = setup();
  const host = io.connect('host');
  const guest = io.connect('guest');
  const third = io.connect('third');
  const room = create(host).room;
  assert.equal(join(guest, room.code).ok, true);
  const full = join(third, room.code);
  assert.equal(full.ok, false);
  assert.equal(full.err, 'SALA CHEIA');
  assert.equal(rooms.get(room.code).players.size, 2);
});

test('transfere a liderança quando o anfitrião desconecta', () => {
  const io = setup();
  const host = io.connect('host');
  const guest = io.connect('guest');
  const room = create(host).room;
  join(guest, room.code);
  host.disconnect(true);
  assert.equal(rooms.get(room.code).host, 'guest');
  assert.equal(guest.take('promoted').length, 1);
});

test('somente o anfitrião pode retransmitir o estado autoritativo do mundo', () => {
  const io = setup();
  const host = io.connect('host');
  const guest = io.connect('guest');
  const room = create(host).room;
  join(guest, room.code);
  host.client('snap', { E: [], K: [], D: [] });
  assert.equal(guest.take('snap').length, 1);
  guest.client('snap', { E: [], K: [], D: [] });
  assert.equal(host.take('snap').length, 0);
});

test('rejeita payloads inválidos de posição e restringe mensagens do cliente', () => {
  const io = setup();
  const host = io.connect('host');
  const guest = io.connect('guest');
  const room = create(host).room;
  join(guest, room.code);
  guest.client('st', { x: '0', z: 1, fa: 0 });
  assert.equal(host.take('st').length, 0);
  guest.client('st', { x: 1, z: 2, fa: 0, vx: 0, vz: 0 });
  assert.equal(host.take('st').length, 1);
  guest.client('a', { t: 'win' });
  assert.equal(host.take('a').length, 0);
});
