import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion, useScroll, useTransform, useReducedMotion } from 'motion/react';
import { ProcessConfig } from '../types/portfolio';
import { ScrubbedSplitHeading } from './MotionPrimitives';
import { OpticalTiltCard } from './OpticalTiltCard';

gsap.registerPlugin(ScrollTrigger);

interface ProcessSectionProps {
  process: ProcessConfig;
}

const CREATIVE_STAGES = [
  {
    index: '01',
    title: 'CONCEPT',
    lens: '24mm f/2.8',
    summary: 'Distilling the emotional thesis, brand truth, and visual hook before opening any generative tool.',
  },
  {
    index: '02',
    title: 'STORY',
    lens: '35mm f/2.0',
    summary: 'Pacing beats, dramatic tension, and narrative blocking structured for 24fps cinema rhythm.',
  },
  {
    index: '03',
    title: 'WORLD BUILDING',
    lens: '40mm Anamorphic',
    summary: 'Establishing architecture, chiaroscuro lighting ratios, atmosphere, and spatial continuity.',
  },
  {
    index: '04',
    title: 'AI GENERATION',
    lens: '50mm Anamorphic',
    summary: 'Bespoke LoRA training, depth-conditioned motion control, and multi-pass neural synthesis.',
  },
  {
    index: '05',
    title: 'ART DIRECTION',
    lens: '65mm f/1.8',
    summary: 'Curating frame-by-frame composition, wardrobe texture, optical aberration, and lens flare.',
  },
  {
    index: '06',
    title: 'FINAL FILM',
    lens: '85mm f/1.4 · ACEScc',
    summary: '35mm Kodak print emulation, hybrid compositing, spatial sound pressure, and theatrical mastering.',
  },
];

export const ProcessSection: React.FC<ProcessSectionProps> = ({ process }) => {
  const bannerRef = useRef<HTMLDivElement>(null);
  const stagesContainerRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const [activeStage, setActiveStage] = useState(0);

  const { scrollYProgress } = useScroll({
    target: bannerRef,
    offset: ['start end', 'end start'],
  });

  const leftLineX = useTransform(scrollYProgress, [0, 1], ['0%', '6%']);
  const rightLineX = useTransform(scrollYProgress, [0, 1], ['0%', '-6%']);
  const ruleScaleX = useTransform(scrollYProgress, [0.15, 0.55], [0.15, 1]);

  const creativeStages =
    process.creativeStages && process.creativeStages.length > 0
      ? process.creativeStages
      : CREATIVE_STAGES;

  useEffect(() => {
    if (shouldReduceMotion) return;
    const container = stagesContainerRef.current;
    if (!container) return;

    const items = container.querySelectorAll('[data-stage-index]');
    const ctx = gsap.context(() => {
      items.forEach((el, idx) => {
        ScrollTrigger.create({
          trigger: el,
          start: 'top 58%',
          end: 'bottom 42%',
          onEnter: () => setActiveStage(idx),
          onEnterBack: () => setActiveStage(idx),
        });
      });
    }, stagesContainerRef);

    return () => ctx.revert();
  }, [shouldReduceMotion]);

  const currentStage = creativeStages[activeStage] || creativeStages[0];

  return (
    <section
      id="process"
      className="relative isolate z-10 mx-auto max-w-[1440px] scroll-mt-20 border-t border-[#27272A]/80 px-5 sm:px-10 lg:px-16 py-24 sm:py-32 overflow-hidden"
    >
      {/* Horizontal Parallax Philosophy Banner */}
      <div ref={bannerRef} className="mb-20 sm:mb-28 space-y-4">
        <div className="overflow-hidden">
          <motion.div
            style={shouldReduceMotion ? undefined : { x: leftLineX }}
            className="font-display text-4xl sm:text-7xl lg:text-[5.5rem] leading-none tracking-tight text-[#FAFAFA]"
          >
            {process.bannerLeft}
          </motion.div>
        </div>

        <motion.div
          aria-hidden="true"
          style={shouldReduceMotion ? undefined : { scaleX: ruleScaleX, originX: 0 }}
          className="h-[1.5px] w-full bg-gradient-to-r from-[#F59E0B] via-[#F59E0B]/50 to-transparent"
        />

        <div className="overflow-hidden text-right">
          <motion.div
            style={shouldReduceMotion ? undefined : { x: rightLineX }}
            className="font-display text-4xl sm:text-7xl lg:text-[5.5rem] leading-none tracking-tight text-[#F59E0B]"
          >
            {process.bannerRight}
          </motion.div>
        </div>

        <p className="text-right text-xs sm:text-sm uppercase tracking-[0.2em] text-[#A1A1AA]">
          {process.bannerSub}
        </p>
      </div>

      {/* Interactive 6-Stage Scroll-Driven Creative Process */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
        {/* Sticky Left Column: Active Stage Optical Visualizer */}
        <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-6">
          <ScrubbedSplitHeading
            as="h2"
            text={process.heading}
            className="font-display text-3xl sm:text-4xl lg:text-5xl font-medium tracking-tight text-[#FAFAFA]"
          />

          <p className="text-sm sm:text-base leading-relaxed text-[#A1A1AA] max-w-[60ch]">
            {process.bio}
          </p>

          <OpticalTiltCard maxTilt={4} className="rounded-2xl">
            <div className="relative overflow-hidden rounded-2xl border border-[#27272A] bg-[#18181B]/90 p-7 backdrop-blur-md shadow-2xl">
              <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-[0.2em] text-[#A1A1AA]">
                <span>STAGE {currentStage.index} / 06</span>
                <span className="text-[#F59E0B]">{currentStage.lens}</span>
              </div>

              <div className="mt-6 flex items-center gap-6">
                {/* Rotating Optical Reticle */}
                <div
                  aria-hidden="true"
                  style={{
                    transform: `rotate(${activeStage * 60}deg)`,
                    transition: 'transform 0.65s cubic-bezier(0.16, 1, 0.3, 1)',
                  }}
                  className="relative h-20 w-20 shrink-0 rounded-full border border-[#F59E0B]/50 flex items-center justify-center"
                >
                  <div className="h-12 w-12 rounded-full border border-dashed border-[#A1A1AA]/40 flex items-center justify-center">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#F59E0B]" />
                  </div>
                  <span className="absolute -top-1 left-1/2 -translate-x-1/2 h-2 w-[2px] bg-[#F59E0B]" />
                </div>

                <div>
                  <div className="font-display text-2xl sm:text-3xl font-medium text-[#FAFAFA]">
                    {currentStage.title}
                  </div>
                  <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-[#A1A1AA]">
                    {currentStage.summary}
                  </p>
                </div>
              </div>
            </div>
          </OpticalTiltCard>
        </div>

        {/* Right Column: 6 Interactive Stages */}
        <div ref={stagesContainerRef} className="lg:col-span-7 space-y-4">
          {creativeStages.map((stage, idx) => {
            const isActive = idx === activeStage;
            return (
              <button
                key={stage.index}
                type="button"
                data-stage-index={idx}
                onClick={() => setActiveStage(idx)}
                onMouseEnter={() => setActiveStage(idx)}
                className={`w-full text-left rounded-2xl border p-6 sm:p-8 transition-all duration-300 cursor-pointer ${
                  isActive
                    ? 'border-[#F59E0B]/70 bg-[#18181B] shadow-[0_16px_50px_rgba(245,158,11,0.08)]'
                    : 'border-[#27272A] bg-[#18181B]/45 hover:border-[#3F3F46]'
                }`}
              >
                <div className="flex flex-wrap items-baseline justify-between gap-4">
                  <div className="flex items-baseline gap-4">
                    <span
                      className={`font-mono text-sm tabular-nums transition-colors ${
                        isActive ? 'text-[#F59E0B]' : 'text-[#71717A]'
                      }`}
                    >
                      {stage.index}.
                    </span>
                    <h3 className="font-display text-2xl sm:text-3xl font-medium tracking-tight text-[#FAFAFA]">
                      {stage.title}
                    </h3>
                  </div>
                  <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#A1A1AA]">
                    {stage.lens}
                  </span>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[#A1A1AA]">
                  {stage.summary}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
