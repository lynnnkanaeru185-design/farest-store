const { makeWASocket, useMultiFileAuthState, DisconnectReason } = require('@whiskeysockets/baileys');
const pino = require('pino');
const qrcode = require('qrcode-terminal');
const fs = require('fs');
const config = require('./config.json');
const products = require('./products.json');
const {
    extractMessageText,
    buildListMessage,
    buildPayMessage,
    buildProductMessage,
    buildWelcomeMessage,
    findProduct,
    isFromConfiguredGroup,
    parseSenderNumber,
} = require('./helpers');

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
            const pushName = msg.pushName || 'User';
            const fromMe = msg.key.fromMe;

            // Get sender phone number for tagging
            const senderJid = msg.key.participant || remoteJid;
            const senderNumber = parseSenderNumber(senderJid);

            // Handle new group members (welcome message)
            if (messageContent.protocolMessage?.type === 0) {
                const newMemberJid = messageContent.protocolMessage.key.participant;
                if (newMemberJid) {
                    const newMemberNumber = parseSenderNumber(newMemberJid);
                    const welcomeMessage = buildWelcomeMessage(newMemberNumber);
                    
                    await sock.sendMessage(remoteJid, {
                        text: welcomeMessage,
                        mentions: [newMemberJid]
                    });
                }
                continue;
            }

            // Only process messages from the configured group
            if (!isFromConfiguredGroup(remoteJid, config.groupId)) {
                continue;
            }

            // Get message text
            let text = extractMessageText(messageContent);

            if (!text || fromMe) continue;

            text = text.toLowerCase().trim();

            // Handle "list" command
            if (text === 'list') {
                const listMessage = buildListMessage(products);

                await sock.sendMessage(remoteJid, {
                    text: listMessage,
                    mentions: [senderJid]
                });
            }
            // Handle "pay" command
            else if (text === 'pay') {
                const payMessage = buildPayMessage(config.paymentNumber);

                await sock.sendMessage(remoteJid, {
                    text: payMessage,
                    mentions: [senderJid]
                });
            }
            // Handle product inquiries
            else {
                const result = findProduct(text, products);
                if (result) {
                    const productMessage = buildProductMessage(result.product);

                    await sock.sendMessage(remoteJid, {
                        text: productMessage,
                        mentions: [senderJid]
                    });
                }
            }
        }
    });
}

startBot().catch(console.error);
