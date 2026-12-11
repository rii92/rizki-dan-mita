import { WEDDING_CONFIG } from '../config/weddingConfig';

export interface StoryChapter {
  year: string;
  title: string;
  body: string;
}

export interface GalleryItem {
  id: string;
  src: string;
  alt: string;
  caption: string;
  aspect: 'portrait' | 'landscape';
}

export interface WeddingEventItem {
  id: 'akad' | 'resepsi';
  title: string;
  dateLabel: string;
  timeLabel: string;
  venueName: string;
  venueAddress: string;
  venueQuery: string;
  roomNote: string;
}

export const WEDDING_IMAGES = WEDDING_CONFIG.images;
export const COUPLE = WEDDING_CONFIG.couple;
export const WEDDING_MAP = WEDDING_CONFIG.map;
export const WEDDING_EVENTS: WeddingEventItem[] = [...WEDDING_CONFIG.events];
export const LOVE_STORY: StoryChapter[] = [...WEDDING_CONFIG.story];
export const GIFT_ACCOUNTS = WEDDING_CONFIG.giftAccounts;
export const TURUT_MENGUNDANG = WEDDING_CONFIG.turutMengundang;

/**
 * Album khusus menampilkan 1 foto pilihan mempelai (seragam merah Damkar & batik PGRI).
 */
export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'g-1',
    src: WEDDING_IMAGES.redStudio,
    alt: 'Potret studio Muhammad Rizki dalam seragam dinas pemadam kebakaran merah dan Mitasari dalam batik PGRI',
    caption: 'Rizki & Mita · Dua Pengabdian dalam Satu Ikatan',
    aspect: 'portrait',
  },
];

export function downloadWeddingCalendarIcs(venueName?: string, venueAddress?: string): void {
  const locationText =
    [venueName, venueAddress].filter(Boolean).join(', ') ||
    'Gedung Pancasila, Jl. Letjend S. Parman, Delta Pawan - Ketapang';
  // 23 Jan 2027 09:00–20:00 WIB (UTC+7) -> 02:00Z–13:00Z
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//RizkiMitaWedding//ID',
    'BEGIN:VEVENT',
    'DTSTART:20270123T020000Z',
    'DTEND:20270123T130000Z',
    `SUMMARY:Pernikahan ${COUPLE.groomShort} & ${COUPLE.brideShort}`,
    `DESCRIPTION:Akad Nikah (09.00 WIB s/d Selesai) & Resepsi (16.00 s/d 20.00 WIB) ${COUPLE.groomFull} & ${COUPLE.brideFull}.`,
    `LOCATION:${locationText.replace(/,/g, '\\,')}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([lines], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `Pernikahan-${COUPLE.groomShort}-${COUPLE.brideShort}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function formatRelativeTimeId(isoDate: string): string {
  const timestamp = Date.parse(isoDate);
  if (Number.isNaN(timestamp)) return 'Baru saja';
  const diffSeconds = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSeconds < 60) return 'Baru saja';
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes} menit lalu`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours} jam lalu`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) return `${diffDays} hari lalu`;
  return new Date(timestamp).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}
