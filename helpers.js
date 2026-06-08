const products = require('./products.json');
const config = require('./config.json');

/**
 * Extract text content from a WhatsApp message object.
 * Returns the text string, or empty string if none found.
 */
function extractMessageText(messageContent) {
    if (!messageContent) return '';
    if (messageContent.conversation) {
        return messageContent.conversation;
    }
    if (messageContent.extendedTextMessage && messageContent.extendedTextMessage.text) {
        return messageContent.extendedTextMessage.text;
    }
    return '';
}

/**
 * Build the formatted product list message.
 */
function buildListMessage(productsData) {
    const productList = Object.keys(productsData).map(p => `┃ ◦ ${p}`).join('\n');
    return `╭─ ⚡ ─╮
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
}

/**
 * Build the payment information message.
 */
function buildPayMessage(paymentNumber) {
    return `╭─ ⚡ ─╮
│ 𝐅𝐀𝐑𝐄𝐒𝐓 𝐒𝐓𝐎𝐑𝐄
╰─ 🛒 ─╯

╭──────────────╮
│ ✦ ALL E-WALLET
│ ✦ ${paymentNumber}
╰──────────────╯

┌〔 ⚡ trusted store 〕
│ safe transaction
│ premium service
└────────────────
sorry gada qr guys huhu T _ T
"quiet service, trusted process."`;
}

/**
 * Build a product detail message for a given product object.
 */
function buildProductMessage(product) {
    if (!product) return null;
    return `╭─ ⚡ ─╮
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
}

/**
 * Build a welcome message for a new group member.
 */
function buildWelcomeMessage(memberNumber) {
    return `hi selamat datang di 𝐅𝐀𝐑𝐄𝐒𝐓 𝐒𝐓𝐎𝐑𝐄 🛒 @${memberNumber} jika ingin mengetahui semua produk kami ketik "list"`;
}

/**
 * Look up a product by name (case-insensitive).
 * Returns { key, product } or null if not found.
 */
function findProduct(text, productsData) {
    const productKey = Object.keys(productsData).find(
        key => key.toLowerCase() === text.toLowerCase()
    );
    if (!productKey) return null;
    return { key: productKey, product: productsData[productKey] };
}

/**
 * Check whether a message is from the configured group.
 */
function isFromConfiguredGroup(remoteJid, groupId) {
    if (!groupId) return false;
    return remoteJid === groupId;
}

/**
 * Parse the sender number from a JID string (e.g. "6285730531240@s.whatsapp.net").
 */
function parseSenderNumber(jid) {
    if (!jid) return '';
    return jid.split('@')[0];
}

module.exports = {
    extractMessageText,
    buildListMessage,
    buildPayMessage,
    buildProductMessage,
    buildWelcomeMessage,
    findProduct,
    isFromConfiguredGroup,
    parseSenderNumber,
};
