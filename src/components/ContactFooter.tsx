import React, { useState } from 'react';
import { ArrowRight, ArrowUpRight, Play } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { ContactConfig } from '../types/portfolio';
import { ScrubbedSplitHeading } from './MotionPrimitives';
import { OpticalTiltCard } from './OpticalTiltCard';

interface ContactFooterProps {
  filmmakerName: string;
  contactEmail: string;
  contact: ContactConfig;
  onOpenShowreel?: () => void;
}

export const ContactFooter: React.FC<ContactFooterProps> = ({
  filmmakerName,
  contactEmail,
  contact,
  onOpenShowreel,
}) => {
  const shouldReduceMotion = useReducedMotion();
  const [ctaHovered, setCtaHovered] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const nameParts = filmmakerName.trim().split(' ');
  const firstName = nameParts[0] || filmmakerName;
  const lastName = nameParts.slice(1).join(' ');

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(contactEmail);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2200);
    } catch {}
  };

  return (
    <footer
      id="contact"
      className="relative isolate z-10 border-t border-[#27272A]/80 bg-[#09090B]/95 backdrop-blur-sm px-5 sm:px-10 lg:px-16 pt-24 pb-12"
    >
      <div className="mx-auto max-w-[1440px]">
        {/* Cinematic Ending CTA Card */}
        <OpticalTiltCard maxTilt={2.5} showViewfinder={false} className="mb-16 rounded-2xl">
          <div className="overflow-hidden rounded-2xl border border-[#27272A] bg-[#18181B]/90 shadow-2xl">
            <div className="p-8 sm:p-12 lg:p-16">
              <ScrubbedSplitHeading
                as="h2"
                text={contact.headline}
                className="font-display text-4xl sm:text-5xl lg:text-[4.25rem] font-bold leading-[1.0] tracking-[-0.02em] text-[#FAFAFA] max-w-4xl"
              />

              <div className="mt-8 flex flex-wrap items-center gap-6">
                <a
                  href={`mailto:${contactEmail}`}
                  className="inline-flex items-center gap-2 border-b border-[#F59E0B]/60 pb-1 text-sm sm:text-base text-[#FAFAFA] hover:text-[#F59E0B] transition-colors"
                >
                  <span>{contactEmail}</span>
                  <ArrowUpRight className="h-4 w-4 text-[#F59E0B]" />
                </a>

                {onOpenShowreel && (
                  <button
                    type="button"
                    onClick={onOpenShowreel}
                    className="inline-flex items-center gap-2 rounded-full border border-[#27272A] bg-[#09090B] px-5 py-2 text-xs font-medium uppercase tracking-[0.14em] text-[#FAFAFA] hover:border-[#F59E0B] hover:text-[#F59E0B] transition-colors cursor-pointer"
                  >
                    <Play className="h-3 w-3 fill-current" aria-hidden="true" />
                    <span>Watch Showreel</span>
                  </button>
                )}

                {contact.linkedinUrl && (
                  <a
                    href={contact.linkedinUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] text-[#A1A1AA] hover:text-[#FAFAFA] transition-colors"
                  >
                    <span>LinkedIn</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                )}

                {contact.instagramUrl && (
                  <a
                    href={contact.instagramUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] text-[#A1A1AA] hover:text-[#FAFAFA] transition-colors"
                  >
                    <span>Instagram</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </div>

            <button
              type="button"
              data-cursor="Copy Email"
              onMouseEnter={() => setCtaHovered(true)}
              onMouseLeave={() => setCtaHovered(false)}
              onClick={handleCopyEmail}
              className="relative flex w-full items-center justify-between border-t border-[#27272A] px-8 sm:px-12 lg:px-16 py-6 sm:py-8 text-left overflow-hidden cursor-pointer"
            >
              <motion.span
                aria-hidden="true"
                initial={false}
                animate={{ y: ctaHovered ? '0%' : '100%' }}
                transition={
                  shouldReduceMotion
                    ? { duration: 0 }
                    : { duration: 0.45, ease: [0.16, 1, 0.3, 1] }
                }
                className="absolute inset-0 bg-[#F59E0B]"
              />
              <span
                className={`relative z-10 inline-flex items-center gap-3 text-sm sm:text-base transition-colors ${
                  ctaHovered ? 'text-[#09090B]' : 'text-[#A1A1AA]'
                }`}
              >
                <ArrowRight className="h-4 w-4 text-[#F59E0B]" />
                {copiedEmail && (
                  <span className="text-xs uppercase tracking-[0.18em]">
                    Copied to clipboard
                  </span>
                )}
              </span>
              <span
                className={`relative z-10 font-display text-2xl sm:text-4xl font-medium transition-colors ${
                  ctaHovered ? 'text-[#09090B]' : 'text-[#FAFAFA]'
                }`}
              >
                {copiedEmail ? 'Email copied' : 'Copy studio email'}
              </span>
            </button>
          </div>
        </OpticalTiltCard>

        {/* Full-Width Split Wordmark Footer */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-t border-[#27272A] pt-10">
          <div className="font-display text-4xl sm:text-6xl lg:text-[5.5rem] font-medium leading-none tracking-tight text-[#F59E0B]">
            {firstName}
          </div>
          {lastName && (
            <div className="font-display text-4xl sm:text-6xl lg:text-[5.5rem] font-medium leading-none tracking-tight text-[#F59E0B] sm:text-right">
              {lastName}
            </div>
          )}
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 text-[11px] uppercase tracking-[0.18em] text-[#A1A1AA]">
          <span>{contact.copyright}</span>
          <div className="flex items-center gap-6">
            <a href="#hero" className="hover:text-[#FAFAFA] transition-colors">
              Home
            </a>
            <a href="#works" className="hover:text-[#FAFAFA] transition-colors">
              Work
            </a>
            <a href="#about" className="hover:text-[#FAFAFA] transition-colors">
              About
            </a>
            <a href="#process" className="hover:text-[#FAFAFA] transition-colors">
              Process
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
