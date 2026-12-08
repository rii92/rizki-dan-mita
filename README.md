# Undangan Pernikahan Digital — Mita & Rizki

Undangan pernikahan digital khusus mobile dengan animasi 3D, peta lokasi interaktif Google Maps, dan RSVP otomatis berbasis Google Sheets (Google Apps Script).

---

## Panduan Hosting Gratis di GitHub Pages

Repository ini sudah dilengkapi konfigurasi Vite subpath dan workflow otomatis (`.github/workflows/deploy.yml`) agar langsung berjalan di GitHub Pages tanpa error gambar atau aset.

### 1. Siapkan Konfigurasi Sebelum Push

Buka file `src/config/weddingConfig.ts`, lalu sesuaikan:

1. **Database RSVP (Google Apps Script)**:
   - Buka Google Sheets baru → menu **Ekstensi → Apps Script**.
   - Salin seluruh isi file `google-apps-script/Code.gs` ke editor Apps Script.
   - Klik **Terapkan (Deploy) → Deployment baru → Aplikasi web**:
     - *Jalankan sebagai*: **Saya (Me)**
     - *Yang memiliki akses*: **Siapa saja (Anyone)**
   - Salin URL Web App berakhiran `/exec`, lalu tempelkan ke `appsScriptApiUrl` di `src/config/weddingConfig.ts` (atau simpan sebagai GitHub Secret `VITE_APPS_SCRIPT_API_URL` pada Langkah 3).
2. **Musik Latar MP3 (Opsional)**:
   - Letakkan file audio di `public/audio/wedding-music.mp3`.
   - Isi `music.url: 'audio/wedding-music.mp3'` di `src/config/weddingConfig.ts`.
   - Jika dikosongkan, undangan otomatis memutar instrumen harpa bawaan.
3. **Nomor Rekening Tanda Kasih**:
   - Ubah data pada bagian `giftAccounts` di `src/config/weddingConfig.ts`.

### 2. Upload / Push Repository ke GitHub

Buat repository baru di GitHub (misalnya `undangan-mita-rizki`, set ke **Public** agar GitHub Pages gratis), lalu jalankan di terminal folder proyek:

```bash
git init
git add .
git commit -m "Deploy undangan pernikahan Mita & Rizki"
git branch -M main
git remote add origin https://github.com/USERNAME_ANDA/undangan-mita-rizki.git
git push -u origin main
```

### 3. Tambahkan API Key di GitHub Secrets (Untuk Peta & RSVP)

Di halaman repository GitHub Anda:
1. Buka tab **Settings → Secrets and variables → Actions**.
2. Klik **New repository secret**, lalu tambahkan:
   - `VITE_GOOGLE_MAPS_API_KEY`: API key Google Maps Platform Anda *(aktifkan Maps JavaScript API, Places API (New), dan Routes API di Google Cloud Console, lalu batasi HTTP referrer ke `https://USERNAME_ANDA.github.io/*`)*.
   - `VITE_APPS_SCRIPT_API_URL` *(opsional jika tidak di-hardcode di `weddingConfig.ts`)*: URL `/exec` dari Google Apps Script Anda.

### 4. Aktifkan GitHub Pages

1. Buka tab **Settings → Pages** di repository GitHub Anda.
2. Pada bagian **Build and deployment → Source**, pilih **GitHub Actions**.
3. Buka tab **Actions** → pilih workflow **Deploy Undangan ke GitHub Pages** → klik **Run workflow** (atau lakukan push ulang ke branch `main`).
4. Tunggu sekitar 1–2 menit hingga status berwarna hijau, lalu buka link undangan Anda di:
   `https://USERNAME_ANDA.github.io/undangan-mita-rizki/`

### 5. Cara Mengirim Link Personal ke Tamu

Tambahkan parameter `?to=Nama+Tamu` di akhir URL agar nama tamu otomatis tampil di sampul undangan dan terisi di formulir RSVP:

```text
https://USERNAME_ANDA.github.io/undangan-mita-rizki/?to=Bapak+Ahmad+dan+Keluarga
```
