import { useRef, type ReactNode } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'motion/react';

/**
 * Interactive 3D perspective tilt card with subtle champagne specular sheen.
 * Responds gracefully to touch drag and pointer hover on mobile & preview screens.
 */
interface TiltCard3DProps {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
}

export function TiltCard3D({
  children,
  className = '',
  maxTilt = 6.5,
}: TiltCard3DProps) {
  const prefersReducedMotion = useReducedMotion();
  const cardRef = useRef<HTMLDivElement | null>(null);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);

  const springX = useSpring(rawX, { stiffness: 220, damping: 24 });
  const springY = useSpring(rawY, { stiffness: 220, damping: 24 });

  const rotateX = useTransform(springY, [-0.5, 0.5], [maxTilt, -maxTilt]);
  const rotateY = useTransform(springX, [-0.5, 0.5], [-maxTilt, maxTilt]);
  const sheenX = useTransform(springX, [-0.5, 0.5], ['-30%', '130%']);
  const sheenOpacity = useTransform(springX, [-0.5, 0, 0.5], [0.14, 0, 0.14]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
    const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
    rawX.set(nx);
    rawY.set(ny);
  };

  const handlePointerLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <div style={{ perspective: '1000px' }} className="w-full">
      <motion.div
        ref={cardRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={
          prefersReducedMotion
            ? undefined
            : {
                rotateX,
                rotateY,
                transformStyle: 'preserve-3d',
              }
        }
        className={`relative will-change-transform ${className}`}
      >
        {children}
        {!prefersReducedMotion && (
          <motion.div
            aria-hidden="true"
            style={{
              x: sheenX,
              opacity: sheenOpacity,
            }}
            className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl"
          >
            <div className="w-1/3 h-full bg-gradient-to-r from-transparent via-[#C6A86E]/18 to-transparent skew-x-[-18deg]" />
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}

/**
 * 3D Depth-Glide Stage Wrapper so every landing section flows smoothly
 * in 3D perspective space as the guest scrolls down the invitation.
 */
interface SectionStage3DProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

export function SectionStage3D({
  children,
  className = '',
  delay = 0,
}: SectionStage3DProps) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div style={{ perspective: '1200px' }}>
      <motion.div
        initial={{ opacity: 0, y: 28, rotateX: 6, scale: 0.97 }}
        whileInView={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
        viewport={{ once: true, amount: 0.16 }}
        transition={{
          duration: 0.72,
          delay,
          ease: [0.16, 1, 0.3, 1],
        }}
        style={{ transformOrigin: '50% 0%' }}
        className={`will-change-transform ${className}`}
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Continuous silk thread connector linking adjacent landing sections seamlessly.
 */
export function SectionSilkConnector({ light = false }: { light?: boolean }) {
  const prefersReducedMotion = useReducedMotion();
  const lineClass = light ? 'from-[#C6A86E]/10 via-[#C6A86E]/65 to-[#C6A86E]/10' : 'from-[#9C7C46]/10 via-[#9C7C46]/60 to-[#9C7C46]/10';

  return (
    <div
      aria-hidden="true"
      className="relative flex flex-col items-center justify-center py-2 overflow-hidden"
    >
      <motion.div
        initial={{ scaleY: 0, opacity: 0 }}
        whileInView={{ scaleY: 1, opacity: 1 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
        style={{ transformOrigin: 'top center' }}
        className={`w-px h-14 bg-gradient-to-b ${lineClass}`}
      />
      <motion.span
        animate={prefersReducedMotion ? undefined : { y: [-28, 28], opacity: [0, 1, 0] }}
        transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute w-1.5 h-1.5 rounded-full bg-[#C6A86E]"
      />
    </div>
  );
}
