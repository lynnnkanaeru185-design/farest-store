const { storeHeader, STORE_TAGLINE, formatBox, buildStoreMessage, sendReply } = require('./utils');

async function handleList(sock, jid, senderJid, products) {
    const productList = Object.keys(products).map(p => `┃ ◦ ${p}`).join('\n');
    const message = `${storeHeader({ bordered: false })}
minimal • elegant • trusted

╭━━━━━━━━━━━━━━━━╮
${productList}
╰━━━━━━━━━━━━━━━━╯

┌〔 📌 notes 〕
│ ✦ all trx send ke grup
│ ✦ ketik "pay" untuk pembayaran
└────────────────

\u3000${STORE_TAGLINE}`;

    await sendReply(sock, jid, message, [senderJid]);
}

async function handlePay(sock, jid, senderJid, config) {
    const box = formatBox([
        '✦ ALL E-WALLET',
        `✦ ${config.paymentNumber}`,
    ]);
    const footer = `┌〔 ⚡ trusted store 〕
│ safe transaction
│ premium service
└────────────────
sorry gada qr guys huhu T _ T`;

    const message = buildStoreMessage(`${box}\n\n${footer}`);
    await sendReply(sock, jid, message, [senderJid]);
}

async function handleProduct(sock, jid, senderJid, product) {
    const box = formatBox([
        `✦ ${product.name}`,
        `✦ ${product.price}`,
        `✦ ${product.description}`,
    ]);
    const footer = `┌〔 📌 order 〕
│ ketik "pay" untuk pembayaran
└────────────────`;

    const message = buildStoreMessage(`${box}\n\n${footer}`);
    await sendReply(sock, jid, message, [senderJid]);
}

module.exports = { handleList, handlePay, handleProduct };
