const { makeWASocket, useMultiFileAuthState, DisconnectReason } = require('@whiskeysockets/baileys');
const pino = require('pino');
const qrcode = require('qrcode-terminal');
const fs = require('fs');
const path = require('path');

const logger = pino({ level: 'silent' });

function loadJsonFile(filePath) {
    const fullPath = path.resolve(__dirname, filePath);
    if (!fs.existsSync(fullPath)) {
        throw new Error(`Required file not found: ${fullPath}`);
    }
    try {
        const raw = fs.readFileSync(fullPath, 'utf-8');
        return JSON.parse(raw);
    } catch (err) {
        throw new Error(`Failed to parse ${filePath}: ${err.message}`);
    }
}

const config = loadJsonFile('./config.json');
const products = loadJsonFile('./products.json');

async function sendMessageSafe(sock, jid, content) {
    try {
        await sock.sendMessage(jid, content);
    } catch (err) {
        console.error(`[ERROR] Failed to send message to ${jid}:`, err.message);
    }
}

async function startBot() {
    let state, saveCreds;
    try {
        ({ state, saveCreds } = await useMultiFileAuthState('auth_info'));
    } catch (err) {
        throw new Error(`Failed to load auth state: ${err.message}`);
    }

    const sock = makeWASocket({
        auth: state,
        printQRInTerminal: true,
        logger,
        browser: ['Farest Bot', 'Chrome', '1.0.0']
    });

    sock.ev.on('connection.update', (update) => {
        const { connection, lastDisconnect, qr } = update;
        
        if (qr) {
            qrcode.generate(qr, { small: true });
            console.log('Scan QR code untuk login bot WhatsApp');
        }
        
        if (connection === 'close') {
            const statusCode = lastDisconnect?.error?.output?.statusCode;
            const shouldReconnect = statusCode !== DisconnectReason.loggedOut;
            console.log(`Connection closed (status: ${statusCode}). Reconnecting: ${shouldReconnect}`);
            if (shouldReconnect) {
                startBot().catch((err) => {
                    console.error('[FATAL] Reconnection failed:', err.message);
                    process.exit(1);
                });
            } else {
                console.log('Bot logged out. Exiting.');
                process.exit(0);
            }
        } else if (connection === 'open') {
            console.log('Bot connected successfully!');
        }
    });

    sock.ev.on('creds.update', async () => {
        try {
            await saveCreds();
        } catch (err) {
            console.error('[ERROR] Failed to save credentials:', err.message);
        }
    });

    sock.ev.on('messages.upsert', async ({ messages, type }) => {
        if (type !== 'notify') return;

        for (const msg of messages) {
            try {
                if (!msg.message) continue;

                const messageContent = msg.message;
                const remoteJid = msg.key.remoteJid;
                const pushName = msg.pushName || 'User';
                const fromMe = msg.key.fromMe;

                // Get sender phone number for tagging
                const senderJid = msg.key.participant || remoteJid;
                const senderNumber = senderJid.split('@')[0];

                // Handle new group members (welcome message)
                if (messageContent.protocolMessage?.type === 0) {
                    const newMemberJid = messageContent.protocolMessage.key.participant;
                    if (newMemberJid) {
                        const newMemberNumber = newMemberJid.split('@')[0];
                        const welcomeMessage = `hi selamat datang di 𝐅𝐀𝐑𝐄𝐒𝐓 𝐒𝐓𝐎𝐑𝐄 🛒 @${newMemberNumber} jika ingin mengetahui semua produk kami ketik "list"`;
                        
                        await sendMessageSafe(sock, remoteJid, {
                            text: welcomeMessage,
                            mentions: [newMemberJid]
                        });
                    }
                    continue;
                }

                // Only process messages from the configured group
                if (!config.groupId || remoteJid !== config.groupId) {
                    continue;
                }

                // Get message text
                let text = '';
                if (messageContent.conversation) {
                    text = messageContent.conversation;
                } else if (messageContent.extendedTextMessage?.text) {
                    text = messageContent.extendedTextMessage.text;
                }

                if (!text || fromMe) continue;

                text = text.toLowerCase().trim();

                // Handle "list" command
                if (text === 'list') {
                    const productList = Object.keys(products).map(p => `┃ ◦ ${p}`).join('\n');
                    const listMessage = `╭─ ⚡ ─╮
𝐅𝐀𝐑𝐄𝐒𝐓 𝐒𝐓𝐎𝐑𝐄
╰─ 🛒 ─╯
minimal • elegant • trusted

╭━━━━━━━━━━━━━━━━╮
${productList}
╰━━━━━━━━━━━━━━━━╯

┌〔 📌 notes 〕
│ ✦ all trx send ke grup
│ ✦ ketik "pay" untuk pembayaran
└────────────────

　"quiet service, trusted process."`;

                    await sendMessageSafe(sock, remoteJid, {
                        text: listMessage,
                        mentions: [senderJid]
                    });
                }
                // Handle "pay" command
                else if (text === 'pay') {
                    const payMessage = `╭─ ⚡ ─╮
│ 𝐅𝐀𝐑𝐄𝐒𝐓 𝐒𝐓𝐎𝐑𝐄
╰─ 🛒 ─╯

╭──────────────╮
│ ✦ ALL E-WALLET
│ ✦ ${config.paymentNumber}
╰──────────────╯

┌〔 ⚡ trusted store 〕
│ safe transaction
│ premium service
└────────────────
sorry gada qr guys huhu T _ T
"quiet service, trusted process."`;

                    await sendMessageSafe(sock, remoteJid, {
                        text: payMessage,
                        mentions: [senderJid]
                    });
                }
                // Handle product inquiries
                else {
                    const productKey = Object.keys(products).find(key => key.toLowerCase() === text);
                    if (productKey) {
                        const product = products[productKey];
                        const productMessage = `╭─ ⚡ ─╮
│ 𝐅𝐀𝐑𝐄𝐒𝐓 𝐒𝐓𝐎𝐑𝐄
╰─ 🛒 ─╯

╭──────────────╮
│ ✦ ${product.name}
│ ✦ ${product.price}
│ ✦ ${product.description}
╰──────────────╯

┌〔 📌 order 〕
│ ketik "pay" untuk pembayaran
└────────────────

"quiet service, trusted process."`;

                        await sendMessageSafe(sock, remoteJid, {
                            text: productMessage,
                            mentions: [senderJid]
                        });
                    }
                }
            } catch (err) {
                console.error('[ERROR] Failed to process message:', err.message);
            }
        }
    });
}

startBot().catch((err) => {
    console.error('[FATAL] Bot failed to start:', err.message);
    process.exit(1);
});
