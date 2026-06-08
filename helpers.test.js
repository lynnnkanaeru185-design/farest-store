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

const products = require('./products.json');

// --------------- extractMessageText ---------------
describe('extractMessageText', () => {
    it('returns conversation text when present', () => {
        const msg = { conversation: 'hello' };
        expect(extractMessageText(msg)).toBe('hello');
    });

    it('returns extendedTextMessage text when present', () => {
        const msg = { extendedTextMessage: { text: 'world' } };
        expect(extractMessageText(msg)).toBe('world');
    });

    it('prefers conversation over extendedTextMessage', () => {
        const msg = { conversation: 'first', extendedTextMessage: { text: 'second' } };
        expect(extractMessageText(msg)).toBe('first');
    });

    it('returns empty string for null/undefined input', () => {
        expect(extractMessageText(null)).toBe('');
        expect(extractMessageText(undefined)).toBe('');
    });

    it('returns empty string when no text fields exist', () => {
        expect(extractMessageText({})).toBe('');
        expect(extractMessageText({ imageMessage: {} })).toBe('');
    });

    it('returns empty string when extendedTextMessage has no text', () => {
        expect(extractMessageText({ extendedTextMessage: {} })).toBe('');
    });
});

// --------------- buildListMessage ---------------
describe('buildListMessage', () => {
    it('includes every product key', () => {
        const msg = buildListMessage(products);
        for (const key of Object.keys(products)) {
            expect(msg).toContain(key);
        }
    });

    it('contains the store header', () => {
        const msg = buildListMessage(products);
        expect(msg).toContain('𝐅𝐀𝐑𝐄𝐒𝐓 𝐒𝐓𝐎𝐑𝐄');
    });

    it('contains payment instruction', () => {
        const msg = buildListMessage(products);
        expect(msg).toContain('ketik "pay" untuk pembayaran');
    });

    it('works with an empty product map', () => {
        const msg = buildListMessage({});
        expect(msg).toContain('𝐅𝐀𝐑𝐄𝐒𝐓 𝐒𝐓𝐎𝐑𝐄');
        expect(msg).not.toContain('┃ ◦');
    });

    it('formats each product line with the bullet prefix', () => {
        const msg = buildListMessage({ foo: {} });
        expect(msg).toContain('┃ ◦ foo');
    });
});

// --------------- buildPayMessage ---------------
describe('buildPayMessage', () => {
    it('includes the payment number', () => {
        const msg = buildPayMessage('085730531240');
        expect(msg).toContain('085730531240');
    });

    it('includes ALL E-WALLET label', () => {
        const msg = buildPayMessage('000');
        expect(msg).toContain('ALL E-WALLET');
    });

    it('includes the store header', () => {
        const msg = buildPayMessage('000');
        expect(msg).toContain('𝐅𝐀𝐑𝐄𝐒𝐓 𝐒𝐓𝐎𝐑𝐄');
    });

    it('includes the tagline', () => {
        const msg = buildPayMessage('000');
        expect(msg).toContain('quiet service, trusted process.');
    });
});

// --------------- buildProductMessage ---------------
describe('buildProductMessage', () => {
    const sampleProduct = { name: 'Netflix', price: 'Rp 35.000', description: 'Streaming Premium 1 Bulan' };

    it('includes product name, price, and description', () => {
        const msg = buildProductMessage(sampleProduct);
        expect(msg).toContain('Netflix');
        expect(msg).toContain('Rp 35.000');
        expect(msg).toContain('Streaming Premium 1 Bulan');
    });

    it('includes order instruction', () => {
        const msg = buildProductMessage(sampleProduct);
        expect(msg).toContain('ketik "pay" untuk pembayaran');
    });

    it('returns null for null input', () => {
        expect(buildProductMessage(null)).toBeNull();
    });

    it('returns null for undefined input', () => {
        expect(buildProductMessage(undefined)).toBeNull();
    });

    it('includes the store header', () => {
        const msg = buildProductMessage(sampleProduct);
        expect(msg).toContain('𝐅𝐀𝐑𝐄𝐒𝐓 𝐒𝐓𝐎𝐑𝐄');
    });
});

// --------------- buildWelcomeMessage ---------------
describe('buildWelcomeMessage', () => {
    it('mentions the member number', () => {
        const msg = buildWelcomeMessage('6281234567890');
        expect(msg).toContain('@6281234567890');
    });

    it('includes store name', () => {
        const msg = buildWelcomeMessage('000');
        expect(msg).toContain('𝐅𝐀𝐑𝐄𝐒𝐓 𝐒𝐓𝐎𝐑𝐄');
    });

    it('tells the user to type list', () => {
        const msg = buildWelcomeMessage('000');
        expect(msg).toContain('ketik "list"');
    });
});

// --------------- findProduct ---------------
describe('findProduct', () => {
    it('finds a product by exact key', () => {
        const result = findProduct('netflix', products);
        expect(result).not.toBeNull();
        expect(result.key).toBe('netflix');
        expect(result.product.name).toBe('Netflix');
    });

    it('is case-insensitive', () => {
        const result = findProduct('NETFLIX', products);
        expect(result).not.toBeNull();
        expect(result.key).toBe('netflix');
    });

    it('handles mixed case', () => {
        const result = findProduct('Netflix', products);
        expect(result).not.toBeNull();
    });

    it('returns null for unknown product', () => {
        expect(findProduct('nonexistent', products)).toBeNull();
    });

    it('returns null for empty string', () => {
        expect(findProduct('', products)).toBeNull();
    });

    it('finds multi-word product keys', () => {
        const result = findProduct('dm ganda', products);
        expect(result).not.toBeNull();
        expect(result.product.name).toBe('DM Ganda');
    });

    it('finds multi-word product keys case-insensitively', () => {
        const result = findProduct('DM GANDA', products);
        expect(result).not.toBeNull();
    });

    it('returns null when products map is empty', () => {
        expect(findProduct('netflix', {})).toBeNull();
    });
});

// --------------- isFromConfiguredGroup ---------------
describe('isFromConfiguredGroup', () => {
    const groupId = '6285730531240-1234567890@g.us';

    it('returns true when remoteJid matches groupId', () => {
        expect(isFromConfiguredGroup(groupId, groupId)).toBe(true);
    });

    it('returns false when remoteJid does not match', () => {
        expect(isFromConfiguredGroup('other@g.us', groupId)).toBe(false);
    });

    it('returns false when groupId is empty string', () => {
        expect(isFromConfiguredGroup(groupId, '')).toBe(false);
    });

    it('returns false when groupId is null', () => {
        expect(isFromConfiguredGroup(groupId, null)).toBe(false);
    });

    it('returns false when groupId is undefined', () => {
        expect(isFromConfiguredGroup(groupId, undefined)).toBe(false);
    });
});

// --------------- parseSenderNumber ---------------
describe('parseSenderNumber', () => {
    it('extracts number before @', () => {
        expect(parseSenderNumber('6281234567890@s.whatsapp.net')).toBe('6281234567890');
    });

    it('handles group JID format', () => {
        expect(parseSenderNumber('6281234567890@g.us')).toBe('6281234567890');
    });

    it('returns empty string for null', () => {
        expect(parseSenderNumber(null)).toBe('');
    });

    it('returns empty string for undefined', () => {
        expect(parseSenderNumber(undefined)).toBe('');
    });

    it('returns the full string when no @ is present', () => {
        expect(parseSenderNumber('noatsign')).toBe('noatsign');
    });
});
