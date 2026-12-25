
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

function getPeers(room, except = null) {
  return [...room.values()]
    .filter(player => player.ws !== except)
    .map(player => ({
      peer: player.id,
      presence: player.presence || {}
    }));
}

function broadcast(room, data, except = null) {
  for (const player of room.values()) {
    if (player.ws !== except) {
      send(player.ws, data);
    }
  }
}

wss.on('connection', ws => {
  let player = null;
  let room = null;
  let roomCode = null;

  ws.on('message', raw => {
    let message;

    try {
      message = JSON.parse(raw.toString());
    } catch {
      return;
    }

    if (message.type === 'join') {
      const code = String(
        message.code || message.room || message.roomCode || ''
      ).replace(/\D/g, '');

      if (!/^\d{4}$/.test(code)) {
        send(ws, {
          type: 'error',
          message: 'Oda kodu geçersiz.'
        });
        return;
      }

      if (!rooms.has(code)) {
        rooms.set(code, new Map());
      }

      room = rooms.get(code);
      roomCode = code;

      if (room.size >= MAX_PLAYERS) {
        send(ws, {
          type: 'error',
          message: 'Oda dolu (en fazla 8 oyuncu).'
        });
        return;
      }

      player = {
        id: randomUUID(),
        name: String(message.name || 'Oyuncu').slice(0, 12),
        ws,
        presence: {}
      };

      room.set(player.id, player);

      send(ws, {
        type: 'welcome',
        id: player.id,
        code
      });

      send(ws, {
        type: 'snapshot',
        peers: getPeers(room, ws)
      });

      broadcast(room, {
        type: 'peer-joined',
        peer: {
          peer: player.id,
          presence: { n: player.name }
        }
      }, ws);

      return;
    }

    if (message.type === 'presence' && player && room) {
      player.presence =
        message.data && typeof message.data === 'object'
          ? message.data
          : {};

      broadcast(room, {
        type: 'presence',
        peer: player.id,
        data: player.presence
      }, ws);
    }
  });

  ws.on('close', () => {
    if (!player || !room) return;

    room.delete(player.id);

    broadcast(room, {
      type: 'peer-left',
      peer: player.id
    });

    if (room.size === 0) {
      rooms.delete(roomCode);
    }
  });

  ws.on('error', error => {
    console.error('WebSocket error:', error.message);
  });
});

http.listen(PORT, '0.0.0.0', () => {
  console.log(`Son Kayit room server listening on ${PORT}`);
});
