import React, { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { motion, useMotionValue, useSpring, useReducedMotion } from 'motion/react';

export const CustomCursor: React.FC = () => {
  const shouldReduceMotion = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [cursorMode, setCursorMode] = useState<'default' | 'pointer' | 'media' | 'arrow'>('default');
  const [label, setLabel] = useState('');

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);

  const x = useSpring(mouseX, { stiffness: 420, damping: 32, mass: 0.35 });
  const y = useSpring(mouseY, { stiffness: 420, damping: 32, mass: 0.35 });

  useEffect(() => {
    if (shouldReduceMotion || typeof window === 'undefined') return;

    const updateEnabled = () => {
      const fineHover =
        window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
        window.innerWidth >= 1024;
      setEnabled(fineHover);
      if (!fineHover) {
        mouseX.set(-100);
        mouseY.set(-100);
        setCursorMode('default');
        setLabel('');
      }
    };

    updateEnabled();
    window.addEventListener('resize', updateEnabled);

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || window.innerWidth < 1024) {
        mouseX.set(-100);
        mouseY.set(-100);
        return;
      }

      const clampedX = Math.min(window.innerWidth - 52, Math.max(52, e.clientX));
      const clampedY = Math.min(window.innerHeight - 24, Math.max(24, e.clientY));
      mouseX.set(clampedX);
      mouseY.set(clampedY);

      const target = e.target as HTMLElement | null;
      if (!target) return;

      const mediaEl = target.closest('[data-cursor]');
      if (mediaEl) {
        const type = mediaEl.getAttribute('data-cursor') || 'View';
        if (type === 'arrow') {
          setCursorMode('arrow');
          setLabel('');
        } else {
          setCursorMode('media');
          setLabel(type);
        }
        return;
      }

      if (target.closest('a, button, input, textarea, select')) {
        setCursorMode('pointer');
        setLabel('');
        return;
      }

      setCursorMode('default');
      setLabel('');
    };

    const onLeave = () => {
      mouseX.set(-100);
      mouseY.set(-100);
      setCursorMode('default');
      setLabel('');
    };

    const onScroll = () => {
      setCursorMode('default');
      setLabel('');
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    return () => {
      window.removeEventListener('resize', updateEnabled);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [shouldReduceMotion, mouseX, mouseY]);

  if (!enabled || shouldReduceMotion) return null;

  const width =
    cursorMode === 'media' ? 96 : cursorMode === 'arrow' ? 54 : cursorMode === 'pointer' ? 38 : 18;
  const height =
    cursorMode === 'media' ? 36 : cursorMode === 'arrow' ? 54 : cursorMode === 'pointer' ? 38 : 18;

  return (
    <motion.div
      aria-hidden="true"
      style={{
        x,
        y,
        translateX: '-50%',
        translateY: '-50%',
      }}
      animate={{
        width,
        height,
        backgroundColor:
          cursorMode === 'media' || cursorMode === 'arrow'
            ? 'rgba(245, 158, 11, 0.95)'
            : cursorMode === 'pointer'
              ? 'rgba(250, 250, 250, 0.14)'
              : 'rgba(250, 250, 250, 0.0)',
        borderColor:
          cursorMode === 'media' || cursorMode === 'arrow'
            ? 'rgba(245, 158, 11, 1)'
            : 'rgba(250, 250, 250, 0.65)',
      }}
      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      className="pointer-events-none fixed top-0 left-0 z-[90] flex items-center justify-center rounded-full border backdrop-blur-[1px]"
    >
      {cursorMode === 'arrow' && <ArrowRight className="h-5 w-5 text-[#09090B]" />}
      {cursorMode === 'media' && label && (
        <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#09090B] whitespace-nowrap px-2">
          {label}
        </span>
      )}
    </motion.div>
  );
};
