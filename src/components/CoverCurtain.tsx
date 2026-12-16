import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { MailOpen } from 'lucide-react';
import { COUPLE, WEDDING_IMAGES } from '../data/weddingData';
import { EditorialImage, MonogramCrest } from './BotanicalOrnament';
import { AmbientPetals } from './AmbientPetals';

interface CoverCurtainProps {
  guestName: string;
  onOpen: () => void;
}

/**
 * Non-photo editorial obsidian black velvet & gold-foil botanical arch invitation cover.
 * All typography and the wax-seal monogram rest inside the quiet obsidian black arch.
 */
export function CoverCurtain({ guestName, onOpen }: CoverCurtainProps) {
  const prefersReducedMotion = useReducedMotion();
  const [unlocking, setUnlocking] = useState(false);

  const handleOpenClick = () => {
    if (unlocking) return;
    setUnlocking(true);
    window.setTimeout(() => {
      onOpen();
    }, prefersReducedMotion ? 50 : 280);
  };

  return (
    <motion.div
      key="wedding-cover-curtain"
      initial={{ opacity: 1 }}
      exit={{
        opacity: 0,
        transition: { duration: 0.78, ease: [0.16, 1, 0.3, 1] },
      }}
      style={{ perspective: '1400px' }}
      className="fixed inset-0 z-50 flex justify-center bg-[#080706]"
    >
      <motion.div
        exit={
          prefersReducedMotion
            ? { opacity: 0 }
            : {
                scale: 1.05,
                rotateX: 10,
                y: '-100%',
                transition: { duration: 0.85, ease: [0.16, 1, 0.3, 1] },
              }
        }
        style={{ transformOrigin: '50% 0%', transformStyle: 'preserve-3d' }}
        className="relative w-full max-w-[430px] min-h-dvh h-full overflow-hidden flex flex-col justify-between bg-[#0B0A08] will-change-transform"
      >
        {/* Bespoke Non-Photo Obsidian Black Velvet & Gold-Foil Botanical Arch Cover */}
        <motion.div
          initial={{ scale: 1.04 }}
          animate={prefersReducedMotion ? { scale: 1 } : { scale: [1.03, 1, 1.02] }}
          transition={{ duration: 18, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}
          className="absolute inset-0 will-change-transform"
        >
          <EditorialImage
            src={WEDDING_IMAGES.cover}
            alt="Sampul undangan pernikahan botani beludru hitam dan emas"
            loading="eager"
            className="w-full h-full object-cover object-center"
          />
          {/* Subtle interior depth vignette keeping typography razor-sharp inside the obsidian arch */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#080706]/25 via-[#080706]/15 to-[#080706]/72" />
        </motion.div>

        {/* Subtle drifting golden petals */}
        <AmbientPetals tone="gold" />

        {/* Top Crest & Subtitle nestled inside the upper obsidian arch */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={
            unlocking
              ? { opacity: 0, y: -22, rotateY: 180 }
              : { opacity: 1, y: 0, rotateY: 0 }
          }
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 pt-[18dvh] px-10 flex flex-col items-center text-center"
        >
          <MonogramCrest light />
          <p className="mt-4 text-xs tracking-[0.22em] text-[#E8CE8B] font-medium">
            The Wedding Of
          </p>
          <motion.h1
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="font-editorial text-[48px] leading-[1.04] mt-3 font-normal tracking-tight text-[#FAF8F3]"
          >
            {COUPLE.groomShort}{' '}
            <span className="italic text-[#D4AF5A] font-normal">&amp;</span>{' '}
            {COUPLE.brideShort}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.65, delay: 0.38 }}
            className="mt-3 text-sm tracking-[0.18em] text-[#FAF8F3]/88 tabular-nums"
          >
            {COUPLE.weddingDateCompact}
          </motion.p>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.65, delay: 0.44 }}
            className="mt-1.5 text-xs text-[#D4AF5A] tracking-wide"
          >
            {COUPLE.venueShort}
          </motion.p>
        </motion.div>

        {/* Bottom Focal Anchor inside lower obsidian arch: Guest Salutation + Gold CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={unlocking ? { opacity: 0, y: 32 } : { opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 px-11 pb-12 pt-6 text-center text-[#FAF8F3]"
        >
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.65, delay: 0.48, ease: [0.16, 1, 0.3, 1] }}
            className="mb-5 h-px w-16 bg-[#D4AF5A]/65 mx-auto"
          />

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.54 }}
            className="space-y-1 mb-6"
          >
            <p className="text-xs text-[#FAF8F3]/75">Kepada Yth. Bapak/Ibu/Saudara/i</p>
            <p className="font-editorial text-2xl text-[#FAF8F3] tracking-wide leading-snug">
              {guestName}
            </p>
          </motion.div>

          <motion.button
            type="button"
            onClick={handleOpenClick}
            whileHover={{ y: -2, scale: 1.01 }}
            whileTap={{ scale: 0.96 }}
            className="relative overflow-hidden w-full min-h-[50px] px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#E6C77A] via-[#D4AF5A] to-[#C29B44] text-[#0D0B08] font-semibold text-sm tracking-wide flex items-center justify-center gap-2.5 shadow-xl shadow-black/50 hover:brightness-105 transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8CE8B]"
          >
            {!prefersReducedMotion && (
              <motion.span
                aria-hidden="true"
                initial={{ x: '-140%' }}
                animate={{ x: '240%' }}
                transition={{ duration: 2.8, repeat: Infinity, repeatDelay: 2.2, ease: 'easeInOut' }}
                className="pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/35 to-transparent skew-x-[-20deg]"
              />
            )}
            <MailOpen className="w-4 h-4 text-[#12100D] relative z-10" aria-hidden="true" />
            <span className="whitespace-nowrap relative z-10">Buka Undangan</span>
          </motion.button>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
