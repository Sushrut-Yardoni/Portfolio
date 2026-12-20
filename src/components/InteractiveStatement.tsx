import React, { useRef, useState } from 'react';
import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
  useReducedMotion,
} from 'motion/react';

import { StatementConfig } from '../types/portfolio';

interface InteractiveStatementProps {
  statement: StatementConfig;
}

export const InteractiveStatement: React.FC<InteractiveStatementProps> = ({
  statement,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const [hovered, setHovered] = useState(false);
  const [clickCount, setClickCount] = useState(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  const ribbonScaleY = useTransform(scrollYProgress, [0.25, 0.75], [0.2, 1]);
  const pillLabel = clickCount > 0 ? 'Another frame!' : statement.pillText;

  return (
    <section
      ref={sectionRef}
      className="relative mx-auto max-w-[1440px] border-t border-[#27272A] px-5 sm:px-10 lg:px-16 py-28 sm:py-36 overflow-hidden"
    >
      {/* Subtle floating geometric cinema marks */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-14 left-12 hidden lg:block h-10 w-10 rounded-full border border-[#27272A]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-20 right-16 hidden lg:block h-6 w-16 rounded-full border border-[#F59E0B]/25"
      />

      <div className="relative mx-auto max-w-4xl text-center">
        <div className="h-7 mb-3 flex items-center justify-center">
          <AnimatePresence>
            {hovered && (
              <motion.div
                initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                className="text-xs uppercase tracking-[0.24em] text-[#F59E0B]"
              >
                {clickCount > 0 ? `Frame ${String(clickCount).padStart(2, '0')} locked` : 'Still watching?'}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <h2 className="font-display text-4xl sm:text-6xl lg:text-[4.5rem] font-medium leading-[1.08] tracking-tight text-[#FAFAFA] text-balance">
          {statement.prefix}{' '}
          <motion.button
            type="button"
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            onClick={() => setClickCount((c) => c + 1)}
            animate={
              shouldReduceMotion
                ? undefined
                : clickCount > 0
                  ? { scale: [1, 1.18, 1.06], y: [0, -14, -4] }
                  : { scale: 1, y: 0 }
            }
            transition={{ type: 'spring', stiffness: 320, damping: 18 }}
            whileHover={shouldReduceMotion ? undefined : { scale: 1.08 }}
            className="inline-flex items-center justify-center rounded-full border border-[#F59E0B] bg-[#F59E0B] px-5 sm:px-7 py-1.5 sm:py-2 font-sans text-xl sm:text-3xl font-semibold text-[#09090B] shadow-[0_0_32px_rgba(245,158,11,0.3)] cursor-pointer align-middle mx-1"
          >
            {pillLabel}
          </motion.button>{' '}
          {statement.suffix}
        </h2>

        {/* Scroll-elongating vertical ribbon */}
        <div className="mt-12 flex flex-col items-center">
          <motion.div
            aria-hidden="true"
            style={shouldReduceMotion ? undefined : { scaleY: ribbonScaleY, originY: 0 }}
            className="h-24 w-[1.5px] bg-gradient-to-b from-[#F59E0B] to-transparent"
          />
        </div>
      </div>
    </section>
  );
};
