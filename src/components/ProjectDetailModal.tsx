import React, { useEffect } from 'react';
import { X, ArrowLeft, ArrowRight } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { FilmProject } from '../types/portfolio';

interface ProjectDetailModalProps {
  project: FilmProject;
  projects: FilmProject[];
  onClose: () => void;
  onSelectProject: (project: FilmProject) => void;
}

export const ProjectDetailModal: React.FC<ProjectDetailModalProps> = ({
  project,
  projects,
  onClose,
  onSelectProject,
}) => {
  const shouldReduceMotion = useReducedMotion();
  const currentIndex = projects.findIndex((p) => p.id === project.id);
  const prevProject = currentIndex > 0 ? projects[currentIndex - 1] : null;
  const nextProject =
    currentIndex >= 0 && currentIndex < projects.length - 1
      ? projects[currentIndex + 1]
      : null;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={project.title}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="fixed inset-0 z-50 overflow-y-auto bg-[#09090B]/95 backdrop-blur-xl"
    >
      {/* Curtain Mask Reveal */}
      {!shouldReduceMotion && (
        <motion.div
          initial={{ y: '0%' }}
          animate={{ y: '-100%' }}
          transition={{ duration: 0.6, ease: [0.77, 0, 0.175, 1] }}
          className="pointer-events-none fixed inset-0 z-50 bg-[#09090B]"
        />
      )}

      <div className="mx-auto max-w-[1280px] px-5 sm:px-10 py-8 sm:py-12">
        {/* Top Bar */}
        <div className="flex items-center justify-between border-b border-[#27272A] pb-5">
          <div className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#A1A1AA]">
            {project.category} · {project.year} · {project.duration}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close project detail"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#27272A] bg-[#18181B] text-[#FAFAFA] hover:border-[#F59E0B] hover:text-[#F59E0B] transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Final Film / Shared-Element Video Theater */}
        <motion.div
          layoutId={shouldReduceMotion ? undefined : `work-media-${project.id}`}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="mt-8 aspect-video w-full overflow-hidden rounded-xl border border-[#27272A] bg-black shadow-2xl"
        >
          <video
            key={project.videoUrl}
            src={project.videoUrl}
            controls
            autoPlay
            playsInline
            className="h-full w-full object-contain"
          />
        </motion.div>

        {/* Cinematic Case Study Breakdown */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-6">
            <h2 className="font-display text-4xl sm:text-5xl font-medium tracking-tight text-[#FAFAFA]">
              {project.title}
            </h2>

            <div>
              <h3 className="text-[11px] uppercase tracking-[0.2em] text-[#F59E0B] mb-2">
                Project Overview &amp; Creative Concept
              </h3>
              <p className="text-sm sm:text-base leading-relaxed text-[#A1A1AA]">
                {project.description}
              </p>
            </div>

            <div>
              <h3 className="text-[11px] uppercase tracking-[0.2em] text-[#F59E0B] mb-2">
                Production Process
              </h3>
              <p className="text-sm leading-relaxed text-[#A1A1AA]">
                {project.processSummary ||
                  'Directed from classical shot blocking and anamorphic lensing principles through neural synthesis, optical motion control, and 35mm color finishing.'}
              </p>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-5">
            {/* AI Tools & Techniques */}
            <div className="rounded-xl border border-[#27272A] bg-[#18181B] p-6">
              <div className="text-[11px] uppercase tracking-[0.2em] text-[#F59E0B]">
                AI Tools &amp; Techniques
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {project.tools.map((tool) => (
                  <span
                    key={tool}
                    className="rounded-full border border-[#27272A] bg-[#09090B] px-3 py-1 text-xs text-[#FAFAFA]"
                  >
                    {tool}
                  </span>
                ))}
              </div>
            </div>

            {/* Credits & Role */}
            <div className="rounded-xl border border-[#27272A] bg-[#18181B] p-6">
              <h3 className="text-[11px] uppercase tracking-[0.2em] text-[#F59E0B] mb-4">
                Credits
              </h3>
              <div className="divide-y divide-[#27272A]">
                <div className="pb-3 flex justify-between text-xs">
                  <span className="uppercase tracking-[0.16em] text-[#A1A1AA]">Role</span>
                  <span className="text-[#FAFAFA]">
                    {project.role || 'Creative Director & AI Filmmaker'}
                  </span>
                </div>
                <div className="py-3 flex justify-between text-xs">
                  <span className="uppercase tracking-[0.16em] text-[#A1A1AA]">Format</span>
                  <span className="text-[#FAFAFA]">{project.category}</span>
                </div>
                <div className="pt-3 flex justify-between text-xs">
                  <span className="uppercase tracking-[0.16em] text-[#A1A1AA]">Year / Runtime</span>
                  <span className="text-[#FAFAFA] tabular-nums">
                    {project.year} · {project.duration}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Visual Reference Frame (never expose legacy /assets/aistudio/ dashboard screenshots) */}
        <div className="mt-10">
          <div className="text-[11px] uppercase tracking-[0.2em] text-[#F59E0B] mb-3">
            Visual Reference Frame
          </div>
          <div className="aspect-video overflow-hidden rounded-xl border border-[#27272A] bg-[#18181B] max-w-2xl">
            {project.thumbnailUrl && !project.thumbnailUrl.includes('/assets/aistudio/') ? (
              <img
                src={project.thumbnailUrl}
                alt={`${project.title} visual reference`}
                loading="lazy"
                className="h-full w-full object-cover"
              />
            ) : (
              <video
                src={`${project.videoUrl}#t=2.5`}
                autoPlay
                muted
                loop
                playsInline
                className="h-full w-full object-cover"
              />
            )}
          </div>
        </div>

        {/* Prev / Next Film Navigation */}
        <div className="mt-12 flex items-center justify-between border-t border-[#27272A] pt-6">
          {prevProject ? (
            <button
              type="button"
              onClick={() => onSelectProject(prevProject)}
              className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#A1A1AA] hover:text-[#F59E0B] transition-colors cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>{prevProject.title}</span>
            </button>
          ) : (
            <div />
          )}

          {nextProject ? (
            <button
              type="button"
              onClick={() => onSelectProject(nextProject)}
              className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#A1A1AA] hover:text-[#F59E0B] transition-colors cursor-pointer"
            >
              <span>{nextProject.title}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <div />
          )}
        </div>
      </div>
    </motion.div>
  );
};
