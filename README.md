# Undangan Pernikahan Digital — Rizki & Mita

Undangan pernikahan digital khusus mobile dengan animasi 3D, peta lokasi Google Maps embed (tanpa API key), dan RSVP otomatis berbasis Google Sheets (Google Apps Script).

---

## Panduan Hosting Gratis di GitHub Pages

### 1. Musik Latar Sudah Terpasang

Lagu latar MP3 sudah terpasang di `public/assets/aistudio/onlynightime_0b14f054.mp3` dan otomatis diputar saat tamu menekan **Buka Undangan**. Untuk mengganti lagu di kemudian hari, cukup ubah properti `music.url` di `src/config/weddingConfig.ts`.

### 2. Hubungkan RSVP Google Sheets (Google Apps Script)

1. Buka Google Sheets baru → menu **Ekstensi → Apps Script**.
2. Salin seluruh isi file `google-apps-script/Code.gs` ke editor Apps Script.
3. Klik **Terapkan (Deploy) → Deployment baru → Aplikasi web** (*Jalankan sebagai*: **Saya**, *Yang memiliki akses*: **Siapa saja**).
4. Salin URL `/exec` lalu tempelkan ke `appsScriptApiUrl` di `src/config/weddingConfig.ts` (atau simpan sebagai GitHub Secret `VITE_APPS_SCRIPT_API_URL`).

### 3. Push ke GitHub & Aktifkan GitHub Pages

```bash
git add .
git commit -m "Update undangan Rizki & Mita"
git push origin main
```

Di repository GitHub → **Settings → Pages → Source: GitHub Actions**, lalu tunggu workflow **Deploy Undangan ke GitHub Pages** berwarna hijau.

### 4. Kirim Link dengan Nama Tamu

Tambahkan `?to=Nama+Tamu` di akhir URL:

```text
https://rii92.github.io/rizki-dan-mita/?to=Bapak+Ahmad+dan+Keluarga
```
