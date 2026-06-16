const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const { TikTokLive } = require('tiktok-live-api');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

// ချစ်ဆုံး၏ ကိုယ်ပိုင် ဉာဏ်ဆန်း TikTool API Key
const TIKTOOL_API_KEY = 'tk_47ef308b87139b825549e825e8b8c34d0c22f173219cf2f8';

io.on('connection', (socket) => {
    console.log('ဂိမ်းမျက်နှာပြင်နှင့် တန်းချိတ် API လမ်းကြောင်း ပွင့်ပါပြီ!');
    let tiktokClient = null;

    socket.on('join-live', (data) => {
        const username = typeof data === 'string' ? data.trim() : (data.username ? data.username.trim() : '');
        if (!username) return;

        if (tiktokClient) {
            try { tiktokClient.disconnect(); } catch(e){}
        }

        tiktokClient = new TikTokLive(username, { apiKey: TIKTOOL_API_KEY });
        tiktokClient.connect();

        socket.emit('connect-status', { success: true, msg: 'TikTool စနစ်သစ်ဖြင့် တန်းချိတ်မိပါပြီ ချစ်ဆုံး!' });

        tiktokClient.on('chat', (event) => {
            const msg = event.comment || (event.data && event.data.comment) || '';
            io.emit('tiktok-action', { type: 'chat', text: msg.toLowerCase().trim() });
        });

        tiktokClient.on('like', (event) => {
            const count = event.likeCount || 1;
            io.emit('tiktok-action', { type: 'like', count: count });
        });

        tiktokClient.on('gift', (event) => {
            const giftName = event.giftName || '';
            const diamondCost = event.diamondCount || 1;
            io.emit('tiktok-action', { type: 'gift', name: giftName, cost: diamondCost });
        });
    });

    socket.on('disconnect', () => {
        if (tiktokClient) { try { tiktokClient.disconnect(); } catch(e){} }
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`TikTool Server is perfectly running on port ${PORT}`));
