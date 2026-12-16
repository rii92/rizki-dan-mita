import { useState } from 'react';
import { motion } from 'motion/react';
import { COUPLE } from '../data/weddingData';

export function BotanicalDivider({ light = false }: { light?: boolean }) {
  const stroke = light ? 'rgba(212, 175, 90, 0.78)' : 'rgba(163, 126, 50, 0.72)';
  const line = light ? 'rgba(212, 175, 90, 0.28)' : 'rgba(18, 16, 13, 0.14)';

  return (
    <div className="flex items-center justify-center gap-3 my-6" aria-hidden="true">
      <motion.span
        initial={{ scaleX: 0, opacity: 0 }}
        whileInView={{ scaleX: 1, opacity: 1 }}
        viewport={{ once: true, amount: 0.5 }}
        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        style={{ backgroundColor: line, transformOrigin: 'right center' }}
        className="h-px w-12"
      />
      <svg width="28" height="16" viewBox="0 0 28 16" fill="none">
        <motion.path
          d="M2 8C7 8 11 4 14 2C17 4 21 8 26 8C21 8 17 12 14 14C11 12 7 8 2 8Z"
          stroke={stroke}
          strokeWidth="1"
          initial={{ pathLength: 0, opacity: 0.2 }}
          whileInView={{ pathLength: 1, opacity: 1 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
        />
        <motion.circle
          cx="14"
          cy="8"
          r="1.5"
          fill={stroke}
          initial={{ scale: 0, opacity: 0 }}
          whileInView={{ scale: 1, opacity: 1 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.4, delay: 0.35 }}
        />
      </svg>
      <motion.span
        initial={{ scaleX: 0, opacity: 0 }}
        whileInView={{ scaleX: 1, opacity: 1 }}
        viewport={{ once: true, amount: 0.5 }}
        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        style={{ backgroundColor: line, transformOrigin: 'left center' }}
        className="h-px w-12"
      />
    </div>
  );
}

export function MonogramCrest({ light = false }: { light?: boolean }) {
  const border = light ? 'border-[#D4AF5A]/55 text-[#FAF8F3]' : 'border-[#A37E32]/50 text-[#12100D]';
  const accent = light ? 'text-[#D4AF5A]' : 'text-[#A37E32]';

  return (
    <motion.div
      initial={{ scale: 0.88, opacity: 0 }}
      whileInView={{ scale: 1, opacity: 1 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className={`inline-flex items-center justify-center w-14 h-14 rounded-full border ${border} relative`}
      aria-label={`Monogram ${COUPLE.groomShort} dan ${COUPLE.brideShort}`}
    >
      <motion.span
        aria-hidden="true"
        animate={{ rotate: 360 }}
        transition={{ duration: 36, repeat: Infinity, ease: 'linear' }}
        className={`absolute inset-1 rounded-full border border-dashed ${
          light ? 'border-[#D4AF5A]/45' : 'border-[#A37E32]/35'
        }`}
      />
      <span className="font-editorial text-xl tracking-wide leading-none relative z-10">
        {COUPLE.monogramLeft}
        <span className={`italic text-base mx-0.5 ${accent}`}>&amp;</span>
        {COUPLE.monogramRight}
      </span>
    </motion.div>
  );
}

interface EditorialImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  loading?: 'eager' | 'lazy';
}

export function EditorialImage({
  src,
  alt,
  className = '',
  fallbackTitle = `${COUPLE.groomShort} & ${COUPLE.brideShort}`,
  loading = 'lazy',
}: EditorialImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#171410] via-[#12100D] to-[#080706] text-[#FAF8F3]/75 p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <MonogramCrest light />
        <p className="font-editorial text-lg mt-3 text-[#FAF8F3]">{fallbackTitle}</p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      decoding="async"
      fetchPriority={loading === 'eager' ? 'high' : 'auto'}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
