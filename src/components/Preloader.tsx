import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';

interface PreloaderProps {
  filmmakerName: string;
  onComplete: () => void;
}

export const Preloader: React.FC<PreloaderProps> = ({ filmmakerName, onComplete }) => {
  const shouldReduceMotion = useReducedMotion();
  const [count, setCount] = useState(0);
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return false;
    const params = new URLSearchParams(window.location.search);
    return params.get('preloader') === '1';
  });

  useEffect(() => {
    if (!visible) {
      onComplete();
      return;
    }

    if (shouldReduceMotion) {
      setCount(100);
      const t = window.setTimeout(() => {
        setVisible(false);
        onComplete();
      }, 220);
      return () => window.clearTimeout(t);
    }

    let rafId = 0;
    const start = performance.now();
    const duration = 1150;

    const tick = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / duration);
      // Exponential ease-out count-up
      const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
      setCount(Math.round(eased * 100));

      if (t < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        window.setTimeout(() => {
          setVisible(false);
          onComplete();
        }, 220);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [visible, shouldReduceMotion, onComplete]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="studio-preloader"
          initial={{ y: '0%' }}
          exit={shouldReduceMotion ? { opacity: 0 } : { y: '-100%' }}
          transition={{ duration: 0.75, ease: [0.77, 0, 0.175, 1] }}
          className="fixed inset-0 z-[100] flex flex-col justify-between bg-[#09090B] px-6 py-8 sm:px-12 sm:py-12 text-[#FAFAFA]"
          aria-hidden="true"
        >
          <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.2em] text-[#A1A1AA]">
            <span>{filmmakerName}</span>
            <span>AI Film Studio</span>
          </div>

          <div className="flex flex-col items-center justify-center text-center">
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="font-display text-4xl sm:text-6xl tracking-tight text-[#FAFAFA]"
            >
              {filmmakerName}
            </motion.div>
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.15 }}
              className="mt-3 text-[11px] uppercase tracking-[0.26em] text-[#F59E0B]"
            >
              Neural Cinema &amp; Visual Direction
            </motion.div>
          </div>

          <div className="flex items-end justify-between border-t border-[#27272A] pt-4">
            <span className="text-[11px] uppercase tracking-[0.18em] text-[#A1A1AA]">
              Loading Reel
            </span>
            <span className="font-display text-4xl sm:text-5xl tabular-nums text-[#FAFAFA]">
              {String(count).padStart(3, '0')}
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
