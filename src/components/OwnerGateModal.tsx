import React, { useEffect, useRef, useState } from 'react';
import { Lock, X, ArrowRight } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { OWNER_PASSCODE } from '../data/portfolioStore';

interface OwnerGateModalProps {
  onSuccess: () => void;
  onClose: () => void;
}

export const OwnerGateModal: React.FC<OwnerGateModalProps> = ({
  onSuccess,
  onClose,
}) => {
  const shouldReduceMotion = useReducedMotion();
  const inputRef = useRef<HTMLInputElement>(null);
  const [passcode, setPasscode] = useState('');
  const [error, setError] = useState(false);

  useEffect(() => {
    const id = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 20);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (passcode.trim() === OWNER_PASSCODE) {
      setError(false);
      onSuccess();
    } else {
      setError(true);
    }
  };

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Studio Access Gate"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="fixed inset-0 z-[80] flex items-center justify-center bg-[#09090B]/95 backdrop-blur-xl p-5"
    >
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, y: 14, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.98 }}
        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-md rounded-xl border border-[#27272A] bg-[#18181B] p-8 shadow-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close studio gate"
          className="absolute top-5 right-5 flex h-8 w-8 items-center justify-center rounded-full border border-[#27272A] text-[#A1A1AA] hover:border-[#F59E0B] hover:text-[#F59E0B] transition-colors cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#F59E0B]/40 bg-[#09090B] text-[#F59E0B]">
          <Lock className="h-4 w-4" />
        </div>

        <h2 className="mt-5 font-display text-3xl text-[#FAFAFA]">Studio Access</h2>
        <p className="mt-2 text-xs leading-relaxed text-[#A1A1AA]">
          Private director console for managing AI film projects and showreel streams.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="studio-passcode"
              className="block text-[11px] uppercase tracking-[0.18em] text-[#A1A1AA]"
            >
              Passcode
            </label>
            <input
              ref={inputRef}
              id="studio-passcode"
              type="password"
              required
              value={passcode}
              onChange={(e) => {
                setPasscode(e.target.value);
                setError(false);
              }}
              placeholder="Enter studio passcode"
              className="mt-2 w-full rounded-md border border-[#27272A] bg-[#09090B] px-4 py-3 text-sm text-[#FAFAFA] placeholder-[#A1A1AA]/50 focus:border-[#F59E0B] focus:outline-none"
            />
          </div>

          {error && (
            <p role="alert" className="text-xs text-[#EF4444]">
              Invalid passcode. Please try again.
            </p>
          )}

          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-md bg-[#F59E0B] py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#09090B] transition-colors hover:bg-[#D97706] cursor-pointer"
          >
            <span>Enter Console</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </form>
      </motion.div>
    </motion.div>
  );
};
