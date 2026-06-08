require('dotenv').config();
const { makeWASocket, useMultiFileAuthState, DisconnectReason } = require('@whiskeysockets/baileys');
const pino = require('pino');
const qrcode = require('qrcode-terminal');
const fs = require('fs');
const configFile = require('./config.json');
const products = require('./products.json');

const logger = pino({ level: 'silent' });

// Load config from environment variables with fallback to config.json
const config = {
    groupName: process.env.GROUP_NAME || configFile.groupName,
    groupId: process.env.GROUP_ID || configFile.groupId,
    botName: process.env.BOT_NAME || configFile.botName,
    ownerNumber: process.env.OWNER_NUMBER || configFile.ownerNumber,
    paymentNumber: process.env.PAYMENT_NUMBER || configFile.paymentNumber,
};

const MAX_RECONNECT_ATTEMPTS = 10;
const MAX_MESSAGE_LENGTH = 200;
let reconnectAttempts = 0;

async function startBot() {
    const { state, saveCreds } = await useMultiFileAuthState('auth_info');
    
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
            const shouldReconnect = lastDisconnect.error?.output?.statusCode !== DisconnectReason.loggedOut;
            console.log('Connection closed. Reconnecting...', shouldReconnect);
            if (shouldReconnect) {
                if (reconnectAttempts >= MAX_RECONNECT_ATTEMPTS) {
                    console.error(`Max reconnect attempts (${MAX_RECONNECT_ATTEMPTS}) reached. Exiting.`);
                    process.exit(1);
                }
                const delay = Math.min(1000 * Math.pow(2, reconnectAttempts), 60000);
                reconnectAttempts++;
                console.log(`Reconnecting in ${delay / 1000}s (attempt ${reconnectAttempts}/${MAX_RECONNECT_ATTEMPTS})...`);
                setTimeout(() => startBot(), delay);
            }
        } else if (connection === 'open') {
            console.log('Bot connected successfully!');
            reconnectAttempts = 0;
        }
    });

    sock.ev.on('creds.update', saveCreds);

    sock.ev.on('messages.upsert', async ({ messages, type }) => {
        if (type !== 'notify') return;

        for (const msg of messages) {
            if (!msg.message) continue;

            const messageContent = msg.message;
            const remoteJid = msg.key.remoteJid;
            const pushName = msg.pushName || 'User';
            const fromMe = msg.key.fromMe;

            // Get sender phone number for tagging
            const senderJid = msg.key.participant || remoteJid;
            const senderNumber = senderJid.split('@')[0];

            // Only process messages from the configured group
            if (!config.groupId || remoteJid !== config.groupId) {
                continue;
            }

            // Handle new group members (welcome message)
            if (messageContent.protocolMessage?.type === 0) {
                const newMemberJid = messageContent.protocolMessage.key.participant;
                if (newMemberJid) {
                    const newMemberNumber = newMemberJid.split('@')[0];
                    const welcomeMessage = `hi selamat datang di 𝐅𝐀𝐑𝐄𝐒𝐓 𝐒𝐓𝐎𝐑𝐄 🛒 @${newMemberNumber} jika ingin mengetahui semua produk kami ketik "list"`;
                    
                    try {
                        await sock.sendMessage(remoteJid, {
                            text: welcomeMessage,
                            mentions: [newMemberJid]
                        });
                    } catch (err) {
                        console.error('Failed to send welcome message:', err.message);
                    }
                }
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
            if (text.length > MAX_MESSAGE_LENGTH) continue;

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

                try {
                    await sock.sendMessage(remoteJid, {
                        text: listMessage,
                        mentions: [senderJid]
                    });
                } catch (err) {
                    console.error('Failed to send list message:', err.message);
                }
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

                try {
                    await sock.sendMessage(remoteJid, {
                        text: payMessage,
                        mentions: [senderJid]
                    });
                } catch (err) {
                    console.error('Failed to send pay message:', err.message);
                }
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

                    try {
                        await sock.sendMessage(remoteJid, {
                            text: productMessage,
                            mentions: [senderJid]
                        });
                    } catch (err) {
                        console.error('Failed to send product message:', err.message);
                    }
                }
            }
        }
    });
}

startBot().catch(console.error);
