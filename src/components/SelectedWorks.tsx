import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { FilmProject } from '../types/portfolio';
import { ScrubbedSplitHeading } from './MotionPrimitives';
import { OpticalTiltCard } from './OpticalTiltCard';

gsap.registerPlugin(ScrollTrigger);

interface SelectedWorksProps {
  title: string;
  subtitle: string;
  projects: FilmProject[];
  onSelectProject: (project: FilmProject) => void;
}

/**
 * Computes balanced asymmetric grid spans for any number of projects so no row
 * ever ends with an awkward half-empty orphan card.
 */
function getProjectSpan(idx: number, total: number): string {
  if (total === 1) return 'md:col-span-12';
  if (idx === 0 && total % 2 === 1) return 'md:col-span-12';

  const offset = total % 2 === 1 ? idx - 1 : idx;
  const remainingCount = total % 2 === 1 ? total - 1 : total;

  // If this is the last item of an odd remainder, stretch full width
  if (offset === remainingCount - 1 && remainingCount % 2 === 1) {
    return 'md:col-span-12';
  }

  const pairIndex = Math.floor(offset / 2);
  const isFirstInPair = offset % 2 === 0;
  if (pairIndex % 2 === 0) {
    return isFirstInPair ? 'md:col-span-7' : 'md:col-span-5';
  }
  return isFirstInPair ? 'md:col-span-5' : 'md:col-span-7';
}

export const SelectedWorks: React.FC<SelectedWorksProps> = ({
  title,
  subtitle,
  projects,
  onSelectProject,
}) => {
  const gridRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (shouldReduceMotion) return;
    const grid = gridRef.current;
    if (!grid) return;

    const cards = grid.querySelectorAll('.work-card-media');
    if (cards.length === 0) return;

    const ctx = gsap.context(() => {
      cards.forEach((card) => {
        gsap.fromTo(
          card,
          {
            clipPath: 'inset(7% 0% 7% 0% round 14px)',
            rotateX: 10,
            scale: 0.95,
            transformPerspective: 1100,
          },
          {
            clipPath: 'inset(0% 0% 0% 0% round 14px)',
            rotateX: 0,
            scale: 1,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: card,
              start: 'top 92%',
              end: 'center 58%',
              scrub: 0.65,
            },
          }
        );
      });
    }, gridRef);

    return () => ctx.revert();
  }, [shouldReduceMotion, projects.length]);

  return (
    <section
      id="works"
      className="relative z-10 mx-auto max-w-[1440px] scroll-mt-20 border-t border-[#27272A]/80 px-5 sm:px-10 lg:px-16 py-24 sm:py-32"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
        <ScrubbedSplitHeading
          as="h2"
          text={title}
          className="font-display text-4xl sm:text-6xl lg:text-7xl font-bold tracking-[-0.02em] text-[#FAFAFA]"
        />
        <p className="max-w-sm text-sm text-[#A1A1AA] leading-relaxed">
          {subtitle}
        </p>
      </div>

      {projects.length === 0 ? (
        <div className="rounded-xl border border-[#27272A] bg-[#18181B] p-14 text-center">
          <p className="font-display text-2xl text-[#FAFAFA]">Archive Empty</p>
          <p className="mt-2 text-sm text-[#A1A1AA]">
            Add films from the studio dashboard to populate the showcase.
          </p>
        </div>
      ) : (
        <div ref={gridRef} className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-10">
          {projects.map((project, idx) => {
            const spanClass = getProjectSpan(idx, projects.length);
            const isHeroPoster = spanClass === 'md:col-span-12';
            const isWide = isHeroPoster || spanClass === 'md:col-span-7';
            return (
              <article key={project.id} className={`group ${spanClass}`}>
                <button
                  type="button"
                  data-cursor="View Film"
                  onClick={() => onSelectProject(project)}
                  className="w-full text-left cursor-pointer focus-visible:outline-none"
                >
                  <OpticalTiltCard className="rounded-2xl">
                    <motion.div
                      layoutId={shouldReduceMotion ? undefined : `work-media-${project.id}`}
                      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                      className={`work-card-media relative w-full overflow-hidden rounded-2xl border border-[#27272A] bg-[#18181B] will-change-transform shadow-2xl ${
                        isHeroPoster
                          ? 'aspect-[21/9]'
                          : isWide
                          ? 'aspect-[16/9]'
                          : 'aspect-[4/3]'
                      }`}
                    >
                      <video
                        src={`${project.videoUrl}#t=0.5`}
                        muted
                        loop
                        playsInline
                        preload="metadata"
                        onMouseEnter={(e) => e.currentTarget.play().catch(() => {})}
                        onMouseLeave={(e) => e.currentTarget.pause()}
                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09090B]/90 via-[#09090B]/20 to-transparent opacity-85 transition-opacity group-hover:opacity-95" />

                      <div className="absolute top-4 left-4 right-4 flex items-center justify-between text-[11px] font-mono uppercase tracking-[0.18em] text-[#A1A1AA]">
                        <span className="rounded-full border border-[#27272A] bg-[#09090B]/70 px-3 py-1 backdrop-blur-md">
                          {project.category}
                        </span>
                        <span className="tabular-nums text-[#FAFAFA]/80">
                          {project.year} · {project.duration}
                        </span>
                      </div>

                      <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-end justify-between gap-3">
                        <h3 className="font-display text-2xl sm:text-3xl lg:text-4xl font-medium tracking-tight text-[#FAFAFA] transition-colors group-hover:text-[#F59E0B]">
                          {project.title}
                        </h3>
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#27272A] bg-[#09090B]/80 px-3 py-1.5 text-[10px] uppercase tracking-[0.14em] text-[#FAFAFA] backdrop-blur-md transition-colors group-hover:border-[#F59E0B] group-hover:text-[#F59E0B]">
                          <span>Case Study</span>
                          <ArrowUpRight className="h-3 w-3 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </span>
                      </div>
                    </motion.div>
                  </OpticalTiltCard>
                </button>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
