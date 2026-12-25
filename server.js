import { createServer } from 'node:http';
import { WebSocketServer, WebSocket } from 'ws';
import { randomUUID } from 'node:crypto';

const rooms = new Map();
const MAX_PLAYERS = 8;
const PORT = process.env.PORT || 3000;
const http = createServer((req,res) => {
  res.writeHead(200, {'content-type':'application/json','access-control-allow-origin':'*'});
  res.end(JSON.stringify({service:'Son Kayıt oda sunucusu',status:'online',rooms:rooms.size}));
});
const wss = new WebSocketServer({server:http});
function send(ws,obj){ if(ws.readyState===WebSocket.OPEN) ws.send(JSON.stringify(obj)); }
function peers(room, except=null){
  return [...room.values()].filter(p=>p.ws!==except).map(p=>({peer:p.id,presence:p.presence||{}}));
}
function broadcast(room,obj,except=null){ for(const p of room.values()) if(p.ws!==except) send(p.ws,obj); }
wss.on('connection', ws => {
  let player=null, room=null;
  ws.on('message', raw => {
    let m; try { m=JSON.parse(raw.toString()); } catch { return; }
    if(m.type==='join'){
      const code=String(m.code||'').replace(/\D/g,'');
      if(!/^\d{4}$/.test(code)){send(ws,{type:'error',message:'Oda kodu geçersiz.'});ws.close();return;}
      if(!rooms.has(code)) rooms.set(code,new Map());
      room=rooms.get(code);
      if(room.size>=MAX_PLAYERS){send(ws,{type:'error',message:'Oda dolu (en fazla 8 oyuncu).'});ws.close();return;}
      player={id:randomUUID(),name:String(m.name||'Oyuncu').slice(0,12),ws,presence:null};
      room.set(player.id,player);
      send(ws,{type:'welcome',id:player.id,code});
      send(ws,{type:'snapshot',peers:peers(room,ws)});
      broadcast(room,{type:'peer-joined',peer:{peer:player.id,presence:{n:player.name}}},ws);
      return;
    }
    if(m.type==='presence' && player && room){
      player.presence=m.data && typeof m.data==='object' ? m.data : {};
      broadcast(room,{type:'presence',peer:player.id,data:player.presence},ws);
    }
  });
  ws.on('close',()=>{
    if(!player||!room)return;
    room.delete(player.id);
    broadcast(room,{type:'peer-left',peer:player.id});
    if(!room.size) rooms.delete(player.presence?.code);
    // Room key is recovered by identity if no players remain.
    for(const [key,value] of rooms) if(value===room && !room.size) rooms.delete(key);
  });
});
http.listen(PORT,'0.0.0.0',()=>console.log(`Son Kayıt room server listening on ${PORT}`));
