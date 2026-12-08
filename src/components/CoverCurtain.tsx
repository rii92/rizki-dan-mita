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
 * 3D Dual-Silk Gate & Wax-Seal Unfold Cover Curtain.
 * On tap, the wax-seal crest unlocks in 3D rotation while upper and lower
 * silk doors part with perspective depth to reveal the 3D wedding stage beneath.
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
      className="fixed inset-0 z-50 flex justify-center bg-[#0F1714]"
    >
      <motion.div
        exit={
          prefersReducedMotion
            ? { opacity: 0 }
            : {
                scale: 1.06,
                rotateX: 12,
                y: '-100%',
                transition: { duration: 0.85, ease: [0.16, 1, 0.3, 1] },
              }
        }
        style={{ transformOrigin: '50% 0%', transformStyle: 'preserve-3d' }}
        className="relative w-full max-w-[430px] min-h-dvh h-full overflow-hidden flex flex-col justify-between bg-[#16221D] will-change-transform"
      >
        {/* Full-bleed editorial portrait with gentle Ken Burns drift */}
        <motion.div
          initial={{ scale: 1.09 }}
          animate={prefersReducedMotion ? { scale: 1 } : { scale: [1.06, 1, 1.03] }}
          transition={{ duration: 16, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}
          className="absolute inset-0 will-change-transform"
        >
          <EditorialImage
            src={WEDDING_IMAGES.cover}
            alt="Potret prewedding Mitasari dan Muhammad Rizki"
            loading="eager"
            className="w-full h-full object-cover object-top"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0F1714]/65 via-[#0F1714]/20 to-[#0F1714]/94" />
        </motion.div>

        {/* Subtle drifting jasmine petals */}
        <AmbientPetals tone="light" />

        {/* Delicate 3D inset architectural frame that expands when unlocking */}
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0, scale: 0.96 }}
          animate={
            unlocking
              ? { opacity: 0, scale: 1.05 }
              : { opacity: 1, scale: 1 }
          }
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-none absolute inset-4 rounded-2xl border border-[#C6A86E]/30 z-10"
        />

        {/* Top Crest & Subtitle */}
        <motion.div
          initial={{ opacity: 0, y: -14 }}
          animate={
            unlocking
              ? { opacity: 0, y: -24, rotateY: 180 }
              : { opacity: 1, y: 0, rotateY: 0 }
          }
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 pt-11 px-6 flex flex-col items-center text-center"
        >
          <MonogramCrest light />
          <p className="mt-4 text-xs tracking-[0.2em] text-[#FAF9F6]/85 font-medium">
            The Wedding Of
          </p>
        </motion.div>

        {/* Bottom Focal Anchor: Couple Names + Guest Salutation + 3D Shimmer CTA */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={unlocking ? { opacity: 0, y: 36 } : { opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 px-8 pb-11 pt-16 text-center text-[#FAF9F6]"
        >
          <motion.h1
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="font-editorial text-[46px] leading-[1.04] font-normal tracking-tight text-[#FAF9F6]"
          >
            {COUPLE.brideShort}{' '}
            <span className="italic text-[#C6A86E] font-normal">&amp;</span>{' '}
            {COUPLE.groomShort}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.65, delay: 0.42 }}
            className="mt-2.5 text-sm tracking-[0.16em] text-[#FAF9F6]/85 tabular-nums"
          >
            {COUPLE.weddingDateCompact}
          </motion.p>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.65, delay: 0.46 }}
            className="mt-1 text-xs text-[#C6A86E] tracking-wide"
          >
            {COUPLE.venueShort}
          </motion.p>

          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.65, delay: 0.48, ease: [0.16, 1, 0.3, 1] }}
            className="my-5 h-px w-16 bg-[#C6A86E]/55 mx-auto"
          />

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.54 }}
            className="space-y-1 mb-7"
          >
            <p className="text-xs text-[#FAF9F6]/75">Kepada Yth. Bapak/Ibu/Saudara/i</p>
            <p className="font-editorial text-2xl text-[#FAF9F6] tracking-wide">
              {guestName}
            </p>
          </motion.div>

          <motion.button
            type="button"
            onClick={handleOpenClick}
            whileHover={{ y: -2, scale: 1.01 }}
            whileTap={{ scale: 0.96 }}
            className="relative overflow-hidden w-full min-h-[50px] px-6 py-3.5 rounded-xl bg-[#FAF9F6] text-[#16221D] font-medium text-sm tracking-wide flex items-center justify-center gap-2.5 shadow-xl shadow-black/30 hover:bg-[#F2F0EB] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6A86E]"
          >
            {!prefersReducedMotion && (
              <motion.span
                aria-hidden="true"
                initial={{ x: '-140%' }}
                animate={{ x: '240%' }}
                transition={{ duration: 2.8, repeat: Infinity, repeatDelay: 2.2, ease: 'easeInOut' }}
                className="pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-[#C6A86E]/30 to-transparent skew-x-[-20deg]"
              />
            )}
            <MailOpen className="w-4 h-4 text-[#9C7C46] relative z-10" aria-hidden="true" />
            <span className="whitespace-nowrap relative z-10">Buka Undangan</span>
          </motion.button>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
