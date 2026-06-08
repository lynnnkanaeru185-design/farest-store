function storeHeader({ bordered = true } = {}) {
    const middle = bordered
        ? '│ 𝐅𝐀𝐑𝐄𝐒𝐓 𝐒𝐓𝐎𝐑𝐄'
        : '𝐅𝐀𝐑𝐄𝐒𝐓 𝐒𝐓𝐎𝐑𝐄';
    return `╭─ ⚡ ─╮\n${middle}\n╰─ 🛒 ─╯`;
}

const STORE_TAGLINE = '"quiet service, trusted process."';

function formatBox(lines) {
    const content = lines.map(l => `│ ${l}`).join('\n');
    return `╭──────────────╮\n${content}\n╰──────────────╯`;
}

function buildStoreMessage(body) {
    return `${storeHeader()}\n\n${body}\n\n${STORE_TAGLINE}`;
}

function extractMessageText(messageContent) {
    if (messageContent.conversation) {
        return messageContent.conversation;
    }
    if (messageContent.extendedTextMessage?.text) {
        return messageContent.extendedTextMessage.text;
    }
    return '';
}

async function sendReply(sock, jid, text, mentions) {
    await sock.sendMessage(jid, { text, mentions });
}

module.exports = {
    storeHeader,
    STORE_TAGLINE,
    formatBox,
    buildStoreMessage,
    extractMessageText,
    sendReply,
};
