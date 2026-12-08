import { motion, useReducedMotion } from 'motion/react';

const DRIFTING_PETALS = [
  { id: 'p1', left: '10%', size: 11, delay: 0, duration: 11, sway: 18, rotate: 45, opacity: 0.45 },
  { id: 'p2', left: '26%', size: 8, delay: 2.2, duration: 13, sway: -16, rotate: -30, opacity: 0.35 },
  { id: 'p3', left: '44%', size: 12, delay: 4.1, duration: 12, sway: 22, rotate: 65, opacity: 0.4 },
  { id: 'p4', left: '63%', size: 9, delay: 1.3, duration: 10.5, sway: -20, rotate: -55, opacity: 0.38 },
  { id: 'p5', left: '80%', size: 10, delay: 3.4, duration: 12.5, sway: 15, rotate: 40, opacity: 0.42 },
  { id: 'p6', left: '91%', size: 7, delay: 5.5, duration: 11.5, sway: -14, rotate: -25, opacity: 0.32 },
] as const;

interface AmbientPetalsProps {
  tone?: 'light' | 'gold';
}

export function AmbientPetals({ tone = 'light' }: AmbientPetalsProps) {
  const prefersReducedMotion = useReducedMotion();
  if (prefersReducedMotion) return null;

  const fill = tone === 'gold' ? '#C6A86E' : '#FAF9F6';

  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden z-[5]"
      aria-hidden="true"
    >
      {DRIFTING_PETALS.map((petal) => (
        <motion.div
          key={petal.id}
          initial={{ y: '-8%', x: 0, rotate: 0, opacity: 0 }}
          animate={{
            y: ['0%', '108%'],
            x: [0, petal.sway, -petal.sway * 0.6, petal.sway * 0.4],
            rotate: [0, petal.rotate, petal.rotate * 2],
            opacity: [0, petal.opacity, petal.opacity, 0],
          }}
          transition={{
            duration: petal.duration,
            delay: petal.delay,
            repeat: Infinity,
            ease: 'linear',
          }}
          style={{ left: petal.left, top: '-4%' }}
          className="absolute will-change-transform"
        >
          <svg
            width={petal.size}
            height={petal.size * 1.4}
            viewBox="0 0 12 18"
            fill="none"
          >
            <path
              d="M6 1C9.5 4.2 11 8.5 9.8 13.2C8.9 16 7.4 17 6 17C4.6 17 3.1 16 2.2 13.2C1 8.5 2.5 4.2 6 1Z"
              fill={fill}
            />
          </svg>
        </motion.div>
      ))}
    </div>
  );
}

const BURST_PARTICLES = [
  { id: 'b1', x: -88, y: -56, rotate: -48, scale: 1.05, delay: 0 },
  { id: 'b2', x: -52, y: -74, rotate: -22, scale: 0.85, delay: 0.04 },
  { id: 'b3', x: -16, y: -82, rotate: 12, scale: 1.1, delay: 0.07 },
  { id: 'b4', x: 24, y: -78, rotate: 34, scale: 0.9, delay: 0.05 },
  { id: 'b5', x: 64, y: -68, rotate: 58, scale: 1.0, delay: 0.02 },
  { id: 'b6', x: 92, y: -44, rotate: 76, scale: 0.8, delay: 0.08 },
  { id: 'b7', x: -68, y: -22, rotate: -70, scale: 0.75, delay: 0.1 },
  { id: 'b8', x: 74, y: -18, rotate: 64, scale: 0.85, delay: 0.09 },
] as const;

export function CelebrationBurst() {
  const prefersReducedMotion = useReducedMotion();
  if (prefersReducedMotion) return null;

  return (
    <div
      className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
      aria-hidden="true"
    >
      {BURST_PARTICLES.map((p, idx) => (
        <motion.span
          key={p.id}
          initial={{ x: 0, y: 12, scale: 0, opacity: 0, rotate: 0 }}
          animate={{
            x: p.x,
            y: [12, p.y, p.y + 38],
            scale: [0, p.scale, p.scale * 0.7],
            opacity: [0, 0.95, 0],
            rotate: [0, p.rotate, p.rotate * 1.4],
          }}
          transition={{
            duration: 1.35,
            delay: p.delay,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="absolute"
        >
          <svg width="10" height="14" viewBox="0 0 12 18" fill="none">
            <path
              d="M6 1C9.5 4.2 11 8.5 9.8 13.2C8.9 16 7.4 17 6 17C4.6 17 3.1 16 2.2 13.2C1 8.5 2.5 4.2 6 1Z"
              fill={idx % 2 === 0 ? '#C6A86E' : '#FAF9F6'}
            />
          </svg>
        </motion.span>
      ))}
    </div>
  );
}
