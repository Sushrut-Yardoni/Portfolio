import React, { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { FilmProject } from '../types/portfolio';

interface WorkFolderCtaProps {
  projects: FilmProject[];
  onOpenProject: (project: FilmProject) => void;
}

export const WorkFolderCta: React.FC<WorkFolderCtaProps> = ({
  projects,
  onOpenProject,
}) => {
  const shouldReduceMotion = useReducedMotion();
  const [hovered, setHovered] = useState(false);

  const previewItems = projects.slice(0, 3);

  const handleClick = () => {
    const el = document.getElementById('works');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (previewItems[0]) {
      onOpenProject(previewItems[0]);
    }
  };

  return (
    <section className="relative mx-auto max-w-[1440px] border-t border-[#27272A] px-5 sm:px-10 lg:px-16 py-28 sm:py-36 overflow-hidden">
      {/* Giant Low-Contrast Background Display Word */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center select-none overflow-hidden"
      >
        <span className="font-display text-[22vw] leading-none tracking-tight text-[#18181B]">
          Archive
        </span>
      </div>

      <div className="relative z-10 flex flex-col items-center text-center">
        <span className="text-xs uppercase tracking-[0.22em] text-[#A1A1AA]">
          Curious?... Open the
        </span>

        {/* 3D Interactive Portfolio Folder */}
        <button
          type="button"
          data-cursor="arrow"
          onClick={handleClick}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          aria-label="Open Portfolio Archive"
          className="relative mt-10 h-48 w-64 sm:h-56 sm:w-72 cursor-pointer focus-visible:outline-none"
          style={{ perspective: '900px' }}
        >
          {/* Back Pocket */}
          <div className="absolute inset-x-0 bottom-0 h-40 sm:h-44 rounded-xl border border-[#27272A] bg-[#18181B] shadow-2xl">
            <div className="absolute -top-3.5 left-4 h-4 w-24 rounded-t-lg border-t border-x border-[#27272A] bg-[#18181B]" />
          </div>

          {/* Fanned Project Cards Inside Pocket */}
          {previewItems.map((proj, idx) => {
            const restY = -10 - idx * 4;
            const hoverY = -44 - idx * 14;
            const hoverRotate = idx === 0 ? -9 : idx === 1 ? 0 : 9;
            const hoverX = idx === 0 ? -24 : idx === 1 ? 0 : 24;

            return (
              <motion.div
                key={proj.id}
                animate={
                  shouldReduceMotion
                    ? undefined
                    : hovered
                      ? { y: hoverY, x: hoverX, rotate: hoverRotate, scale: 1.05 }
                      : { y: restY, x: 0, rotate: (idx - 1) * 2, scale: 0.96 }
                }
                transition={{ type: 'spring', stiffness: 280, damping: 22 }}
                className="absolute left-5 right-5 bottom-8 h-28 overflow-hidden rounded-lg border border-[#F59E0B]/40 bg-[#09090B] shadow-lg"
              >
                <video
                  src={`${proj.videoUrl}#t=0.5`}
                  muted
                  playsInline
                  preload="metadata"
                  className="h-full w-full object-cover opacity-85"
                />
              </motion.div>
            );
          })}

          {/* Front 3D Tilting Flap */}
          <motion.div
            animate={
              shouldReduceMotion
                ? undefined
                : hovered
                  ? { rotateX: -34 }
                  : { rotateX: 0 }
            }
            transition={{ type: 'spring', stiffness: 260, damping: 22 }}
            style={{ transformOrigin: 'bottom center' }}
            className="absolute inset-x-0 bottom-0 h-36 sm:h-40 rounded-xl border border-[#F59E0B]/60 bg-gradient-to-br from-[#F59E0B] to-[#D97706] p-5 flex flex-col justify-between text-left shadow-2xl"
          >
            <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.18em] text-[#09090B]/70">
              <span>Reel 01—{String(Math.max(1, projects.length)).padStart(2, '0')}</span>
              <span>4K AI</span>
            </div>
            <div className="font-display text-2xl sm:text-3xl font-semibold text-[#09090B]">
              Portfolio
            </div>
          </motion.div>
        </button>

        <span className="mt-6 text-[11px] uppercase tracking-[0.2em] text-[#A1A1AA]">
          Or keep scrolling
        </span>
      </div>
    </section>
  );
};
