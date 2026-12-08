import { WEDDING_CONFIG } from '../config/weddingConfig';

export type AttendanceStatus = 'hadir' | 'ragu' | 'tidak_hadir';

export interface RsvpEntry {
  id: string;
  createdAt: string;
  nama: string;
  kehadiran: AttendanceStatus;
  jumlahTamu: number;
  sesi: string;
  ucapan: string;
}

export interface RsvpPayload {
  nama: string;
  kehadiran: AttendanceStatus;
  jumlahTamu: number;
  sesi: string;
  ucapan: string;
}

const STORAGE_LOCAL_RSVPS_KEY = 'wedding_local_rsvps_mita_rizki_v1';

const DEFAULT_LOCAL_ENTRIES: RsvpEntry[] = [
  {
    id: 'demo-1',
    createdAt: new Date(Date.now() - 1000 * 60 * 48).toISOString(),
    nama: 'Rekan Guru & Sahabat',
    kehadiran: 'hadir',
    jumlahTamu: 2,
    sesi: 'Akad & Resepsi',
    ucapan:
      'Barakallahu lakuma untuk Mita dan Rizki. Semoga menjadi keluarga yang sakinah, mawaddah, warahmah serta selalu dalam lindungan Allah SWT.',
  },
  {
    id: 'demo-2',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
    nama: 'Keluarga Besar Delta Pawan',
    kehadiran: 'hadir',
    jumlahTamu: 2,
    sesi: 'Resepsi',
    ucapan:
      'Selamat menempuh hidup baru untuk Mitasari & Muhammad Rizki. Insya Allah hadir di Gedung Pancasila untuk memberikan doa restu.',
  },
  {
    id: 'demo-3',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 19).toISOString(),
    nama: 'Rekan Dinas Ketapang',
    kehadiran: 'hadir',
    jumlahTamu: 1,
    sesi: 'Resepsi',
    ucapan:
      'Selamat berbahagia Mita & Rizki! Semoga selalu rukun, harmonis, dan penuh keberkahan hingga akhir hayat.',
  },
];

function getConfiguredAppsScriptUrl(): string {
  return WEDDING_CONFIG.appsScriptApiUrl.trim();
}

export function loadLocalRsvps(): RsvpEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_LOCAL_RSVPS_KEY);
    if (!raw) return DEFAULT_LOCAL_ENTRIES;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
    return DEFAULT_LOCAL_ENTRIES;
  } catch {
    return DEFAULT_LOCAL_ENTRIES;
  }
}

function persistLocalRsvps(entries: RsvpEntry[]): void {
  try {
    localStorage.setItem(STORAGE_LOCAL_RSVPS_KEY, JSON.stringify(entries.slice(0, 100)));
  } catch {
    // Ignore storage quota issues
  }
}

function normalizeStatus(value: unknown): AttendanceStatus {
  const s = String(value || '').toLowerCase().trim();
  if (s === 'ragu' || s === 'tidak_hadir' || s === 'hadir') {
    return s;
  }
  if (s.includes('tidak')) return 'tidak_hadir';
  if (s.includes('ragu')) return 'ragu';
  return 'hadir';
}

export async function fetchRsvps(): Promise<{
  entries: RsvpEntry[];
  source: 'apps_script' | 'local';
  error?: string;
}> {
  const apiUrl = getConfiguredAppsScriptUrl();
  if (!apiUrl) {
    return { entries: loadLocalRsvps(), source: 'local' };
  }

  try {
    const separator = apiUrl.includes('?') ? '&' : '?';
    const response = await fetch(`${apiUrl}${separator}action=list&t=${Date.now()}`, {
      method: 'GET',
      redirect: 'follow',
    });

    if (!response.ok) {
      throw new Error(`Status ${response.status}`);
    }

    const json = await response.json();
    if (!json || !json.ok || !Array.isArray(json.data)) {
      throw new Error(json?.error || 'Format data tidak sesuai');
    }

    const entries: RsvpEntry[] = json.data.map((item: Record<string, unknown>, idx: number) => ({
      id: String(item.id || `sheet-${idx}`),
      createdAt: String(item.createdAt || new Date().toISOString()),
      nama: String(item.nama || 'Tamu Undangan'),
      kehadiran: normalizeStatus(item.kehadiran),
      jumlahTamu: Number(item.jumlahTamu ?? 1),
      sesi: String(item.sesi || 'Akad & Resepsi'),
      ucapan: String(item.ucapan || ''),
    }));

    return { entries, source: 'apps_script' };
  } catch {
    return {
      entries: loadLocalRsvps(),
      source: 'local',
      error: 'Sedang memuat ulang daftar ucapan terbaru.',
    };
  }
}

export async function submitRsvp(payload: RsvpPayload): Promise<{
  entry: RsvpEntry;
  source: 'apps_script' | 'local';
  error?: string;
}> {
  const sanitized: RsvpPayload = {
    nama: payload.nama.trim().slice(0, 80),
    kehadiran: payload.kehadiran,
    jumlahTamu: payload.kehadiran === 'tidak_hadir' ? 0 : Math.min(5, Math.max(1, payload.jumlahTamu)),
    sesi: payload.sesi.trim().slice(0, 60),
    ucapan: payload.ucapan.trim().slice(0, 500),
  };

  const apiUrl = getConfiguredAppsScriptUrl();
  if (!apiUrl) {
    const localEntry: RsvpEntry = {
      id: `local-${Date.now().toString(36)}`,
      createdAt: new Date().toISOString(),
      ...sanitized,
    };
    const existing = loadLocalRsvps();
    persistLocalRsvps([localEntry, ...existing]);
    return { entry: localEntry, source: 'local' };
  }

  try {
    // text/plain prevents CORS preflight OPTIONS requests on Google Apps Script
    const response = await fetch(apiUrl, {
      method: 'POST',
      redirect: 'follow',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify(sanitized),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const json = await response.json();
    if (!json || !json.ok || !json.entry) {
      throw new Error(json?.error || 'Apps Script menolak permintaan.');
    }

    const entry: RsvpEntry = {
      id: String(json.entry.id || `sheet-${Date.now()}`),
      createdAt: String(json.entry.createdAt || new Date().toISOString()),
      nama: String(json.entry.nama || sanitized.nama),
      kehadiran: normalizeStatus(json.entry.kehadiran),
      jumlahTamu: Number(json.entry.jumlahTamu ?? sanitized.jumlahTamu),
      sesi: String(json.entry.sesi || sanitized.sesi),
      ucapan: String(json.entry.ucapan || sanitized.ucapan),
    };

    return { entry, source: 'apps_script' };
  } catch {
    const fallbackEntry: RsvpEntry = {
      id: `local-${Date.now().toString(36)}`,
      createdAt: new Date().toISOString(),
      ...sanitized,
    };
    const existing = loadLocalRsvps();
    persistLocalRsvps([fallbackEntry, ...existing]);
    return {
      entry: fallbackEntry,
      source: 'local',
      error: 'Konfirmasi tersimpan sementara di perangkat Anda.',
    };
  }
}
