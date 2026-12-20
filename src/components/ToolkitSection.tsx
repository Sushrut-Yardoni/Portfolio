import React, { useState } from 'react';
import { ToolkitConfig } from '../types/portfolio';
import { ScrubbedSplitHeading } from './MotionPrimitives';
import { OpticalTiltCard } from './OpticalTiltCard';

interface ToolkitSectionProps {
  toolkit: ToolkitConfig;
  tools: string[];
}

export const ToolkitSection: React.FC<ToolkitSectionProps> = ({ toolkit, tools }) => {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const capabilities = toolkit.capabilities || [];
  const activeCap = capabilities[selectedIdx] || capabilities[0];

  return (
    <section
      id="toolkit"
      className="relative z-10 mx-auto max-w-[1440px] border-t border-[#27272A]/80 px-5 sm:px-10 lg:px-16 py-24 sm:py-32"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
        <ScrubbedSplitHeading
          as="h2"
          text={toolkit.heading}
          className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-[-0.02em] text-[#FAFAFA]"
        />
        <p className="max-w-sm text-sm text-[#A1A1AA] leading-relaxed">
          {toolkit.subtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left: Unconventional Interactive Optical Capability Grid */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-3">
          {capabilities.map((cap, idx) => {
            const active = idx === selectedIdx;
            return (
              <button
                key={`${cap.name}-${idx}`}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                onMouseEnter={() => setSelectedIdx(idx)}
                className={`group relative rounded-xl border p-5 text-left transition-all duration-200 cursor-pointer ${
                  active
                    ? 'border-[#F59E0B] bg-[#18181B] shadow-[0_10px_30px_rgba(245,158,11,0.1)]'
                    : 'border-[#27272A] bg-[#18181B]/40 hover:border-[#3F3F46]'
                }`}
              >
                <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.18em]">
                  <span className={active ? 'text-[#F59E0B]' : 'text-[#71717A]'}>
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      active ? 'bg-[#F59E0B]' : 'bg-[#27272A]'
                    }`}
                  />
                </div>
                <div className="mt-3 font-display text-lg font-medium text-[#FAFAFA]">
                  {cap.name}
                </div>
              </button>
            );
          })}
        </div>

        {/* Right: Active Discipline Readout + Confirmed Production Stack */}
        <div className="lg:col-span-5">
          <OpticalTiltCard maxTilt={3} className="rounded-2xl">
            <div className="rounded-2xl border border-[#27272A] bg-[#18181B]/90 p-7 sm:p-8 backdrop-blur-md shadow-2xl space-y-6">
              {activeCap && (
                <div>
                  <div className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#F59E0B]">
                    Active Discipline
                  </div>
                  <h3 className="mt-2 font-display text-2xl sm:text-3xl font-medium text-[#FAFAFA]">
                    {activeCap.name}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">
                    {activeCap.note}
                  </p>
                </div>
              )}

              {tools.length > 0 && (
                <div className="border-t border-[#27272A] pt-5">
                  <div className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#A1A1AA] mb-3">
                    Confirmed Production Stack
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {tools.map((tool) => (
                      <span
                        key={tool}
                        className="rounded-full border border-[#27272A] bg-[#09090B] px-3 py-1.5 text-xs text-[#FAFAFA]"
                      >
                        {tool}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </OpticalTiltCard>
        </div>
      </div>
    </section>
  );
};
