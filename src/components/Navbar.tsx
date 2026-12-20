import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

import { SectionVisibility } from '../types/portfolio';

interface NavbarProps {
  filmmakerName: string;
  sections?: SectionVisibility;
}

const ALL_NAV_ITEMS: Array<{
  key: keyof SectionVisibility;
  label: string;
  href: string;
}> = [
  { key: 'hero', label: 'Home', href: '#hero' },
  { key: 'works', label: 'Work', href: '#works' },
  { key: 'about', label: 'About', href: '#about' },
  { key: 'process', label: 'Process', href: '#process' },
  { key: 'contact', label: 'Contact', href: '#contact' },
];

export const Navbar: React.FC<NavbarProps> = ({ filmmakerName, sections }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const navItems = sections
    ? ALL_NAV_ITEMS.filter((item) => sections[item.key] !== false)
    : ALL_NAV_ITEMS;

  return (
    <header className="fixed top-0 left-0 right-0 z-40 pointer-events-none bg-gradient-to-b from-[#09090B]/95 via-[#09090B]/75 to-transparent backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-[1440px] items-center justify-between px-5 sm:px-10 lg:px-14">
        {/* Left Wordmark */}
        <a
          href="#hero"
          className="pointer-events-auto inline-flex items-center gap-2.5 font-sans text-xs sm:text-[13px] font-medium uppercase tracking-[0.26em] text-[#FAFAFA] transition-opacity hover:opacity-80"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#F59E0B]" aria-hidden="true" />
          <span>{filmmakerName}</span>
        </a>

        {/* Minimal Floating Glass Pill Navigation */}
        <nav
          aria-label="Primary Navigation"
          className="pointer-events-auto hidden md:flex items-center gap-1 rounded-full border border-[#27272A]/90 bg-[#18181B]/75 px-2 py-1.5 backdrop-blur-xl shadow-2xl"
        >
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="group relative rounded-full px-4 py-1.5 text-[12px] font-medium tracking-[0.06em] text-[#A1A1AA] transition-colors hover:text-[#FAFAFA]"
            >
              <span className="relative z-10">{item.label}</span>
              <span
                aria-hidden="true"
                className="absolute inset-0 rounded-full bg-[#27272A]/70 opacity-0 scale-95 transition-all duration-200 group-hover:opacity-100 group-hover:scale-100"
              />
            </a>
          ))}
        </nav>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          className="pointer-events-auto flex md:hidden h-10 w-10 items-center justify-center rounded-full border border-[#27272A] bg-[#18181B]/85 text-[#FAFAFA] backdrop-blur-md"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {/* Mobile Floating Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            aria-label="Mobile Navigation"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2 }}
            className="pointer-events-auto mx-5 rounded-2xl border border-[#27272A] bg-[#18181B]/95 p-4 backdrop-blur-xl shadow-2xl md:hidden"
          >
            <div className="flex flex-col gap-1">
              {navItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-4 py-3 text-sm font-medium tracking-[0.06em] text-[#FAFAFA] hover:bg-[#27272A]/60"
                >
                  {item.label}
                </a>
              ))}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
};
