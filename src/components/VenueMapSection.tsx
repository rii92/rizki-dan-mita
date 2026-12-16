import { useState } from 'react';
import {
  CalendarPlus,
  Check,
  Clock,
  Copy,
  ExternalLink,
  MapPin,
  Navigation,
} from 'lucide-react';
import { motion } from 'motion/react';
import {
  WEDDING_EVENTS,
  WEDDING_MAP,
  downloadWeddingCalendarIcs,
  type WeddingEventItem,
} from '../data/weddingData';
import { BotanicalDivider } from './BotanicalOrnament';
import { SectionStage3D, TiltCard3D } from './MotionPrimitives';

export function VenueMapSection() {
  const [selectedEventId, setSelectedEventId] = useState<'akad' | 'resepsi'>('akad');
  const [copiedAddress, setCopiedAddress] = useState(false);

  const activeEvent: WeddingEventItem =
    WEDDING_EVENTS.find((ev) => ev.id === selectedEventId) || WEDDING_EVENTS[0];

  const handleCopyAddress = async () => {
    const text = `${WEDDING_MAP.venueName}, ${WEDDING_MAP.venueAddress}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedAddress(true);
      window.setTimeout(() => setCopiedAddress(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <section id="acara" className="px-6 py-14 bg-[#FAF8F3] scroll-mt-4">
      <div className="text-center">
        <p className="text-xs tracking-[0.18em] text-[#A37E32] font-medium">
          Rangkaian Acara
        </p>
        <h2 className="font-editorial text-4xl text-[#12100D] mt-2 leading-tight">
          Waktu &amp; Lokasi
        </h2>
        <BotanicalDivider />
      </div>

      {/* Interactive Event Switcher (Segmented Control) */}
      <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#F2EDE2] rounded-xl mb-6">
        {WEDDING_EVENTS.map((ev) => {
          const isActive = ev.id === selectedEventId;
          return (
            <button
              key={ev.id}
              type="button"
              onClick={() => setSelectedEventId(ev.id)}
              className={`min-h-[44px] px-3 py-2 rounded-lg text-xs font-medium transition-all cursor-pointer whitespace-nowrap ${
                isActive
                  ? 'bg-[#12100D] text-[#FAF8F3] shadow-xs border border-[#D4AF5A]/30'
                  : 'text-[#635C50] hover:text-[#12100D]'
              }`}
            >
              {ev.title}
            </button>
          );
        })}
      </div>

      {/* Selected Event Schedule Card with 3D Interactive Tilt */}
      <SectionStage3D className="mb-8">
        <TiltCard3D maxTilt={6}>
          <motion.div
            key={activeEvent.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="p-5 rounded-2xl bg-white border border-[#12100D]/10 space-y-4 shadow-xs"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-editorial text-2xl text-[#12100D]">
                  {activeEvent.title}
                </h3>
                <p className="text-xs text-[#635C50] mt-0.5">{activeEvent.roomNote}</p>
              </div>
              <button
                type="button"
                onClick={() =>
                  downloadWeddingCalendarIcs(
                    WEDDING_MAP.venueName,
                    WEDDING_MAP.venueAddress
                  )
                }
                aria-label="Simpan jadwal ke kalender"
                className="min-h-[44px] px-3 py-2 rounded-xl bg-[#F2EDE2] text-[#12100D] text-xs font-medium flex items-center gap-1.5 hover:bg-[#E8E1D2] transition-colors cursor-pointer shrink-0 whitespace-nowrap"
              >
                <CalendarPlus className="w-3.5 h-3.5 text-[#A37E32]" />
                <span>Kalender</span>
              </button>
            </div>

            <div className="h-px bg-[#12100D]/8" />

            <div className="space-y-2.5 text-sm text-[#1A1713]">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#635C50]">
                <Clock className="w-4 h-4 text-[#A37E32] shrink-0" />
                <span className="text-[#12100D] font-medium">{activeEvent.dateLabel}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{activeEvent.timeLabel}</span>
              </div>
              <div className="flex items-start gap-2.5 text-xs text-[#635C50] leading-relaxed">
                <MapPin className="w-4 h-4 text-[#A37E32] shrink-0 mt-0.5" />
                <span>
                  <span className="text-[#12100D] font-medium">{activeEvent.venueName}</span>
                  {' — '}
                  {activeEvent.venueAddress}
                </span>
              </div>
            </div>
          </motion.div>
        </TiltCard3D>
      </SectionStage3D>

      {/* Google Maps Standard Embed (No API Key Required) */}
      <div id="lokasi" className="scroll-mt-8 space-y-4">
        <div className="space-y-1">
          <p className="text-xs text-[#A37E32] font-medium tracking-[0.14em]">
            Peta Lokasi Acara
          </p>
          <h3 className="font-editorial text-3xl text-[#12100D]">
            {WEDDING_MAP.venueName}
          </h3>
          <p className="text-xs text-[#635C50] leading-relaxed">
            {WEDDING_MAP.venueAddress}
          </p>
        </div>

        <SectionStage3D delay={0.05}>
          <div className="relative h-[320px] w-full rounded-2xl overflow-hidden border border-[#A37E32]/28 bg-[#EAE3D5] shadow-xs">
            <iframe
              title={`Peta Lokasi ${WEDDING_MAP.venueName}`}
              src={WEDDING_MAP.embedUrl}
              className="w-full h-full border-0"
              allowFullScreen
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
            />
          </div>
        </SectionStage3D>

        {/* Primary & Secondary Location Actions */}
        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <a
            href={WEDDING_MAP.directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[46px] px-4 py-3 rounded-xl bg-[#12100D] border border-[#D4AF5A]/30 text-[#FAF8F3] text-xs font-medium flex items-center justify-center gap-2 hover:bg-[#211D16] transition-colors whitespace-nowrap"
          >
            <Navigation className="w-3.5 h-3.5 text-[#D4AF5A]" />
            <span>Petunjuk Arah</span>
            <ExternalLink className="w-3 h-3 opacity-70" />
          </a>

          <button
            type="button"
            onClick={handleCopyAddress}
            className="min-h-[46px] px-4 py-3 rounded-xl border border-[#12100D]/15 bg-white text-[#12100D] text-xs font-medium flex items-center justify-center gap-2 hover:bg-[#F2EDE2] transition-colors cursor-pointer whitespace-nowrap"
          >
            {copiedAddress ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#A37E32]" />
                <span>Alamat Tersalin</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-[#A37E32]" />
                <span>Salin Alamat</span>
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
