import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import {
  CalendarPlus,
  ChevronDown,
  Gift,
  VolumeX,
  X,
} from 'lucide-react';
import {
  COUPLE,
  GALLERY_ITEMS,
  LOVE_STORY,
  TURUT_MENGUNDANG,
  WEDDING_IMAGES,
  downloadWeddingCalendarIcs,
  type GalleryItem,
} from './data/weddingData';
import { ambientAudio } from './utils/ambientAudio';
import {
  BotanicalDivider,
  EditorialImage,
  MonogramCrest,
} from './components/BotanicalOrnament';
import { WeddingScene3D } from './components/WeddingScene3D';
import {
  SectionSilkConnector,
  SectionStage3D,
  TiltCard3D,
} from './components/MotionPrimitives';
import { CoverCurtain } from './components/CoverCurtain';
import { VenueMapSection } from './components/VenueMapSection';
import { RsvpSection } from './components/RsvpSection';
import { GiftSheet } from './components/GiftSheet';
import { MobileBottomNav, type NavSectionId } from './components/MobileBottomNav';

interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function computeCountdown(targetIso: string): CountdownParts {
  const diff = Math.max(0, new Date(targetIso).getTime() - Date.now());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds };
}

function getGuestNameFromUrl(): string {
  if (typeof window === 'undefined') return 'Tamu Undangan';
  const params = new URLSearchParams(window.location.search);
  const raw =
    params.get('to') ||
    params.get('tamu') ||
    params.get('kepada') ||
    params.get('nama') ||
    '';
  const cleaned = raw
    .replace(/\+/g, ' ')
    .replace(/_/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 80);
  return cleaned || 'Tamu Undangan';
}

function AnimatedDigit({ value }: { value: string }) {
  return (
    <div className="relative h-9 overflow-hidden flex items-center justify-center">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          initial={{ y: 14, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -14, opacity: 0 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className="font-editorial text-3xl text-[#FAF8F3] tabular-nums leading-none block"
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </div>
  );
}

function SoundwaveBars() {
  const prefersReducedMotion = useReducedMotion();
  return (
    <span className="flex items-end gap-[2.5px] h-3.5" aria-hidden="true">
      {[0, 1, 2].map((bar) => (
        <motion.span
          key={bar}
          animate={
            prefersReducedMotion
              ? { scaleY: 0.7 }
              : { scaleY: [0.35, 1, 0.45, 0.9, 0.35] }
          }
          transition={{
            duration: 1.1 + bar * 0.22,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: bar * 0.14,
          }}
          style={{ transformOrigin: 'bottom center' }}
          className="w-[2.5px] h-full rounded-full bg-[#D4AF5A]"
        />
      ))}
    </span>
  );
}

export default function App() {
  const guestName = useMemo(() => getGuestNameFromUrl(), []);
  const [opened, setOpened] = useState(false);
  const [musicOn, setMusicOn] = useState(false);
  const [activeSection, setActiveSection] = useState<NavSectionId>('beranda');
  const [countdown, setCountdown] = useState<CountdownParts>(() =>
    computeCountdown(COUPLE.weddingDateIso)
  );
  const [celebrationTrigger, setCelebrationTrigger] = useState(0);

  // Gift drawer, gallery lightbox & Turut Mengundang tab state
  const [giftSheetOpen, setGiftSheetOpen] = useState(false);
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);
  const [turutTab, setTurutTab] = useState<'pria' | 'wanita'>('pria');

  // Page scroll progress hairline
  const { scrollYProgress: pageProgress } = useScroll();
  const smoothProgress = useSpring(pageProgress, {
    stiffness: 140,
    damping: 26,
    restDelta: 0.001,
  });

  // Hero parallax transform
  const heroContainerRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: heroContainerRef,
    offset: ['start start', 'end start'],
  });
  const heroImageY = useTransform(scrollYProgress, [0, 1], ['0%', '16%']);
  const heroScale = useTransform(scrollYProgress, [0, 1], [1, 1.08]);

  // Countdown tick
  useEffect(() => {
    const interval = window.setInterval(() => {
      setCountdown(computeCountdown(COUPLE.weddingDateIso));
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

  // Clean up audio on unmount
  useEffect(() => {
    return () => {
      ambientAudio.stop();
    };
  }, []);

  // Track active section via IntersectionObserver for bottom nav
  useEffect(() => {
    if (!opened) return;
    const ids: NavSectionId[] = ['beranda', 'mempelai', 'acara', 'lokasi', 'rsvp'];
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (observerEntries) => {
        for (const entry of observerEntries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id as NavSectionId);
          }
        }
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0.05 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [opened]);

  const handleOpenInvitation = useCallback(() => {
    setOpened(true);
    const started = ambientAudio.start();
    setMusicOn(started);
  }, []);

  const handleToggleMusic = useCallback(() => {
    const playing = ambientAudio.toggle();
    setMusicOn(playing);
  }, []);

  const handleSelectSection = useCallback((id: NavSectionId) => {
    setActiveSection(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleRsvpSuccess = useCallback(() => {
    setCelebrationTrigger((c) => c + 1);
  }, []);

  return (
    <div className="min-h-dvh w-full bg-[#080706] flex justify-center">
      {/* Strictly Mobile-Only Frame (max-w-[430px]) */}
      <div className="relative w-full max-w-[430px] min-h-dvh bg-[#FAF8F3] text-[#1A1713] shadow-2xl shadow-black/60 overflow-x-clip">
        {/* Continuous Scroll-Choreographed 3D Three.js Stage (Safe-Zone Rings & Edge Petals) */}
        <WeddingScene3D
          opened={opened}
          hidden={giftSheetOpen || Boolean(lightboxItem)}
          celebrationTrigger={celebrationTrigger}
        />

        {/* Ultra-thin gold scroll progress hairline */}
        {opened && (
          <motion.div
            aria-hidden="true"
            style={{ scaleX: smoothProgress, transformOrigin: '0% 50%' }}
            className="fixed top-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] h-[2px] bg-[#D4AF5A] z-40 pointer-events-none"
          />
        )}

        {/* 3D Editorial Curtain Cover */}
        <AnimatePresence>
          {!opened && (
            <CoverCurtain guestName={guestName} onOpen={handleOpenInvitation} />
          )}
        </AnimatePresence>

        {/* Quiet Floating Audio Toggle with Animated Soundwave Bars (solid surface for WebGL perf) */}
        {opened && (
          <motion.button
            type="button"
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.35, delay: 0.3 }}
            whileTap={{ scale: 0.92 }}
            onClick={handleToggleMusic}
            aria-label={musicOn ? 'Matikan musik latar' : 'Putar musik latar'}
            className="fixed top-4 right-4 sm:right-[max(1rem,calc(50%-215px+1rem))] z-30 w-11 h-11 rounded-full bg-[#12100D]/95 text-[#FAF8F3] border border-[#D4AF5A]/45 flex items-center justify-center shadow-lg hover:bg-[#1E1A14] transition-colors cursor-pointer"
          >
            {musicOn ? (
              <SoundwaveBars />
            ) : (
              <VolumeX className="w-4 h-4 text-[#FAF8F3]/70" />
            )}
          </motion.button>
        )}

        {/* Main Scrollable Mobile Invitation Content */}
        <main className="relative z-10 pb-24">
          {/* 1. HERO & LIVE COUNTDOWN */}
          <section id="beranda" ref={heroContainerRef} className="relative">
            <div className="relative h-[80dvh] min-h-[550px] max-h-[700px] overflow-hidden bg-[#0E0C09]">
              <motion.div
                style={{ y: heroImageY, scale: heroScale }}
                className="absolute inset-0 will-change-transform"
              >
                <EditorialImage
                  src={WEDDING_IMAGES.hero}
                  alt="Potret mempelai Muhammad Rizki dan Mitasari"
                  loading="eager"
                  className="w-full h-full object-cover object-top"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-[#080706]/45 via-[#080706]/12 to-[#0E0C09]" />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={opened ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
                transition={{ duration: 0.85, delay: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="relative z-10 h-full flex flex-col justify-end px-7 pb-10 text-center text-[#FAF8F3]"
              >
                <p className="text-xs tracking-[0.22em] text-[#E8CE8B] font-medium">
                  The Wedding Of
                </p>
                <h1 className="font-editorial text-[48px] leading-[1.03] mt-2 font-normal">
                  {COUPLE.groomShort}{' '}
                  <span className="italic text-[#D4AF5A]">&amp;</span>{' '}
                  {COUPLE.brideShort}
                </h1>
                <p className="mt-3 text-sm text-[#FAF8F3]/90 tracking-wide">
                  {COUPLE.weddingDateDisplay}
                </p>
                <p className="mt-1 text-xs text-[#D4AF5A]/95">
                  {COUPLE.venueShort}
                </p>
                <button
                  type="button"
                  onClick={() => handleSelectSection('mempelai')}
                  aria-label="Gulir ke profil mempelai"
                  className="mt-6 mx-auto min-w-[44px] min-h-[44px] flex items-center justify-center text-[#D4AF5A]/80 hover:text-[#E8CE8B] transition-colors cursor-pointer"
                >
                  <motion.span
                    animate={{ y: [0, 6, 0] }}
                    transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                  >
                    <ChevronDown className="w-5 h-5" />
                  </motion.span>
                </button>
              </motion.div>
            </div>

            {/* Countdown & Opening Verse on Obsidian Black & Gold Surface */}
            <div className="bg-[#0E0C09] bg-[radial-gradient(ellipse_at_top,rgba(212,175,90,0.12),transparent_65%)] text-[#FAF8F3] px-6 pt-4 pb-8 text-center border-b border-[#D4AF5A]/25">
              <SectionStage3D>
                <TiltCard3D maxTilt={5}>
                  <div className="grid grid-cols-4 gap-2 py-4 px-2 rounded-2xl bg-white/[0.04] border border-[#D4AF5A]/28">
                    {[
                      { value: countdown.days, label: 'Hari' },
                      { value: countdown.hours, label: 'Jam' },
                      { value: countdown.minutes, label: 'Menit' },
                      { value: countdown.seconds, label: 'Detik' },
                    ].map((unit) => (
                      <div key={unit.label} className="space-y-1">
                        <AnimatedDigit value={String(unit.value).padStart(2, '0')} />
                        <p className="text-[11px] text-[#E8CE8B]/75 tracking-wide">
                          {unit.label}
                        </p>
                      </div>
                    ))}
                  </div>
                </TiltCard3D>
              </SectionStage3D>

              <motion.button
                type="button"
                whileTap={{ scale: 0.98 }}
                onClick={() => downloadWeddingCalendarIcs()}
                className="mt-4 w-full min-h-[46px] px-4 py-3 rounded-xl bg-[#D4AF5A]/12 hover:bg-[#D4AF5A]/20 border border-[#D4AF5A]/35 text-xs font-medium text-[#FAF8F3] flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <CalendarPlus className="w-4 h-4 text-[#D4AF5A]" />
                <span>Simpan Tanggal ke Kalender</span>
              </motion.button>

              <BotanicalDivider light />

              <SectionStage3D delay={0.08}>
                <blockquote className="text-xs leading-[1.85] text-[#FAF8F3]/85 max-w-[34ch] mx-auto font-normal">
                  &ldquo;Dan di antara tanda-tanda kebesaran-Nya ialah Dia menciptakan
                  pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan
                  merasa tenteram kepadanya, dan Dia menjadikan di antaramu rasa kasih dan
                  sayang.&rdquo;
                </blockquote>
                <p className="mt-3 text-[11px] tracking-[0.14em] text-[#D4AF5A]">
                  QS. Ar-Rum · Ayat 21
                </p>
              </SectionStage3D>

              <div className="mt-4">
                <SectionSilkConnector light />
              </div>
            </div>
          </section>

          {/* 2. MEMPELAI (OFFICIAL INVITATION OPENING & COUPLE SPREAD) */}
          <section id="mempelai" className="px-6 py-14 bg-[#FAF8F3] scroll-mt-4">
            <SectionStage3D className="text-center">
              <p className="text-xs tracking-[0.14em] text-[#A37E32] font-medium">
                {COUPLE.greeting}
              </p>
              <h2 className="font-editorial text-4xl text-[#12100D] mt-2 leading-tight">
                {COUPLE.groomShort} &amp; {COUPLE.brideShort}
              </h2>
              <BotanicalDivider />
              <p className="text-xs text-[#635C50] leading-[1.8] max-w-[34ch] mx-auto">
                {COUPLE.openingPrayer}
              </p>
            </SectionStage3D>

            {/* Unified Couple Arch Studio Portrait */}
            <SectionStage3D delay={0.05} className="mt-9">
              <div className="w-64 mx-auto">
                <TiltCard3D maxTilt={7}>
                  <div className="relative aspect-[3/4]">
                    <div
                      aria-hidden="true"
                      className="absolute -inset-2 rounded-t-[130px] rounded-b-3xl border border-[#A37E32]/45 pointer-events-none"
                    />
                    <div className="w-full h-full rounded-t-[122px] rounded-b-2xl overflow-hidden border border-[#12100D]/10 bg-[#EAE3D5] shadow-md shadow-black/10">
                      <EditorialImage
                        src={WEDDING_IMAGES.coupleStudio}
                        alt={`Potret studio ${COUPLE.groomFull} dan ${COUPLE.brideFull}`}
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                  </div>
                </TiltCard3D>
              </div>
            </SectionStage3D>

            {/* Groom & Bride Official Details (Rizki & Mita) */}
            <div className="mt-10 space-y-7 text-center">
              <SectionStage3D>
                <div className="p-6 rounded-2xl bg-white border border-[#12100D]/10 space-y-2 shadow-xs">
                  <p className="text-[11px] tracking-[0.18em] text-[#A37E32] font-medium">
                    Mempelai Pria
                  </p>
                  <h3 className="font-editorial text-[32px] leading-tight text-[#12100D]">
                    {COUPLE.groomFull}
                  </h3>
                  <p className="text-xs text-[#635C50] leading-relaxed max-w-[28ch] mx-auto">
                    {COUPLE.groomParents}
                  </p>
                </div>
              </SectionStage3D>

              <motion.div
                initial={{ opacity: 0, scale: 0.82 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true, amount: 0.5 }}
                transition={{ duration: 0.55 }}
                className="flex items-center justify-center gap-4"
                aria-hidden="true"
              >
                <span className="h-px w-16 bg-[#12100D]/12" />
                <span className="font-editorial italic text-3xl text-[#A37E32]">&amp;</span>
                <span className="h-px w-16 bg-[#12100D]/12" />
              </motion.div>

              <SectionStage3D>
                <div className="p-6 rounded-2xl bg-white border border-[#12100D]/10 space-y-2 shadow-xs">
                  <p className="text-[11px] tracking-[0.18em] text-[#A37E32] font-medium">
                    Mempelai Wanita
                  </p>
                  <h3 className="font-editorial text-[32px] leading-tight text-[#12100D]">
                    {COUPLE.brideFull}
                  </h3>
                  <p className="text-xs text-[#635C50] leading-relaxed max-w-[28ch] mx-auto">
                    {COUPLE.brideParents}
                  </p>
                </div>
              </SectionStage3D>
            </div>

            <div className="mt-10">
              <SectionSilkConnector />
            </div>
          </section>

          {/* 3. KISAH KAMI & GALERI EDITORIAL */}
          <section className="px-6 py-14 bg-[#F2EDE2]">
            <SectionStage3D className="text-center">
              <p className="text-xs tracking-[0.18em] text-[#A37E32] font-medium">
                Perjalanan Cinta
              </p>
              <h2 className="font-editorial text-4xl text-[#12100D] mt-2 leading-tight">
                Kisah &amp; Galeri
              </h2>
              <BotanicalDivider />
            </SectionStage3D>

            {/* Clean Editorial Timeline with animated chapter stagger */}
            <SectionStage3D className="mt-6">
              <div className="bg-white rounded-2xl border border-[#12100D]/10 divide-y divide-[#12100D]/8 overflow-hidden">
                {LOVE_STORY.map((chapter, idx) => (
                  <motion.div
                    key={chapter.year}
                    initial={{ opacity: 0, x: -14 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{ duration: 0.55, delay: idx * 0.09, ease: [0.16, 1, 0.3, 1] }}
                    className="p-5 space-y-1.5"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-editorial text-2xl text-[#12100D]">
                        {chapter.title}
                      </h3>
                      <span className="text-xs font-medium text-[#A37E32] tabular-nums shrink-0">
                        {chapter.year}
                      </span>
                    </div>
                    <p className="text-xs text-[#635C50] leading-relaxed">
                      {chapter.body}
                    </p>
                  </motion.div>
                ))}
              </div>
            </SectionStage3D>

            {/* Single Featured Album Portrait (Foto Baju Merah) with 3D Tilt & Tap-to-Zoom */}
            <div className="mt-7">
              {GALLERY_ITEMS.map((item) => (
                <SectionStage3D key={item.id} delay={0.05}>
                  <div className="max-w-[330px] mx-auto">
                    <TiltCard3D maxTilt={6}>
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setLightboxItem(item)}
                        aria-label={`Perbesar foto: ${item.caption}`}
                        className="group relative w-full overflow-hidden rounded-2xl border border-[#A37E32]/30 bg-[#12100D] shadow-md shadow-black/15 cursor-pointer text-left block aspect-[2/3]"
                      >
                        <EditorialImage
                          src={item.src}
                          alt={item.alt}
                          className="w-full h-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-103"
                        />
                        <div className="absolute inset-x-0 bottom-0 px-4 py-3.5 bg-gradient-to-t from-[#080706]/85 via-[#080706]/30 to-transparent">
                          <p className="text-xs text-[#FAF8F3]/92 leading-snug text-center">
                            {item.caption}
                          </p>
                        </div>
                      </motion.button>
                    </TiltCard3D>
                  </div>
                </SectionStage3D>
              ))}
            </div>

            <div className="mt-10">
              <SectionSilkConnector />
            </div>
          </section>

          {/* 4. RANGKAIAN ACARA & PETA LOKASI GOOGLE MAPS EMBED */}
          <VenueMapSection />

          {/* 5. RSVP OTOMATIS & BUKU UCAPAN (GOOGLE APPS SCRIPT / SHEETS) */}
          <RsvpSection
            initialGuestName={guestName}
            onRsvpSuccess={handleRsvpSuccess}
          />

          {/* 6. TANDA KASIH, TURUT MENGUNDANG & PENUTUP */}
          <section className="px-6 py-12 bg-[#FAF8F3] text-center space-y-7">
            <SectionSilkConnector />

            {/* Tanda Kasih */}
            <SectionStage3D>
              <TiltCard3D maxTilt={5}>
                <div className="p-6 rounded-2xl bg-white border border-[#12100D]/10 space-y-3 shadow-xs">
                  <p className="text-xs tracking-[0.16em] text-[#A37E32] font-medium">
                    Tanda Kasih
                  </p>
                  <h2 className="font-editorial text-3xl text-[#12100D]">
                    Kirim Hadiah Digital
                  </h2>
                  <p className="text-xs text-[#635C50] leading-relaxed max-w-[30ch] mx-auto">
                    Doa restu Anda merupakan karunia yang sangat berarti bagi kami. Apabila
                    berkenan memberikan tanda kasih, dapat disampaikan melalui tautan berikut.
                  </p>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setGiftSheetOpen(true)}
                    className="mt-2 min-h-[46px] px-6 py-2.5 rounded-xl border border-[#A37E32]/40 bg-[#12100D] text-xs font-medium text-[#FAF8F3] inline-flex items-center justify-center gap-2 hover:bg-[#211D16] transition-colors cursor-pointer"
                  >
                    <Gift className="w-4 h-4 text-[#D4AF5A]" />
                    <span>Lihat Nomor Rekening</span>
                  </motion.button>
                </div>
              </TiltCard3D>
            </SectionStage3D>

            {/* Turut Mengundang (Interactive Tabbed Editorial Card) */}
            <SectionStage3D delay={0.06}>
              <div className="p-6 rounded-2xl bg-white border border-[#12100D]/10 space-y-4 shadow-xs text-left">
                <div className="text-center space-y-1">
                  <p className="text-xs tracking-[0.16em] text-[#A37E32] font-medium">
                    Keluarga Besar
                  </p>
                  <h2 className="font-editorial text-3xl text-[#12100D]">
                    Turut Mengundang
                  </h2>
                </div>

                <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#F2EDE2] rounded-xl">
                  <button
                    type="button"
                    onClick={() => setTurutTab('pria')}
                    className={`min-h-[40px] px-2.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      turutTab === 'pria'
                        ? 'bg-[#12100D] text-[#FAF8F3] shadow-xs border border-[#D4AF5A]/30'
                        : 'text-[#635C50] hover:text-[#12100D]'
                    }`}
                  >
                    Pihak Pria ({TURUT_MENGUNDANG.pria.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setTurutTab('wanita')}
                    className={`min-h-[40px] px-2.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      turutTab === 'wanita'
                        ? 'bg-[#12100D] text-[#FAF8F3] shadow-xs border border-[#D4AF5A]/30'
                        : 'text-[#635C50] hover:text-[#12100D]'
                    }`}
                  >
                    Pihak Wanita ({TURUT_MENGUNDANG.wanita.length})
                  </button>
                </div>

                <ol className="grid grid-cols-2 gap-x-4 gap-y-2 pt-1 text-xs text-[#1A1713]">
                  {(turutTab === 'pria'
                    ? TURUT_MENGUNDANG.pria
                    : TURUT_MENGUNDANG.wanita
                  ).map((name, idx) => (
                    <li key={name} className="flex items-baseline gap-1.5 leading-snug">
                      <span className="text-[11px] font-medium text-[#A37E32] tabular-nums shrink-0">
                        {idx + 1}.
                      </span>
                      <span className="truncate">{name}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </SectionStage3D>

            <SectionStage3D delay={0.1}>
              <footer className="pt-8 pb-8 space-y-4">
                <MonogramCrest />
                <p className="text-xs text-[#635C50] leading-[1.8] max-w-[34ch] mx-auto">
                  {COUPLE.closingMessage}
                </p>
                <p className="text-xs font-medium text-[#12100D]">
                  {COUPLE.closingSalam}
                </p>
                <div className="space-y-1 pt-2">
                  <p className="text-[11px] text-[#635C50] tracking-wide">
                    Kami yang berbahagia,
                  </p>
                  <p className="font-editorial text-4xl text-[#12100D]">
                    {COUPLE.groomShort}{' '}
                    <span className="italic text-[#A37E32]">&amp;</span>{' '}
                    {COUPLE.brideShort}
                  </p>
                  <p className="text-[11px] text-[#635C50] tracking-widest tabular-nums">
                    {COUPLE.weddingDateCompact}
                  </p>
                </div>
                <p className="pt-4 text-[11px] text-[#635C50]/75 leading-relaxed max-w-[30ch] mx-auto">
                  {COUPLE.footnote}
                </p>
              </footer>
            </SectionStage3D>
          </section>
        </main>

        {/* Thumb-Zone Bottom Navigation Dock */}
        {opened && (
          <MobileBottomNav
            activeSection={activeSection}
            onSelectSection={handleSelectSection}
          />
        )}

        {/* Digital Envelope Bottom Sheet */}
        <GiftSheet open={giftSheetOpen} onClose={() => setGiftSheetOpen(false)} />

        {/* Editorial Gallery Lightbox (solid overlay over WebGL) */}
        <AnimatePresence>
          {lightboxItem && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setLightboxItem(null)}
              role="dialog"
              aria-modal="true"
              aria-label={lightboxItem.caption}
              className="fixed inset-0 z-50 bg-[#080706]/95 flex items-center justify-center p-5"
            >
              <motion.div
                initial={{ scale: 0.92, opacity: 0, y: 12 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.94, opacity: 0, y: 8 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-[390px] space-y-3"
              >
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setLightboxItem(null)}
                    aria-label="Tutup foto"
                    className="w-11 h-11 rounded-full bg-white/12 text-[#FAF8F3] border border-[#D4AF5A]/30 flex items-center justify-center hover:bg-white/20 cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div className="rounded-2xl overflow-hidden border border-[#D4AF5A]/30 bg-[#12100D]">
                  <EditorialImage
                    src={lightboxItem.src}
                    alt={lightboxItem.alt}
                    className="w-full max-h-[70dvh] object-contain bg-[#080706]"
                  />
                </div>
                <p className="text-center text-xs text-[#FAF8F3]/85 px-2">
                  {lightboxItem.caption}
                </p>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
