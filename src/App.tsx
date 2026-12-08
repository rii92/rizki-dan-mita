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
import { VenueMapSection, type ResolvedVenue } from './components/VenueMapSection';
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
  const raw = params.get('to') || params.get('tamu') || '';
  const cleaned = raw.trim().slice(0, 60);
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
          className="font-editorial text-3xl text-[#FAF9F6] tabular-nums leading-none block"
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
          className="w-[2.5px] h-full rounded-full bg-[#C6A86E]"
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
  const [resolvedVenue, setResolvedVenue] = useState<ResolvedVenue | null>(null);
  const [turutTab, setTurutTab] = useState<'wanita' | 'pria'>('wanita');

  // Google Maps Platform demo key quota notice state
  const [mapsQuotaReached, setMapsQuotaReached] = useState(false);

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

  // Listen for Google Maps Platform quota events
  useEffect(() => {
    const handleQuota = () => setMapsQuotaReached(true);
    window.addEventListener('gmp-quota-exceeded', handleQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuota);
  }, []);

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
    <div className="min-h-dvh w-full bg-[#0F1714] flex justify-center">
      {/* Strictly Mobile-Only Frame (max-w-[430px]) */}
      <div className="relative w-full max-w-[430px] min-h-dvh bg-[#FAF9F6] text-[#1A211E] shadow-2xl shadow-black/50 overflow-x-clip">
        {/* Continuous Scroll-Choreographed 3D Three.js Stage (Safe-Zone Rings & Edge Petals) */}
        <WeddingScene3D
          opened={opened}
          hidden={giftSheetOpen || Boolean(lightboxItem)}
          celebrationTrigger={celebrationTrigger}
        />

        {/* Ultra-thin champagne scroll progress hairline */}
        {opened && (
          <motion.div
            aria-hidden="true"
            style={{ scaleX: smoothProgress, transformOrigin: '0% 50%' }}
            className="fixed top-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] h-[2px] bg-[#C6A86E] z-40 pointer-events-none"
          />
        )}

        {/* Required Google Maps Platform Demo Quota Banner (Section 8 Case A) */}
        {mapsQuotaReached && (
          <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs text-center sticky top-0 z-50 shadow-sm">
            <span>
              Google Maps Platform quota reached. If you are the app owner, visit{' '}
              <a
                href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-semibold text-amber-950 hover:text-amber-800"
              >
                maps developer site
              </a>{' '}
              for instructions to update your account.
            </span>
          </div>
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
            className="fixed top-4 right-4 sm:right-[max(1rem,calc(50%-215px+1rem))] z-30 w-11 h-11 rounded-full bg-[#16221D]/92 text-[#FAF9F6] border border-[#C6A86E]/35 flex items-center justify-center shadow-lg hover:bg-[#16221D] transition-colors cursor-pointer"
          >
            {musicOn ? (
              <SoundwaveBars />
            ) : (
              <VolumeX className="w-4 h-4 text-[#FAF9F6]/70" />
            )}
          </motion.button>
        )}

        {/* Main Scrollable Mobile Invitation Content */}
        <main className="relative z-10 pb-24">
          {/* 1. HERO & LIVE COUNTDOWN */}
          <section id="beranda" ref={heroContainerRef} className="relative">
            <div className="relative h-[80dvh] min-h-[550px] max-h-[700px] overflow-hidden bg-[#16221D]">
              <motion.div
                style={{ y: heroImageY, scale: heroScale }}
                className="absolute inset-0 will-change-transform"
              >
                <EditorialImage
                  src={WEDDING_IMAGES.hero}
                  alt="Potret mempelai Mitasari dan Muhammad Rizki"
                  loading="eager"
                  className="w-full h-full object-cover object-top"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-[#0F1714]/45 via-[#0F1714]/12 to-[#16221D]" />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={opened ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
                transition={{ duration: 0.85, delay: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="relative z-10 h-full flex flex-col justify-end px-7 pb-10 text-center text-[#FAF9F6]"
              >
                <p className="text-xs tracking-[0.22em] text-[#C6A86E] font-medium">
                  The Wedding Of
                </p>
                <h1 className="font-editorial text-[48px] leading-[1.03] mt-2 font-normal">
                  {COUPLE.brideShort}{' '}
                  <span className="italic text-[#C6A86E]">&amp;</span>{' '}
                  {COUPLE.groomShort}
                </h1>
                <p className="mt-3 text-sm text-[#FAF9F6]/90 tracking-wide">
                  {COUPLE.weddingDateDisplay}
                </p>
                <p className="mt-1 text-xs text-[#C6A86E]/90">
                  {COUPLE.venueShort}
                </p>
                <button
                  type="button"
                  onClick={() => handleSelectSection('mempelai')}
                  aria-label="Gulir ke profil mempelai"
                  className="mt-6 mx-auto min-w-[44px] min-h-[44px] flex items-center justify-center text-[#FAF9F6]/70 hover:text-[#FAF9F6] transition-colors cursor-pointer"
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

            {/* Countdown & Opening Verse on Deep Pine Surface */}
            <div className="bg-[#16221D] text-[#FAF9F6] px-6 pt-4 pb-8 text-center">
              <SectionStage3D>
                <TiltCard3D maxTilt={5}>
                  <div className="grid grid-cols-4 gap-2 py-4 px-2 rounded-2xl bg-white/6 border border-white/12">
                    {[
                      { value: countdown.days, label: 'Hari' },
                      { value: countdown.hours, label: 'Jam' },
                      { value: countdown.minutes, label: 'Menit' },
                      { value: countdown.seconds, label: 'Detik' },
                    ].map((unit) => (
                      <div key={unit.label} className="space-y-1">
                        <AnimatedDigit value={String(unit.value).padStart(2, '0')} />
                        <p className="text-[11px] text-[#FAF9F6]/65 tracking-wide">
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
                onClick={() =>
                  downloadWeddingCalendarIcs(
                    resolvedVenue?.displayName,
                    resolvedVenue?.formattedAddress
                  )
                }
                className="mt-4 w-full min-h-[46px] px-4 py-3 rounded-xl bg-[#FAF9F6]/10 hover:bg-[#FAF9F6]/16 border border-white/12 text-xs font-medium text-[#FAF9F6] flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <CalendarPlus className="w-4 h-4 text-[#C6A86E]" />
                <span>Simpan Tanggal ke Kalender</span>
              </motion.button>

              <BotanicalDivider light />

              <SectionStage3D delay={0.08}>
                <blockquote className="text-xs leading-[1.85] text-[#FAF9F6]/82 max-w-[34ch] mx-auto font-normal">
                  &ldquo;Dan di antara tanda-tanda kebesaran-Nya ialah Dia menciptakan
                  pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan
                  merasa tenteram kepadanya, dan Dia menjadikan di antaramu rasa kasih dan
                  sayang.&rdquo;
                </blockquote>
                <p className="mt-3 text-[11px] tracking-[0.14em] text-[#C6A86E]">
                  QS. Ar-Rum · Ayat 21
                </p>
              </SectionStage3D>

              <div className="mt-4">
                <SectionSilkConnector light />
              </div>
            </div>
          </section>

          {/* 2. MEMPELAI (OFFICIAL INVITATION OPENING & COUPLE SPREAD) */}
          <section id="mempelai" className="px-6 py-14 bg-[#FAF9F6] scroll-mt-4">
            <SectionStage3D className="text-center">
              <p className="text-xs tracking-[0.14em] text-[#9C7C46] font-medium">
                {COUPLE.greeting}
              </p>
              <h2 className="font-editorial text-4xl text-[#16221D] mt-2 leading-tight">
                {COUPLE.brideShort} &amp; {COUPLE.groomShort}
              </h2>
              <BotanicalDivider />
              <p className="text-xs text-[#58615C] leading-[1.8] max-w-[34ch] mx-auto">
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
                      className="absolute -inset-2 rounded-t-[130px] rounded-b-3xl border border-[#9C7C46]/35 pointer-events-none"
                    />
                    <div className="w-full h-full rounded-t-[122px] rounded-b-2xl overflow-hidden border border-[#16221D]/10 bg-[#EFECE5] shadow-md shadow-[#16221D]/8">
                      <EditorialImage
                        src={WEDDING_IMAGES.coupleStudio}
                        alt={`Potret studio ${COUPLE.brideFull} dan ${COUPLE.groomFull}`}
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                  </div>
                </TiltCard3D>
              </div>
            </SectionStage3D>

            {/* Bride & Groom Official Details */}
            <div className="mt-10 space-y-7 text-center">
              <SectionStage3D>
                <div className="p-6 rounded-2xl bg-white border border-[#16221D]/8 space-y-2 shadow-xs">
                  <p className="text-[11px] tracking-[0.18em] text-[#9C7C46] font-medium">
                    Mempelai Wanita
                  </p>
                  <h3 className="font-editorial text-[32px] leading-tight text-[#16221D]">
                    {COUPLE.brideFull}
                  </h3>
                  <p className="text-xs text-[#58615C] leading-relaxed max-w-[28ch] mx-auto">
                    {COUPLE.brideParents}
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
                <span className="h-px w-16 bg-[#16221D]/12" />
                <span className="font-editorial italic text-3xl text-[#9C7C46]">&amp;</span>
                <span className="h-px w-16 bg-[#16221D]/12" />
              </motion.div>

              <SectionStage3D>
                <div className="p-6 rounded-2xl bg-white border border-[#16221D]/8 space-y-2 shadow-xs">
                  <p className="text-[11px] tracking-[0.18em] text-[#9C7C46] font-medium">
                    Mempelai Pria
                  </p>
                  <h3 className="font-editorial text-[32px] leading-tight text-[#16221D]">
                    {COUPLE.groomFull}
                  </h3>
                  <p className="text-xs text-[#58615C] leading-relaxed max-w-[28ch] mx-auto">
                    {COUPLE.groomParents}
                  </p>
                </div>
              </SectionStage3D>
            </div>

            <div className="mt-10">
              <SectionSilkConnector />
            </div>
          </section>

          {/* 3. KISAH KAMI & GALERI EDITORIAL */}
          <section className="px-6 py-14 bg-[#F2F0EB]">
            <SectionStage3D className="text-center">
              <p className="text-xs tracking-[0.18em] text-[#9C7C46] font-medium">
                Perjalanan Cinta
              </p>
              <h2 className="font-editorial text-4xl text-[#16221D] mt-2 leading-tight">
                Kisah &amp; Galeri
              </h2>
              <BotanicalDivider />
            </SectionStage3D>

            {/* Clean Editorial Timeline with animated chapter stagger */}
            <SectionStage3D className="mt-6">
              <div className="bg-white rounded-2xl border border-[#16221D]/10 divide-y divide-[#16221D]/8 overflow-hidden">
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
                      <h3 className="font-editorial text-2xl text-[#16221D]">
                        {chapter.title}
                      </h3>
                      <span className="text-xs font-medium text-[#9C7C46] tabular-nums shrink-0">
                        {chapter.year}
                      </span>
                    </div>
                    <p className="text-xs text-[#58615C] leading-relaxed">
                      {chapter.body}
                    </p>
                  </motion.div>
                ))}
              </div>
            </SectionStage3D>

            {/* Interactive Tap-to-Zoom 3D Tilt Photo Grid */}
            <div className="mt-6 grid grid-cols-2 gap-3">
              {GALLERY_ITEMS.map((item, idx) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 20, scale: 0.96 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.6, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
                  className={item.aspect === 'landscape' ? 'col-span-2' : 'col-span-1'}
                >
                  <TiltCard3D maxTilt={6}>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.97 }}
                      onClick={() => setLightboxItem(item)}
                      aria-label={`Perbesar foto: ${item.caption}`}
                      className={`group relative w-full overflow-hidden rounded-2xl border border-[#16221D]/10 bg-[#EAE6DD] cursor-pointer text-left block ${
                        item.aspect === 'landscape' ? 'aspect-[4/3]' : 'aspect-[3/4]'
                      }`}
                    >
                      <EditorialImage
                        src={item.src}
                        alt={item.alt}
                        className="w-full h-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                      <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-[#0F1714]/78 via-[#0F1714]/22 to-transparent">
                        <p className="text-[11px] text-[#FAF9F6]/90 leading-snug line-clamp-1">
                          {item.caption}
                        </p>
                      </div>
                    </motion.button>
                  </TiltCard3D>
                </motion.div>
              ))}
            </div>

            <div className="mt-10">
              <SectionSilkConnector />
            </div>
          </section>

          {/* 4. RANGKAIAN ACARA & PETA LOKASI INTERAKTIF GOOGLE MAPS */}
          <VenueMapSection onVenueChange={setResolvedVenue} />

          {/* 5. RSVP OTOMATIS & BUKU UCAPAN (GOOGLE APPS SCRIPT / SHEETS) */}
          <RsvpSection
            initialGuestName={guestName}
            onRsvpSuccess={handleRsvpSuccess}
          />

          {/* 6. TANDA KASIH, TURUT MENGUNDANG & PENUTUP */}
          <section className="px-6 py-12 bg-[#FAF9F6] text-center space-y-7">
            <SectionSilkConnector />

            {/* Tanda Kasih */}
            <SectionStage3D>
              <TiltCard3D maxTilt={5}>
                <div className="p-6 rounded-2xl bg-white border border-[#16221D]/10 space-y-3 shadow-xs">
                  <p className="text-xs tracking-[0.16em] text-[#9C7C46] font-medium">
                    Tanda Kasih
                  </p>
                  <h2 className="font-editorial text-3xl text-[#16221D]">
                    Kirim Hadiah Digital
                  </h2>
                  <p className="text-xs text-[#58615C] leading-relaxed max-w-[30ch] mx-auto">
                    Doa restu Anda merupakan karunia yang sangat berarti bagi kami. Apabila
                    berkenan memberikan tanda kasih, dapat disampaikan melalui tautan berikut.
                  </p>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setGiftSheetOpen(true)}
                    className="mt-2 min-h-[46px] px-6 py-2.5 rounded-xl border border-[#16221D]/18 bg-[#FAF9F6] text-xs font-medium text-[#16221D] inline-flex items-center justify-center gap-2 hover:bg-[#F2F0EB] transition-colors cursor-pointer"
                  >
                    <Gift className="w-4 h-4 text-[#9C7C46]" />
                    <span>Lihat Nomor Rekening</span>
                  </motion.button>
                </div>
              </TiltCard3D>
            </SectionStage3D>

            {/* Turut Mengundang (Interactive Tabbed Editorial Card) */}
            <SectionStage3D delay={0.06}>
              <div className="p-6 rounded-2xl bg-white border border-[#16221D]/10 space-y-4 shadow-xs text-left">
                <div className="text-center space-y-1">
                  <p className="text-xs tracking-[0.16em] text-[#9C7C46] font-medium">
                    Keluarga Besar
                  </p>
                  <h2 className="font-editorial text-3xl text-[#16221D]">
                    Turut Mengundang
                  </h2>
                </div>

                <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#F2F0EB] rounded-xl">
                  <button
                    type="button"
                    onClick={() => setTurutTab('wanita')}
                    className={`min-h-[40px] px-2.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      turutTab === 'wanita'
                        ? 'bg-[#16221D] text-[#FAF9F6] shadow-xs'
                        : 'text-[#58615C] hover:text-[#16221D]'
                    }`}
                  >
                    Pihak Wanita ({TURUT_MENGUNDANG.wanita.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setTurutTab('pria')}
                    className={`min-h-[40px] px-2.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      turutTab === 'pria'
                        ? 'bg-[#16221D] text-[#FAF9F6] shadow-xs'
                        : 'text-[#58615C] hover:text-[#16221D]'
                    }`}
                  >
                    Pihak Pria ({TURUT_MENGUNDANG.pria.length})
                  </button>
                </div>

                <ol className="grid grid-cols-2 gap-x-4 gap-y-2 pt-1 text-xs text-[#1A211E]">
                  {(turutTab === 'wanita'
                    ? TURUT_MENGUNDANG.wanita
                    : TURUT_MENGUNDANG.pria
                  ).map((name, idx) => (
                    <li key={name} className="flex items-baseline gap-1.5 leading-snug">
                      <span className="text-[11px] font-medium text-[#9C7C46] tabular-nums shrink-0">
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
                <p className="text-xs text-[#58615C] leading-[1.8] max-w-[34ch] mx-auto">
                  {COUPLE.closingMessage}
                </p>
                <p className="text-xs font-medium text-[#16221D]">
                  {COUPLE.closingSalam}
                </p>
                <div className="space-y-1 pt-2">
                  <p className="text-[11px] text-[#58615C] tracking-wide">
                    Kami yang berbahagia,
                  </p>
                  <p className="font-editorial text-4xl text-[#16221D]">
                    {COUPLE.brideShort}{' '}
                    <span className="italic text-[#9C7C46]">&amp;</span>{' '}
                    {COUPLE.groomShort}
                  </p>
                  <p className="text-[11px] text-[#58615C] tracking-widest tabular-nums">
                    {COUPLE.weddingDateCompact}
                  </p>
                </div>
                <p className="pt-4 text-[11px] text-[#58615C]/75 leading-relaxed max-w-[30ch] mx-auto">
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
              className="fixed inset-0 z-50 bg-[#0F1714]/94 flex items-center justify-center p-5"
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
                    className="w-11 h-11 rounded-full bg-white/12 text-[#FAF9F6] flex items-center justify-center hover:bg-white/20 cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div className="rounded-2xl overflow-hidden border border-white/15 bg-[#16221D]">
                  <EditorialImage
                    src={lightboxItem.src}
                    alt={lightboxItem.alt}
                    className="w-full max-h-[70dvh] object-contain bg-[#0F1714]"
                  />
                </div>
                <p className="text-center text-xs text-[#FAF9F6]/85 px-2">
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
