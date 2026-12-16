import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  Loader2,
  Minus,
  Plus,
  RefreshCw,
  Send,
} from 'lucide-react';
import {
  fetchRsvps,
  submitRsvp,
  type AttendanceStatus,
  type RsvpEntry,
} from '../services/rsvpService';
import { COUPLE, formatRelativeTimeId } from '../data/weddingData';
import { BotanicalDivider } from './BotanicalOrnament';
import { CelebrationBurst } from './AmbientPetals';
import { SectionStage3D, TiltCard3D } from './MotionPrimitives';

interface RsvpSectionProps {
  initialGuestName: string;
  onRsvpSuccess?: () => void;
}

const ATTENDANCE_OPTIONS: { value: AttendanceStatus; label: string }[] = [
  { value: 'hadir', label: 'Hadir' },
  { value: 'ragu', label: 'Masih Ragu' },
  { value: 'tidak_hadir', label: 'Tidak Hadir' },
];

const SESSION_OPTIONS = ['Akad & Resepsi', 'Akad Nikah', 'Resepsi'];

function statusLabel(status: AttendanceStatus): string {
  if (status === 'hadir') return 'Hadir';
  if (status === 'ragu') return 'Masih Ragu';
  return 'Tidak Hadir';
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'T';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export function RsvpSection({ initialGuestName, onRsvpSuccess }: RsvpSectionProps) {
  const [entries, setEntries] = useState<RsvpEntry[]>([]);
  const [loadingList, setLoadingList] = useState(true);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);

  // RSVP form state
  const [nama, setNama] = useState(initialGuestName === 'Tamu Undangan' ? '' : initialGuestName);
  const [kehadiran, setKehadiran] = useState<AttendanceStatus>('hadir');
  const [jumlahTamu, setJumlahTamu] = useState(1);
  const [sesi, setSesi] = useState(SESSION_OPTIONS[0]);
  const [ucapan, setUcapan] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmedEntry, setConfirmedEntry] = useState<RsvpEntry | null>(null);

  // Filter guestbook wishes
  const [filter, setFilter] = useState<'all' | 'hadir' | 'tidak_hadir'>('all');

  const loadEntries = useCallback(async () => {
    setLoadingList(true);
    setSyncNotice(null);
    const result = await fetchRsvps();
    setEntries(result.entries);
    if (result.error) {
      setSyncNotice(result.error);
    }
    setLoadingList(false);
  }, []);

  useEffect(() => {
    void loadEntries();
  }, [loadEntries]);

  const stats = useMemo(() => {
    let attendingResponses = 0;
    let totalGuests = 0;
    for (const item of entries) {
      if (item.kehadiran === 'hadir') {
        attendingResponses += 1;
        totalGuests += Math.max(1, item.jumlahTamu || 1);
      }
    }
    return {
      attendingResponses,
      totalGuests,
      totalWishes: entries.length,
    };
  }, [entries]);

  const filteredEntries = useMemo(() => {
    if (filter === 'all') return entries;
    return entries.filter((item) => item.kehadiran === filter);
  }, [entries, filter]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!nama.trim()) {
      setFormError('Mohon tuliskan nama lengkap Anda terlebih dahulu.');
      return;
    }

    setSubmitting(true);
    const res = await submitRsvp({
      nama,
      kehadiran,
      jumlahTamu: kehadiran === 'tidak_hadir' ? 0 : jumlahTamu,
      sesi,
      ucapan,
    });
    setSubmitting(false);

    if (res.error) {
      setSyncNotice(res.error);
    } else {
      setSyncNotice(null);
    }

    setConfirmedEntry(res.entry);
    setEntries((prev) => [res.entry, ...prev.filter((item) => item.id !== res.entry.id)]);
    setUcapan('');
    onRsvpSuccess?.();
  };

  return (
    <section id="rsvp" className="px-6 py-14 bg-[#F2EDE2] scroll-mt-4">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        className="text-center"
      >
        <p className="text-xs tracking-[0.18em] text-[#A37E32] font-medium">
          Konfirmasi Kehadiran
        </p>
        <h2 className="font-editorial text-4xl text-[#12100D] mt-2 leading-tight">
          RSVP &amp; Doa Restu
        </h2>
        <BotanicalDivider />
        <p className="text-xs text-[#635C50] leading-relaxed max-w-[30ch] mx-auto">
          Kehadiran dan doa restu Anda merupakan kebahagiaan terbesar bagi kami.
        </p>
      </motion.div>

      {/* Live Attendance Summary Metrics */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.45, delay: 0.08 }}
        className="mt-7 grid grid-cols-3 divide-x divide-[#12100D]/10 bg-white rounded-2xl border border-[#12100D]/10 py-4 text-center"
      >
        <div>
          <p className="font-editorial text-3xl text-[#12100D] tabular-nums leading-none">
            {stats.attendingResponses}
          </p>
          <p className="text-[11px] text-[#635C50] mt-1.5">Konfirmasi Hadir</p>
        </div>
        <div>
          <p className="font-editorial text-3xl text-[#12100D] tabular-nums leading-none">
            {stats.totalGuests}
          </p>
          <p className="text-[11px] text-[#635C50] mt-1.5">Total Tamu</p>
        </div>
        <div>
          <p className="font-editorial text-3xl text-[#12100D] tabular-nums leading-none">
            {stats.totalWishes}
          </p>
          <p className="text-[11px] text-[#635C50] mt-1.5">Ucapan</p>
        </div>
      </motion.div>

      {/* RSVP Confirmation Pass or Form */}
      <SectionStage3D delay={0.05}>
        <AnimatePresence mode="wait">
          {confirmedEntry ? (
            <TiltCard3D key="rsvp-pass-tilt" maxTilt={7}>
              <motion.div
                key="rsvp-pass"
                initial={{ opacity: 0, y: 14, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                className="mt-6 p-6 rounded-2xl bg-[#12100D] border border-[#D4AF5A]/35 text-[#FAF8F3] space-y-5 relative overflow-hidden shadow-lg shadow-black/25"
              >
            <CelebrationBurst />

            <div className="flex items-center justify-between relative z-10">
              <span className="text-xs tracking-[0.14em] text-[#D4AF5A] font-medium">
                Konfirmasi Tersimpan
              </span>
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 320, damping: 20, delay: 0.12 }}
                className="w-8 h-8 rounded-full bg-[#D4AF5A]/20 text-[#D4AF5A] flex items-center justify-center"
              >
                <Check className="w-4 h-4" />
              </motion.span>
            </div>

            <div className="relative z-10">
              <p className="text-xs text-[#FAF8F3]/65">Atas nama</p>
              <h3 className="font-editorial text-3xl text-[#FAF8F3] mt-0.5">
                {confirmedEntry.nama}
              </h3>
            </div>

            <div className="relative z-10 pt-4 border-t border-[#D4AF5A]/20 grid grid-cols-2 gap-4 text-xs">
              <div>
                <p className="text-[#FAF8F3]/60">Kehadiran</p>
                <p className="font-medium text-[#FAF8F3] mt-0.5">
                  {statusLabel(confirmedEntry.kehadiran)}
                  {confirmedEntry.kehadiran !== 'tidak_hadir' &&
                    ` · ${confirmedEntry.jumlahTamu} Tamu`}
                </p>
              </div>
              <div>
                <p className="text-[#FAF8F3]/60">Sesi Acara</p>
                <p className="font-medium text-[#FAF8F3] mt-0.5">{confirmedEntry.sesi}</p>
              </div>
            </div>

            <p className="relative z-10 text-xs text-[#FAF8F3]/75 leading-relaxed">
              Terima kasih atas konfirmasi dan doa restu Anda. Sampai jumpa di hari bahagia kami.
            </p>

            <motion.button
              type="button"
              whileTap={{ scale: 0.98 }}
              onClick={() => setConfirmedEntry(null)}
              className="relative z-10 w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#D4AF5A]/15 hover:bg-[#D4AF5A]/25 border border-[#D4AF5A]/30 text-xs font-medium text-[#FAF8F3] transition-colors cursor-pointer"
            >
              Isi RSVP / Ucapan Lainnya
            </motion.button>
              </motion.div>
            </TiltCard3D>
          ) : (
          <motion.form
            key="rsvp-form"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3 }}
            onSubmit={handleSubmit}
            className="mt-6 p-5 rounded-2xl bg-white border border-[#12100D]/10 space-y-5"
          >
            {/* Guest Name */}
            <div className="space-y-1.5">
              <label htmlFor="rsvp-nama" className="block text-xs font-medium text-[#12100D]">
                Nama Lengkap
              </label>
              <input
                id="rsvp-nama"
                type="text"
                maxLength={80}
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                placeholder="Tuliskan nama Anda"
                className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl bg-[#FAF8F3] border border-[#12100D]/15 text-sm text-[#12100D] placeholder:text-[#635C50]/55 focus:outline-none focus:border-[#A37E32] transition-colors"
              />
            </div>

            {/* Attendance Segmented Control */}
            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-[#12100D]">
                Konfirmasi Kehadiran
              </span>
              <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#F2EDE2] rounded-xl">
                {ATTENDANCE_OPTIONS.map((opt) => {
                  const active = kehadiran === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setKehadiran(opt.value)}
                      className={`relative min-h-[42px] px-2 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-[#12100D] text-[#FAF8F3] shadow-xs border border-[#D4AF5A]/30'
                          : 'text-[#635C50] hover:text-[#12100D]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Guest Count & Session when attending or unsure */}
            <AnimatePresence initial={false}>
              {kehadiran !== 'tidak_hadir' && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                  className="grid grid-cols-2 gap-3"
                >
                  <div className="space-y-1.5">
                    <span className="block text-xs font-medium text-[#12100D]">Jumlah Tamu</span>
                    <div className="flex items-center justify-between min-h-[46px] px-2 rounded-xl bg-[#FAF8F3] border border-[#12100D]/15">
                      <button
                        type="button"
                        aria-label="Kurangi jumlah tamu"
                        onClick={() => setJumlahTamu((n) => Math.max(1, n - 1))}
                        className="min-w-[36px] min-h-[36px] rounded-lg flex items-center justify-center text-[#12100D] hover:bg-[#12100D]/8 active:scale-95 transition-transform cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-sm font-semibold text-[#12100D] tabular-nums">
                        {jumlahTamu}
                      </span>
                      <button
                        type="button"
                        aria-label="Tambah jumlah tamu"
                        onClick={() => setJumlahTamu((n) => Math.min(5, n + 1))}
                        className="min-w-[36px] min-h-[36px] rounded-lg flex items-center justify-center text-[#12100D] hover:bg-[#12100D]/8 active:scale-95 transition-transform cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="rsvp-sesi" className="block text-xs font-medium text-[#12100D]">
                      Sesi Acara
                    </label>
                    <select
                      id="rsvp-sesi"
                      value={sesi}
                      onChange={(e) => setSesi(e.target.value)}
                      className="w-full min-h-[46px] px-3 py-2.5 rounded-xl bg-[#FAF8F3] border border-[#12100D]/15 text-xs font-medium text-[#12100D] focus:outline-none focus:border-[#A37E32]"
                    >
                      {SESSION_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Wishes Textarea */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="rsvp-ucapan" className="text-xs font-medium text-[#12100D]">
                  Ucapan &amp; Doa
                </label>
                <span className="text-[11px] text-[#635C50] tabular-nums">
                  {ucapan.length}/500
                </span>
              </div>
              <textarea
                id="rsvp-ucapan"
                rows={3}
                maxLength={500}
                value={ucapan}
                onChange={(e) => setUcapan(e.target.value)}
                placeholder="Tuliskan doa dan harapan hangat untuk kedua mempelai..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F3] border border-[#12100D]/15 text-sm text-[#12100D] placeholder:text-[#635C50]/55 focus:outline-none focus:border-[#A37E32] resize-none transition-colors"
              />
            </div>

            {formError && (
              <p role="alert" className="text-xs text-[#7F1D1D] bg-[#FDF2F2] rounded-xl px-3.5 py-2.5">
                {formError}
              </p>
            )}

            <motion.button
              type="submit"
              disabled={submitting}
              whileTap={{ scale: 0.98 }}
              className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#12100D] border border-[#D4AF5A]/35 text-[#FAF8F3] text-sm font-medium flex items-center justify-center gap-2 hover:bg-[#211D16] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-[#D4AF5A]" />
                  <span>Mengirim Konfirmasi...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4 text-[#D4AF5A]" />
                  <span>Kirim RSVP &amp; Ucapan</span>
                </>
              )}
            </motion.button>
          </motion.form>
        )}
        </AnimatePresence>
      </SectionStage3D>

      {syncNotice && (
        <p className="mt-4 text-xs text-[#635C50] bg-white border border-[#12100D]/10 rounded-xl px-4 py-3 leading-relaxed">
          {syncNotice}
        </p>
      )}

      {/* Guestbook Wishes Feed */}
      <div className="mt-10 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-editorial text-2xl text-[#12100D]">
            Ucapan &amp; Doa Tamu
          </h3>
          <button
            type="button"
            onClick={() => void loadEntries()}
            aria-label="Muat ulang daftar ucapan"
            className="min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center text-[#12100D]/70 hover:bg-[#12100D]/8 transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${loadingList ? 'animate-spin' : ''}`} />
          </button>
        </div>

        {/* Filter Segmented Control */}
        <div className="grid grid-cols-3 gap-1 p-1 bg-[#E8E1D2] rounded-xl">
          {[
            { id: 'all' as const, label: 'Semua' },
            { id: 'hadir' as const, label: 'Hadir' },
            { id: 'tidak_hadir' as const, label: 'Tidak Hadir' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`min-h-[38px] px-2 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                filter === tab.id
                  ? 'bg-white text-[#12100D] shadow-xs'
                  : 'text-[#635C50] hover:text-[#12100D]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {loadingList ? (
          <div className="py-10 flex flex-col items-center justify-center text-[#635C50] gap-2">
            <Loader2 className="w-5 h-5 animate-spin text-[#A37E32]" />
            <span className="text-xs">Memuat ucapan tamu...</span>
          </div>
        ) : filteredEntries.length === 0 ? (
          <div className="py-10 px-4 text-center rounded-2xl bg-white border border-[#12100D]/10">
            <p className="text-sm font-medium text-[#12100D]">Belum ada ucapan pada kategori ini</p>
            <p className="text-xs text-[#635C50] mt-1">
              Jadilah yang pertama menuliskan doa restu untuk {COUPLE.groomShort} &amp; {COUPLE.brideShort}.
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-[#12100D]/10 divide-y divide-[#12100D]/8 overflow-hidden">
            <AnimatePresence initial={false}>
              {filteredEntries.map((item, idx) => (
                <motion.article
                  key={item.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3, delay: Math.min(idx * 0.04, 0.25) }}
                  className="p-4 flex gap-3.5 items-start"
                >
                  <div
                    className="w-10 h-10 rounded-full bg-[#F2EDE2] border border-[#A37E32]/25 text-[#12100D] text-xs font-semibold flex items-center justify-center shrink-0"
                    aria-hidden="true"
                  >
                    {getInitials(item.nama)}
                  </div>
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div>
                      <h4 className="text-sm font-semibold text-[#12100D] leading-snug">
                        {item.nama}
                      </h4>
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#635C50] mt-0.5">
                        <span className="font-medium text-[#A37E32]">
                          {statusLabel(item.kehadiran)}
                        </span>
                        {item.kehadiran !== 'tidak_hadir' && item.jumlahTamu > 0 && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">{item.jumlahTamu} Tamu</span>
                          </>
                        )}
                        <span aria-hidden="true">·</span>
                        <span>{formatRelativeTimeId(item.createdAt)}</span>
                      </div>
                    </div>
                    {item.ucapan && (
                      <p className="text-xs text-[#1A1713]/90 leading-relaxed whitespace-pre-line">
                        {item.ucapan}
                      </p>
                    )}
                  </div>
                </motion.article>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </section>
  );
}
