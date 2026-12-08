/**
 * Google Apps Script — Database RSVP & Buku Ucapan Pernikahan
 *
 * Cara Deploy:
 * 1. Buka Google Sheets baru (atau yang sudah ada).
 * 2. Klik menu: Ekstensi (Extensions) -> Apps Script.
 * 3. Hapus kode default, lalu tempel seluruh kode ini.
 * 4. Klik "Terapkan" (Deploy) -> "Deployment baru" (New deployment).
 * 5. Pilih jenis "Aplikasi web" (Web app):
 *    - Jalankan sebagai (Execute as): Saya (Me)
 *    - Yang memiliki akses (Who has access): Siapa saja (Anyone)
 * 6. Klik "Terapkan", izinkan akses, lalu salin URL Web App (/exec)
 *    dan tempelkan ke `appsScriptApiUrl` di `src/config/weddingConfig.ts`
 *    (atau environment variable `VITE_APPS_SCRIPT_API_URL`) sebelum deploy.
 */

const SHEET_NAME = 'RSVP';
const HEADERS = ['ID', 'Timestamp', 'Nama', 'Kehadiran', 'Jumlah Tamu', 'Sesi Acara', 'Ucapan'];

function getOrCreateSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function createJsonResponse(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
  try {
    const sheet = getOrCreateSheet();
    const lastRow = sheet.getLastRow();
    const action = e && e.parameter && e.parameter.action ? e.parameter.action : 'list';

    if (action === 'ping') {
      return createJsonResponse({
        ok: true,
        status: 'connected',
        sheetName: SHEET_NAME,
        totalRows: Math.max(0, lastRow - 1),
      });
    }

    if (lastRow <= 1) {
      return createJsonResponse({ ok: true, count: 0, data: [] });
    }

    const values = sheet.getRange(2, 1, lastRow - 1, HEADERS.length).getValues();
    const entries = values
      .filter(function (row) {
        return String(row[2] || '').trim() !== '';
      })
      .map(function (row) {
        return {
          id: String(row[0] || ''),
          createdAt: row[1] instanceof Date ? row[1].toISOString() : String(row[1] || ''),
          nama: String(row[2] || ''),
          kehadiran: String(row[3] || 'hadir'),
          jumlahTamu: Number(row[4] || 1),
          sesi: String(row[5] || 'Akad & Resepsi'),
          ucapan: String(row[6] || ''),
        };
      })
      .reverse();

    return createJsonResponse({
      ok: true,
      count: entries.length,
      data: entries,
    });
  } catch (err) {
    return createJsonResponse({
      ok: false,
      error: err && err.message ? err.message : 'Gagal membaca data RSVP.',
    });
  }
}

function doPost(e) {
  try {
    const sheet = getOrCreateSheet();
    let body = {};

    if (e && e.postData && e.postData.contents) {
      body = JSON.parse(e.postData.contents);
    } else if (e && e.parameter) {
      body = e.parameter;
    }

    const nama = String(body.nama || '').trim().slice(0, 80);
    const kehadiranRaw = String(body.kehadiran || 'hadir').toLowerCase().trim();
    const kehadiran = ['hadir', 'ragu', 'tidak_hadir'].indexOf(kehadiranRaw) !== -1
      ? kehadiranRaw
      : 'hadir';
    const jumlahTamu = kehadiran === 'tidak_hadir'
      ? 0
      : Math.min(5, Math.max(1, Number(body.jumlahTamu) || 1));
    const sesi = String(body.sesi || 'Akad & Resepsi').trim().slice(0, 60);
    const ucapan = String(body.ucapan || '').trim().slice(0, 500);

    if (!nama) {
      return createJsonResponse({ ok: false, error: 'Nama tamu wajib diisi.' });
    }

    const id = 'rsvp-' + Utilities.getUuid().slice(0, 8);
    const timestamp = new Date().toISOString();

    sheet.appendRow([id, timestamp, nama, kehadiran, jumlahTamu, sesi, ucapan]);

    return createJsonResponse({
      ok: true,
      entry: {
        id: id,
        createdAt: timestamp,
        nama: nama,
        kehadiran: kehadiran,
        jumlahTamu: jumlahTamu,
        sesi: sesi,
        ucapan: ucapan,
      },
    });
  } catch (err) {
    return createJsonResponse({
      ok: false,
      error: err && err.message ? err.message : 'Gagal menyimpan RSVP.',
    });
  }
}
