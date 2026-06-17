const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const WebSocket = require('ws'); 

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

const TIKTOOL_API_KEY = 'tk_47ef308b87139b825549e825e8b8c34d0c22f173219cf2f8';

io.on('connection', (socket) => {
    console.log('ဂိမ်းမျက်နှာပြင်နှင့် တန်းချိတ် API လမ်းကြောင်း ပွင့်ပါပြီ!');
    let tikToolWs = null;

    socket.on('join-live', (data) => {
        const username = typeof data === 'string' ? data.trim() : (data.username ? data.username.trim() : '');
        if (!username) return;

        if (tikToolWs) {
            try { tikToolWs.close(); } catch(e){}
        }

        const wsUrl = `wss://api.tik.tools?uniqueId=${username}&apiKey=${TIKTOOL_API_KEY}`;
        tikToolWs = new WebSocket(wsUrl);

        tikToolWs.on('open', () => {
            socket.emit('connect-status', { success: true, msg: 'TikTool WebSocket စနစ်သစ်ဖြင့် တန်းချိတ်မိပါပြီ ချစ်ဆုံး!' });
        });

        tikToolWs.on('message', (messageData) => {
            try {
                const event = JSON.parse(messageData);
                
                if (event.event === 'chat') {
                    io.emit('tiktok-action', { type: 'chat', text: (event.comment || '').toLowerCase().trim() });
                }
                if (event.event === 'like') {
                    io.emit('tiktok-action', { type: 'like', count: event.likeCount || 1 });
                }
                if (event.event === 'gift') {
                    io.emit('tiktok-action', { type: 'gift', name: event.giftName || '', cost: event.diamondCount || 1 });
                }
            } catch (e) {}
        });

        tikToolWs.on('error', () => {
            socket.emit('connect-status', { success: false, msg: 'ချိတ်ဆက်မှု တန့်နေပါသည်။ ိုက်ဗ်လွှင့်ပြီး ၁ မိနစ်စောင့်ကာ ပြန်နှိပ်ပါ ချစ်ဆုံး။' });
        });
    });

    socket.on('disconnect', () => {
        if (tikToolWs) { try { tikToolWs.close(); } catch(e){} }
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`TikTool High-Speed Server is running on port ${PORT}`));
