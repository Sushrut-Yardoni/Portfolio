import React, { useState } from 'react';
import { Play, ArrowDown } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { FilmProject, HeroConfig } from '../types/portfolio';
import { MagneticButton, SplitTextReveal } from './MotionPrimitives';
import { FocalLength, ThreeLensOverlay } from './ThreeLensOverlay';

interface HeroSectionProps {
  heroVideoUrl: string;
  hero: HeroConfig;
  filmmakerName: string;
  projects: FilmProject[];
  onSelectProject: (project: FilmProject) => void;
  onOpenShowreel: () => void;
  ready: boolean;
}

const FOCAL_OPTIONS: { id: FocalLength; zoom: number; blurPx: number; label: string }[] = [
  { id: '24mm', zoom: 1.0, blurPx: 0, label: '24mm Wide' },
  { id: '50mm', zoom: 1.12, blurPx: 0, label: '50mm Anamorphic' },
  { id: '85mm', zoom: 1.26, blurPx: 0, label: '85mm Portrait' },
];

export const HeroSection: React.FC<HeroSectionProps> = ({
  heroVideoUrl,
  hero,
  onOpenShowreel,
}) => {
  const shouldReduceMotion = Boolean(useReducedMotion());
  const [focalLength, setFocalLength] = useState<FocalLength>('50mm');
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const [videoReady, setVideoReady] = useState(false);

  const activeFocal = FOCAL_OPTIONS.find((f) => f.id === focalLength) || FOCAL_OPTIONS[1];

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (shouldReduceMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setPointer({ x: nx, y: ny });
  };

  const rigParallax: React.CSSProperties = shouldReduceMotion
    ? {}
    : {
        transform: `perspective(1400px) rotateY(${pointer.x * 4.5}deg) rotateX(${-pointer.y * 3.5}deg) translate3d(${pointer.x * -10}px, ${pointer.y * -8}px, 0)`,
        transition: 'transform 0.22s cubic-bezier(0.16, 1, 0.3, 1)',
      };

  const textParallax: React.CSSProperties = shouldReduceMotion
    ? {}
    : {
        transform: `translate3d(${pointer.x * 8}px, ${pointer.y * 6}px, 0)`,
        transition: 'transform 0.28s cubic-bezier(0.16, 1, 0.3, 1)',
      };

  return (
    <section
      id="hero"
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setPointer({ x: 0, y: 0 })}
      className="relative z-10 min-h-screen w-full flex flex-col justify-between pt-24 pb-8 overflow-hidden"
    >
      {/* Atmospheric Lighting Depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_72%_42%,rgba(245,158,11,0.12),transparent_55%)]"
      />

      {/* Main Split 3D Cinema Stage */}
      <div className="relative mx-auto w-full max-w-[1440px] flex-1 grid grid-cols-1 lg:grid-cols-12 items-center gap-10 px-5 sm:px-10 lg:px-14 py-8">
        {/* Left: Editorial Typography & Primary Actions */}
        <div style={textParallax} className="lg:col-span-6 relative z-20">
          <motion.p
            initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="text-xs sm:text-sm font-medium uppercase tracking-[0.22em] text-[#F59E0B] mb-5"
          >
            {hero.tagline}
          </motion.p>

          <SplitTextReveal
            as="h1"
            mode="words"
            text={hero.headline}
            className="font-display text-4xl sm:text-6xl lg:text-[4.35rem] font-bold leading-[0.98] tracking-[-0.03em] text-[#FAFAFA]"
          />

          <div className="mt-9 flex flex-wrap items-center gap-5">
            <MagneticButton>
              <button
                type="button"
                onClick={onOpenShowreel}
                data-cursor="Play Reel"
                className="inline-flex h-12 items-center gap-2.5 rounded-full bg-[#F59E0B] px-7 text-[13px] font-semibold tracking-[0.03em] text-[#09090B] shadow-xl transition-colors hover:bg-[#D97706] cursor-pointer"
              >
                <Play className="h-3.5 w-3.5 fill-[#09090B]" aria-hidden="true" />
                <span>{hero.primaryCta}</span>
              </button>
            </MagneticButton>

            <a
              href="#works"
              className="inline-flex h-12 items-center rounded-full border border-[#27272A] bg-[#18181B]/70 px-6 text-[13px] font-medium text-[#FAFAFA] backdrop-blur-md transition-colors hover:border-[#F59E0B]/70 hover:text-[#F59E0B]"
            >
              {hero.secondaryCta}
            </a>
          </div>
        </div>

        {/* Right: Pure 3D Optical Lens Assembly & Live Showreel Core (No Static Camera Image) */}
        <div className="lg:col-span-6 relative z-10 flex items-center justify-center">
          <div
            style={rigParallax}
            className="relative w-full max-w-[660px] aspect-[4/3] rounded-2xl overflow-hidden border border-[#27272A]/80 bg-[#09090B]/45 backdrop-blur-sm shadow-[0_30px_90px_rgba(0,0,0,0.85)]"
          >
            {/* Live Showreel Full-Frame Optical Core */}
            <div
              onClick={onOpenShowreel}
              role="button"
              tabIndex={0}
              data-cursor="Play Reel"
              aria-label="Play 2026 Showreel"
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onOpenShowreel();
                }
              }}
              className="group absolute inset-0 z-10 cursor-pointer overflow-hidden"
            >
              <div
                style={{
                  transform: `scale(${activeFocal.zoom})`,
                  transition: 'transform 0.55s cubic-bezier(0.16, 1, 0.3, 1)',
                }}
                className="relative h-full w-full"
              >
                <img
                  src={hero.posterUrl || '/assets/plates/lens-core-video.png'}
                  alt="2026 Showreel frame"
                  className="h-full w-full object-cover"
                />
                {heroVideoUrl && (
                  <video
                    src={heroVideoUrl}
                    autoPlay
                    loop
                    muted
                    playsInline
                    onCanPlay={() => setVideoReady(true)}
                    className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
                      videoReady ? 'opacity-95' : 'opacity-0'
                    }`}
                  />
                )}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#09090B]/65 via-transparent to-[#F59E0B]/10 group-hover:opacity-60 transition-opacity" />
              </div>
            </div>

            <ThreeLensOverlay
              focalLength={focalLength}
              pointer={pointer}
              reducedMotion={shouldReduceMotion}
            />

            <div className="pointer-events-none absolute bottom-4 left-5 right-5 z-30 flex items-center justify-between text-[11px] font-mono uppercase tracking-[0.18em] text-[#FAFAFA]/90">
              <span>{activeFocal.label}</span>
              <span className="text-[#F59E0B]">24FPS · ACESCC</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tactile Knurled Focal-Length Ring & Animated Scroll Indicator */}
      <div className="relative z-20 mx-auto w-full max-w-[1440px] px-5 sm:px-10 lg:px-14">
        <div className="knurled-rail rounded-xl px-4 py-3 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div
            role="group"
            aria-label="Focal length lens ring"
            className="flex items-center gap-5 text-[13px] font-medium tracking-[0.06em]"
          >
            {FOCAL_OPTIONS.map((opt, idx) => {
              const isActive = opt.id === focalLength;
              return (
                <React.Fragment key={opt.id}>
                  {idx > 0 && (
                    <span aria-hidden="true" className="text-[#52525B]">
                      ·
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => setFocalLength(opt.id)}
                    aria-pressed={isActive}
                    className={`cursor-pointer transition-colors ${
                      isActive
                        ? 'text-[#F59E0B] font-semibold'
                        : 'text-[#A1A1AA] hover:text-[#FAFAFA]'
                    }`}
                  >
                    {opt.id}
                  </button>
                </React.Fragment>
              );
            })}
          </div>

          <a
            href="#about"
            className="group inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-[#A1A1AA] hover:text-[#FAFAFA] transition-colors"
          >
            <span>Scroll to Explore</span>
            <motion.span
              animate={shouldReduceMotion ? undefined : { y: [0, 4, 0] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            >
              <ArrowDown className="h-3.5 w-3.5 text-[#F59E0B]" />
            </motion.span>
          </a>
        </div>
      </div>
    </section>
  );
};
