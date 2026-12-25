
import { createServer } from 'node:http';
import { WebSocketServer, WebSocket } from 'ws';
import { randomUUID } from 'node:crypto';

const rooms = new Map();
const MAX_PLAYERS = 8;
const PORT = process.env.PORT || 3000;

const http = createServer((req, res) => {
  res.writeHead(200, {
    'content-type': 'application/json',
    'access-control-allow-origin': '*'
  });

  res.end(JSON.stringify({
    service: 'Son Kayit oda sunucusu',
    status: 'online',
    rooms: rooms.size
  }));
});

const wss = new WebSocketServer({ server: http });

function send(ws, data) {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(data));
  }
}

function broadcast(room, data, except = null) {
  for (const player of room.players.values()) {
    if (player.ws !== except) send(player.ws, data);
  }
}

wss.on('connection', ws => {
  let player = null;
  let room = null;
  let roomKey = null;

  ws.on('message', raw => {
    let m;

    try {
      m = JSON.parse(raw.toString());
    } catch {
      return;
    }

    if (m.type === 'join') {
      const name = String(m.room || '');

      if (!name || name.length > 80) {
        send(ws, { type: 'error', message: 'Oda adı geçersiz.' });
        ws.close();
        return;
      }

      roomKey = name;

      if (!rooms.has(roomKey)) {
        rooms.set(roomKey, { players: new Map() });
      }

      room = rooms.get(roomKey);

      if (room.players.size >= MAX_PLAYERS) {
        send(ws, { type: 'error', message: 'Oda dolu.' });
        ws.close();
        return;
      }

      player = {
        id: randomUUID(),
        ws,
        data: null
      };

      const existing = [...room.players.values()].map(p => ({
        id: p.id,
        data: p.data || {}
      }));

      room.players.set(player.id, player);

      send(ws, {
        type: 'welcome',
        id: player.id,
        peers: existing
      });

      broadcast(room, {
        type: 'joined',
        peer: player.id,
        data: {}
      }, ws);

      return;
    }

    if (m.type === 'presence' && player && room) {
      player.data =
        m.data && typeof m.data === 'object'
          ? m.data
          : {};

      broadcast(room, {
        type: 'state',
        peer: player.id,
        data: player.data
      }, ws);
    }
  });

  ws.on('close', () => {
    if (!player || !room) return;

    room.players.delete(player.id);

    broadcast(room, {
      type: 'left',
      peer: player.id
    });

    if (room.players.size === 0) {
      rooms.delete(roomKey);
    }
  });
});

http.listen(PORT, '0.0.0.0', () => {
  console.log(`Son Kayit server listening on ${PORT}`);
});
