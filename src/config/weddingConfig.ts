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
   * File MP3 sudah terpasang langsung di `/public/assets/aistudio/onlynightime_0b14f054.mp3`
   * dan otomatis menyesuaikan path root `/` maupun subpath GitHub Pages `/<nama-repo>/`.
   */
  music: {
    url: '/assets/aistudio/onlynightime_0b14f054.mp3',
    sourceReference: 'https://vt.tiktok.com/ZSG1W2Mby/',
    volume: 0.52,
    loop: true,
    title: 'I Wanna Be Yours — Rizki & Mita',
  },

  /**
   * 3. ASET GAMBAR & COVER UNDANGAN (Rizki & Mita — Teroptimasi WebP)
   * - cover: Cover editorial non-foto (beludru hijau zamrud & motif melati emas)
   * - redStudio: Satu-satunya foto album (baju merah Damkar & batik PGRI)
   * Otomatis menyesuaikan path root `/` maupun subpath GitHub Pages `/<nama-repo>/`.
   */
  images: {
    cover: `${ASSET_BASE}images/invitation-cover.webp`,
    hero: `${ASSET_BASE}images/hero-studio.webp`,
    coupleStudio: `${ASSET_BASE}images/couple-studio.webp`,
    redStudio: `${ASSET_BASE}images/cover-studio.webp`,
  },

  /**
   * 4. DATA MEMPELAI & TANGGAL ACARA (URUTAN: RIZKI & MITA)
   */
  couple: {
    groomShort: 'Rizki',
    groomFull: 'Muhammad Rizki',
    groomParents: 'Putra Kedua dari Bapak Sabran & Ibu Maryati',
    groomOrigin: 'Delta Pawan · Ketapang',
    brideShort: 'Mita',
    brideFull: 'Mitasari, S.Pd.,Gr.',
    brideParents: 'Putri Pertama dari Bapak Espandi & Ibu Hamimah',
    brideOrigin: 'Delta Pawan · Ketapang',
    monogramLeft: 'R',
    monogramRight: 'M',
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
   * 7. TURUT MENGUNDANG (SESUAI KARTU UNDANGAN RESMI)
   */
  turutMengundang: {
    pria: [
      'H. Busran Nasri',
      'H. Murzani Nasri/Istri',
      'H. Hermansyah/Istri',
      'Iin Solinar, SE/Istri',
      'H. Salimannur/Istri',
      'Drs. Sudarto/Istri',
    ],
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
  },

  /**
   * 8. KISAH PERJALANAN CINTA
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
   * 9. REKENING TANDA KASIH RESMI
   */
  giftAccounts: [
    {
      id: 'bank-kalbar-rizki',
      bank: 'Bank Kalbar',
      accountNumber: '7021341163',
      accountHolder: 'Muhammad Rizki',
    },
    {
      id: 'bank-mandiri-mita',
      bank: 'Bank Mandiri',
      accountNumber: '1460024714102',
      accountHolder: 'Mitasari',
    },
  ],
} as const;
