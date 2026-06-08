# Farest Bot - WhatsApp Bot for FOREST STORE

WhatsApp bot otomatis untuk grup 𝐅𝐀𝐑𝐄𝐒𝐓 𝐒𝐓𝐎𝐑𝐄 🛒

## Fitur

- **Welcome Message**: Otomatis menyambut member baru yang masuk grup
- **List Produk**: Menampilkan semua produk yang tersedia dengan ketik `list`
- **Detail Produk**: Menampilkan detail dan harga produk dengan mengetik nama produk (contoh: `am`, `netflix`, dll)
- **Info Pembayaran**: Menampilkan informasi pembayaran dengan ketik `pay`

## Produk Tersedia

- am
- dm ganda
- dm ml
- ibis paint
- iqiyi
- meitu
- melolo
- netflix
- pay
- picsart
- remini
- roblox
- wink
- winkit

## Instalasi

1. Pastikan Node.js sudah terinstall (versi 14 atau lebih tinggi)
2. Install dependencies:

```bash
npm install
```

3. Copy `.env.example` ke `.env` dan isi konfigurasi:

```bash
cp .env.example .env
```

```env
GROUP_NAME="𝐅𝐀𝐑𝐄𝐒𝐓 𝐒𝐓𝐎𝐑𝐄 🛒"
GROUP_ID="6285730531240-1234567890@g.us"
BOT_NAME="Farest Bot"
OWNER_NUMBER="6285730531240"
PAYMENT_NUMBER="085730531240"
```

> **Catatan:** Jangan commit file `.env` ke repository. File `.env` sudah ada di `.gitignore`.

## Cara Mendapatkan Group ID

1. Jalankan bot terlebih dahulu tanpa mengisi groupId (biarkan kosong "")
2. Scan QR code yang muncul di terminal
3. Masuk ke grup target
4. Kirim pesan apapun di grup
5. Bot akan menampilkan Group ID di terminal (perlu ditambahkan log untuk ini)
6. Atau gunakan cara manual:
   - Forward pesan dari grup ke bot (nomor bot)
   - Group ID akan muncul di log

## Menjalankan Bot

```bash
npm start
```

1. Scan QR code yang muncul di terminal menggunakan WhatsApp
2. Bot akan otomatis connect dan siap digunakan
3. Pastikan bot sudah ditambahkan ke grup target

## Mengubah Harga Produk

Edit file `products.json` untuk mengubah harga dan deskripsi produk:

```json
{
  "netflix": {
    "name": "Netflix",
    "price": "Rp 35.000",
    "description": "Streaming Premium 1 Bulan"
  }
}
```

## Perintah Bot

- `list` - Menampilkan semua produk
- `am` / `netflix` / dll - Menampilkan detail produk
- `pay` - Menampilkan informasi pembayaran

## Catatan

- Bot hanya akan merespon pesan dari grup yang sudah dikonfigurasi di `config.json`
- Pastikan bot sudah ditambahkan sebagai admin di grup untuk bisa mendeteksi member baru
- Session login akan tersimpan di folder `auth_info`

## Troubleshooting

Jika bot tidak merespon:
1. Pastikan Group ID sudah benar di `config.json`
2. Pastikan bot sudah ditambahkan ke grup
3. Restart bot dengan menghapus folder `auth_info` dan scan ulang QR code

## Deploy ke Render.com (Bot 24/7)

Agar bot bisa berjalan 24/7 meskipun laptop mati, deploy ke Render.com:

### Prasyarat
- Install Git
- Buat akun Render di [render.com](https://render.com)
- Hubungkan akun GitHub/GitLab ke Render

### Langkah Deploy (via Web Dashboard)

1. Push code ke GitHub/GitLab:
```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/username/farest-bot.git
git push -u origin main
```

2. Login ke [render.com](https://render.com)

3. Klik **"New +"** → **"Web Service"**

4. Connect repository GitHub/GitLab kamu

5. Konfigurasi:
   - **Name**: farest-bot
   - **Region**: Singapore (atau terdekat)
   - **Branch**: main
   - **Runtime**: Node
   - **Build Command**: `npm install`
   - **Start Command**: `node bot.js`
   - **Instance Type**: Free

6. Klik **"Create Web Service"**

7. Tunggu deployment selesai

8. Klik **"Logs"** untuk melihat QR code

9. Scan QR code menggunakan WhatsApp

### Update Bot Setelah Deploy

Setiap kali mengubah kode:
```bash
git add .
git commit -m "Update"
git push
```

Render akan otomatis redeploy setiap ada push ke repository.

### Catatan Penting
- Bot akan berjalan 24/7 di Render
- Free tier Render akan sleep jika tidak ada aktivitas dalam 15 menit (bot akan auto-reconnect)
- Untuk menghindari sleep, upgrade ke paid tier (Starter $7/bulan)
- Render lebih mudah digunakan daripada Heroku (tidak perlu CLI)

## Support

Untuk bantuan, hubungi: 085730531240
