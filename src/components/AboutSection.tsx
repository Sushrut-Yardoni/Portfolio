import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion, useReducedMotion } from 'motion/react';
import { AboutConfig } from '../types/portfolio';
import { ScrubbedSplitHeading } from './MotionPrimitives';
import { OpticalTiltCard } from './OpticalTiltCard';

gsap.registerPlugin(ScrollTrigger);

interface AboutSectionProps {
  filmmakerName: string;
  about: AboutConfig;
}

export const AboutSection: React.FC<AboutSectionProps> = ({
  filmmakerName,
  about,
}) => {
  const shouldReduceMotion = useReducedMotion();
  const visualRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (shouldReduceMotion) return;
    const el = visualRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { clipPath: 'inset(12% 4% 12% 4% round 16px)', scale: 0.94 },
        {
          clipPath: 'inset(0% 0% 0% 0% round 16px)',
          scale: 1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 85%',
            end: 'center 55%',
            scrub: 0.7,
          },
        }
      );
    }, visualRef);

    return () => ctx.revert();
  }, [shouldReduceMotion]);

  const studioFacts = [
    { label: 'Director', value: filmmakerName },
    { label: 'Base', value: about.base },
    { label: 'Focus', value: about.focus },
    { label: 'Pipeline', value: about.pipeline },
  ];

  return (
    <section
      id="about"
      className="relative z-10 mx-auto max-w-[1440px] scroll-mt-24 border-t border-[#27272A]/80 px-5 sm:px-10 lg:px-16 py-24 sm:py-32"
    >
      {/* Oversized Editorial Statement */}
      <div className="mb-16 max-w-5xl">
        <ScrubbedSplitHeading
          as="h2"
          text={about.sectionTitle}
          className="font-display text-4xl sm:text-6xl lg:text-[5rem] font-bold leading-[0.98] tracking-[-0.03em] text-[#FAFAFA]"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
        {/* Left: Director Narrative + Studio Dossier */}
        <div className="lg:col-span-6 space-y-8">
          <p className="font-display text-xl sm:text-2xl text-[#F59E0B] leading-snug">
            {about.headline}
          </p>

          <motion.p
            initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="text-sm sm:text-base leading-relaxed text-[#A1A1AA] whitespace-pre-line max-w-[65ch]"
          >
            {about.bio}
          </motion.p>

          <OpticalTiltCard maxTilt={3} showViewfinder={false} className="rounded-xl">
            <div className="rounded-xl border border-[#27272A] bg-[#18181B]/90 backdrop-blur-md divide-y divide-[#27272A] shadow-2xl">
              {studioFacts.map((item) => (
                <div
                  key={item.label}
                  className="px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1"
                >
                  <span className="text-[11px] uppercase tracking-[0.2em] text-[#F59E0B]">
                    {item.label}
                  </span>
                  <span className="text-sm text-[#FAFAFA] sm:text-right">{item.value}</span>
                </div>
              ))}
            </div>
          </OpticalTiltCard>
        </div>

        {/* Right: Scroll-Revealed 3D Optical Still */}
        <div className="lg:col-span-6">
          <OpticalTiltCard maxTilt={4} className="rounded-2xl">
            <div
              ref={visualRef}
              className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[#27272A] bg-[#18181B] shadow-[0_24px_80px_rgba(0,0,0,0.75)]"
            >
              <img
                src={about.imageUrl || '/assets/plates/lens-core-video.png'}
                alt={`Atmospheric cinema still by ${filmmakerName}`}
                loading="lazy"
                className="h-full w-full object-cover"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09090B]/85 via-transparent to-[#09090B]/20" />
              <div className="pointer-events-none absolute bottom-5 left-5 right-5 flex items-center justify-between text-[11px] font-mono uppercase tracking-[0.18em] text-[#A1A1AA]">
                <span>{about.imageCaptionLeft}</span>
                <span className="text-[#F59E0B]">{about.imageCaptionRight}</span>
              </div>
            </div>
          </OpticalTiltCard>
        </div>
      </div>
    </section>
  );
};
