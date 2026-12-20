import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Play, X } from 'lucide-react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { MagneticButton, SplitTextReveal } from './MotionPrimitives';

gsap.registerPlugin(ScrollTrigger);

interface ShowreelSectionProps {
  showreelTitle: string;
  showreelSubtitle: string;
  showreelUrl: string;
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
}

export const ShowreelSection: React.FC<ShowreelSectionProps> = ({
  showreelTitle,
  showreelSubtitle,
  showreelUrl,
  isOpen,
  onOpen,
  onClose,
}) => {
  const frameRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (shouldReduceMotion) return;
    const el = frameRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { clipPath: 'inset(8% 6% 8% 6% round 16px)', scale: 0.96 },
        {
          clipPath: 'inset(0% 0% 0% 0% round 12px)',
          scale: 1,
          duration: 1.0,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 82%',
            once: true,
          },
        }
      );
    }, frameRef);

    return () => ctx.revert();
  }, [shouldReduceMotion]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  return (
    <section
      id="showreel"
      className="mx-auto max-w-[1440px] scroll-mt-20 px-5 sm:px-10 lg:px-16 py-24 sm:py-32"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div>
          <div className="text-[11px] uppercase tracking-[0.22em] text-[#F59E0B] mb-3">
            Master Showreel
          </div>
          <SplitTextReveal
            as="h2"
            mode="words"
            text={showreelTitle}
            className="font-display text-3xl sm:text-5xl font-medium tracking-tight text-[#FAFAFA]"
          />
        </div>
        <p className="max-w-sm text-sm text-[#A1A1AA] leading-relaxed">
          {showreelSubtitle}
        </p>
      </div>

      {/* Prominent Playable Showreel Frame */}
      <div
        ref={frameRef}
        data-cursor="Play Reel"
        onClick={onOpen}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpen();
          }
        }}
        aria-label={`Play ${showreelTitle}`}
        className="group relative aspect-video w-full overflow-hidden rounded-xl border border-[#27272A] bg-[#18181B] cursor-pointer"
      >
        <video
          src={showreelUrl}
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          className="h-full w-full object-cover opacity-70 transition-transform duration-700 ease-out group-hover:scale-[1.03] group-hover:opacity-85"
        />

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09090B]/85 via-[#09090B]/20 to-transparent" />

        <div className="absolute inset-0 flex items-center justify-center">
          <MagneticButton strength={0.3}>
            <div className="flex h-20 w-20 sm:h-24 sm:w-24 items-center justify-center rounded-full border border-[#F59E0B]/70 bg-[#09090B]/75 text-[#FAFAFA] backdrop-blur-md transition-all duration-300 group-hover:scale-110 group-hover:border-[#F59E0B] group-hover:bg-[#F59E0B] group-hover:text-[#09090B]">
              <Play className="h-7 w-7 fill-current ml-1" />
            </div>
          </MagneticButton>
        </div>

        <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between text-xs uppercase tracking-[0.18em] text-[#A1A1AA]">
          <span>4K · 24fps · Stereo</span>
          <span className="text-[#FAFAFA]">Click to open theater</span>
        </div>
      </div>

      {/* Showreel Lightbox Modal */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={showreelTitle}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#09090B]/95 backdrop-blur-xl p-4 sm:p-8"
          >
            <motion.div
              initial={shouldReduceMotion ? false : { scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { scale: 0.96, opacity: 0 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-6xl overflow-hidden rounded-xl border border-[#27272A] bg-[#18181B] shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-[#27272A] px-5 py-3.5">
                <span className="font-display text-base sm:text-lg text-[#FAFAFA]">
                  {showreelTitle}
                </span>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close showreel modal"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-[#27272A] text-[#A1A1AA] hover:border-[#F59E0B] hover:text-[#F59E0B] transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="aspect-video w-full bg-black">
                <video
                  src={showreelUrl}
                  controls
                  autoPlay
                  playsInline
                  className="h-full w-full object-contain"
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
