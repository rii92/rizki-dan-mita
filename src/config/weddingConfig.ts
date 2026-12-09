/**
 * ============================================================================
 * KONFIGURASI UTAMA UNDANGAN (UNTUK DEVELOPER SEBELUM DEPLOY KE GITHUB)
 * ============================================================================
 * Ubah URL Google Apps Script, aset musik, aset gambar, dan data mempelai
 * langsung di file ini sebelum push ke repository GitHub Anda.
 */

const ASSET_BASE = import.meta.env.BASE_URL || '/';

export const WEDDING_CONFIG = {
  /**
   * 1. DATABASE GOOGLE SHEETS (GOOGLE APPS SCRIPT)
   * Tempel URL Web App hasil deploy dari `/google-apps-script/Code.gs` di sini.
   * Contoh: 'https://script.google.com/macros/s/AKfycbxxxxxxxxxxxxxxxx/exec'
   *
   * Catatan:
   * - Anda juga bisa mengisinya lewat environment variable `VITE_APPS_SCRIPT_API_URL`.
   * - Jika dikosongkan (''), aplikasi otomatis berjalan dalam mode preview lokal.
   */
  appsScriptApiUrl:
    import.meta.env.VITE_APPS_SCRIPT_API_URL ||
    '', // <-- Hardcode URL Web App Apps Script Anda di sini saat deploy

  /**
   * 2. ASET MUSIK LATAR
   * Letakkan file MP3 Anda di folder `/public/audio/wedding-music.mp3` lalu isi
   * `url: 'audio/wedding-music.mp3'` (atau '/audio/wedding-music.mp3').
   * Jika dikosongkan (''), undangan akan otomatis memutar instrumen harpa ambient bawaan.
   */
  music: {
    url: '', // <-- Contoh: 'audio/wedding-music.mp3'
    volume: 0.45,
    loop: true,
    title: 'Instrumen Pernikahan',
  },

  /**
   * 3. ASET GAMBAR & FOTO PRE-WEDDING (Mita & Rizki — Teroptimasi WebP)
   * Seluruh foto ringan (.webp) tersimpan di `/public/images/`.
   * Otomatis menyesuaikan path root `/` maupun subpath GitHub Pages `/<nama-repo>/`.
   */
  images: {
    cover: `${ASSET_BASE}images/cover-studio.webp`,
    hero: `${ASSET_BASE}images/hero-studio.webp`,
    coupleStudio: `${ASSET_BASE}images/couple-studio.webp`,
    momentOne: `${ASSET_BASE}images/hero-studio.webp`,
    momentTwo: `${ASSET_BASE}images/couple-studio.webp`,
    momentThree: `${ASSET_BASE}images/cover-studio.webp`,
  },

  /**
   * 4. DATA MEMPELAI & TANGGAL ACARA
   */
  couple: {
    brideShort: 'Mita',
    brideFull: 'Mitasari, S.Pd.,Gr.',
    brideParents: 'Putri Pertama dari Bapak Espandi & Ibu Hamimah',
    brideOrigin: 'Delta Pawan · Ketapang',
    groomShort: 'Rizki',
    groomFull: 'Muhammad Rizki',
    groomParents: 'Putra Kedua dari Bapak Sabran & Ibu Maryati',
    groomOrigin: 'Delta Pawan · Ketapang',
    monogramLeft: 'M',
    monogramRight: 'R',
    weddingDateIso: '2027-01-23T09:00:00+07:00',
    weddingDateDisplay: 'Sabtu, 23 Januari 2027',
    weddingDateCompact: '23 · 01 · 2027',
    venueShort: 'Gedung Pancasila · Delta Pawan, Ketapang',
    greeting: "Assalamu'alaikum Warahmatullahi Wabarakatuh",
    openingPrayer:
      'Maha Suci Allah yang telah menciptakan makhluk-Nya berpasang-pasangan, Ya Allah perkenankanlah kami merangkai kasih sayang yang Kau ciptakan di antara putra-putri kami:',
    closingMessage:
      "Kesan yang mendalam akan terukir di hati kami apabila Bapak/Ibu/Saudara/i berkenan hadir untuk memberikan do'a restunya, kami ucapkan terima kasih.",
    closingSalam: "Wassalamu'alaikum Warahmatullahi Wabarakatuh",
    footnote:
      'Mohon maaf apabila ada kesalahan dalam penulisan nama, gelar, dan alamat.',
  },

  /**
   * 5. PETA LOKASI GOOGLE MAPS EMBED (TANPA API KEY)
   * Cukup ganti `embedUrl` dengan link `src` dari fitur Bagikan -> Sematkan Peta di Google Maps.
   */
  map: {
    venueName: 'Gedung Pancasila',
    venueAddress: 'Jl. Letjend S. Parman, Delta Pawan – Ketapang, Kalimantan Barat',
    embedUrl:
      'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3987.766781913887!2d109.97556457397728!3d-1.8374668364747804!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e05185c3dff60d5%3A0x224a938d719caf80!2sGedung%20Pancasila!5e0!3m2!1sen!2sid!4v1796786448852!5m2!1sen!2sid',
    directionsUrl:
      'https://www.google.com/maps/dir/?api=1&destination=-1.8374668364747804,109.97556457397728',
  },

  /**
   * 6. RANGKAIAN ACARA
   */
  events: [
    {
      id: 'akad' as const,
      title: 'Akad Nikah',
      dateLabel: 'Sabtu, 23 Januari 2027',
      timeLabel: 'Pukul 09.00 WIB s/d Selesai',
      venueName: 'Gedung Pancasila',
      venueAddress: 'Jl. Letjend S. Parman, Delta Pawan – Ketapang',
      venueQuery: 'Gedung Pancasila Jl. Letjend S. Parman Delta Pawan Ketapang',
      roomNote: 'Gedung Pancasila · Delta Pawan, Ketapang',
    },
    {
      id: 'resepsi' as const,
      title: 'Resepsi',
      dateLabel: 'Sabtu, 23 Januari 2027',
      timeLabel: 'Pukul 16.00 s/d 20.00 WIB',
      venueName: 'Gedung Pancasila',
      venueAddress: 'Jl. Letjend S. Parman, Delta Pawan – Ketapang',
      venueQuery: 'Gedung Pancasila Jl. Letjend S. Parman Delta Pawan Ketapang',
      roomNote: 'Gedung Pancasila · Delta Pawan, Ketapang',
    },
  ],

  /**
   * 6. TURUT MENGUNDANG (SESUAI KARTU UNDANGAN RESMI)
   */
  turutMengundang: {
    wanita: [
      'Jamnan/Istri',
      'Usmansah/Istri',
      'Iwansah/Istri',
      'Arnik/Istri',
      'Periansah/Istri',
      'Ema Wati/Suami',
      'Juanda/Istri',
      'Efnu/Istri',
      'Jamaliah/Suami',
      'Serwandi/Istri',
      'Jorhadi/Istri',
      'Jamilah/Suami',
      'Ali Mina/Istri',
      'Borhaman/Istri',
    ],
    pria: [
      'H. Busran Nasri',
      'H. Murzani Nasri/Istri',
      'H. Hermansyah/Istri',
      'Iin Solinar, SE/Istri',
      'H. Salimannur/Istri',
      'Drs. Sudarto/Istri',
    ],
  },

  /**
   * 7. KISAH PERJALANAN CINTA
   */
  story: [
    {
      year: 'Awal Cerita',
      title: 'Pertemuan yang Menguatkan',
      body: 'Berawal dari pertemuan sederhana di Ketapang, saling menghargai dalam pengabdian masing-masing menumbuhkan rasa nyaman dan keyakinan yang tulus.',
    },
    {
      year: 'Melangkah',
      title: 'Satu Tujuan & Doa',
      body: 'Melewati hari demi hari dalam tugas dan tanggung jawab, kami belajar bahwa ketenangan hadir saat dua hati saling menjaga dan mendukung dalam kebaikan.',
    },
    {
      year: '2027',
      title: 'Menuju Ikatan Suci',
      body: 'Dengan memohon ridho Allah SWT dan restu kedua orang tua, kami melangkah menuju janji suci pernikahan di Gedung Pancasila, Ketapang.',
    },
  ],

  /**
   * 8. REKENING TANDA KASIH (Sesuaikan nomor rekening asli sebelum deploy)
   */
  giftAccounts: [
    {
      id: 'bri',
      bank: 'Bank BRI',
      accountNumber: '0247 0104 8821 503',
      accountHolder: 'Mitasari',
    },
    {
      id: 'bank-kalbar',
      bank: 'Bank Kalbar',
      accountNumber: '6025 1192 48',
      accountHolder: 'Muhammad Rizki',
    },
  ],
} as const;
