const { makeWASocket, useMultiFileAuthState, DisconnectReason } = require('@whiskeysockets/baileys');
const pino = require('pino');
const qrcode = require('qrcode-terminal');
const config = require('./config.json');
const products = require('./products.json');
const { extractMessageText, sendReply } = require('./utils');
const { handleList, handlePay, handleProduct } = require('./commands');

const logger = pino({ level: 'silent' });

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
                startBot();
            }
        } else if (connection === 'open') {
            console.log('Bot connected successfully!');
        }
    });

    sock.ev.on('creds.update', saveCreds);

    sock.ev.on('messages.upsert', async ({ messages, type }) => {
        if (type !== 'notify') return;

        for (const msg of messages) {
            if (!msg.message) continue;

            const messageContent = msg.message;
            const remoteJid = msg.key.remoteJid;
            const fromMe = msg.key.fromMe;

            const senderJid = msg.key.participant || remoteJid;

            // Handle new group members (welcome message)
            if (messageContent.protocolMessage?.type === 0) {
                const newMemberJid = messageContent.protocolMessage.key.participant;
                if (newMemberJid) {
                    const newMemberNumber = newMemberJid.split('@')[0];
                    const welcomeMessage = `hi selamat datang di 𝐅𝐀𝐑𝐄𝐒𝐓 𝐒𝐓𝐎𝐑𝐄 🛒 @${newMemberNumber} jika ingin mengetahui semua produk kami ketik "list"`;
                    await sendReply(sock, remoteJid, welcomeMessage, [newMemberJid]);
                }
                continue;
            }

            if (!config.groupId || remoteJid !== config.groupId) {
                continue;
            }

            const text = extractMessageText(messageContent);
            if (!text || fromMe) continue;

            const command = text.toLowerCase().trim();

            if (command === 'list') {
                await handleList(sock, remoteJid, senderJid, products);
            } else if (command === 'pay') {
                await handlePay(sock, remoteJid, senderJid, config);
            } else {
                const productKey = Object.keys(products).find(key => key.toLowerCase() === command);
                if (productKey) {
                    await handleProduct(sock, remoteJid, senderJid, products[productKey]);
                }
            }
        }
    });
}

startBot().catch(console.error);
