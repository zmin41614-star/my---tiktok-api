const { WebcastPushConnection } = require('tiktok-live-connector');
const WebSocket = require('ws');

// အွန်လိုင်း Hosting က ပေးမည့် Port နံပါတ်ကို ဖတ်ခြင်း
const PORT = process.env.PORT || 3000;
const wss = new WebSocket.Server({ port: PORT });

console.log(`TikTok Private Server is running on port ${PORT}`);

wss.on('connection', (ws, req) => {
    // Link ထဲကနေ မြန်မာ Username ကို ဖတ်ယူခြင်း
    const urlParams = new URLSearchParams(req.url.split('?'));
    const tiktokUsername = urlParams.get('room');

    if (!tiktokUsername) {
        ws.send(JSON.stringify({ type: 'error', message: 'Username missing' }));
        ws.close();
        return;
    }

    console.log(`Connecting to TikTok Live: ${tiktokUsername}`);
    let tiktokConnect = new WebcastPushConnection(tiktokUsername);

    tiktokConnect.connect().then(state => {
        console.log(`Successfully connected to ${tiktokUsername}`);
    }).catch(err => {
        console.error('Failed to connect', err);
    });
    // TikTok မှ Chat ဝင်လာလျှင် ဂမ်းဆီသို့ တန်းပို့ပေးခြင်း
    tiktokConnect.on('chat', data => {
        ws.send(JSON.stringify({
            type: 'chat',
            userId: data.userId,
            nickname: data.nickname,
            profilePicUrl: data.profilePictureUrl
        }));
    });

    // TikTok မှ Gift ရလျှင် ဂမ်းဆီသို့ တန်းပို့ပေးခြင်း
    tiktokConnect.on('gift', data => {
        ws.send(JSON.stringify({
            type: 'gift',
            userId: data.userId,
            nickname: data.nickname,
            diamondCount: data.diamondCount,
            profilePicUrl: data.profilePictureUrl
        }));
    });
    ws.on('close', () => {
        tiktokConnect.disconnect();
        console.log('Client disconnected');
    });
});
