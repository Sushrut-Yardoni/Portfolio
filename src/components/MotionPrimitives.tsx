import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion, useMotionValue, useSpring, useReducedMotion } from 'motion/react';

gsap.registerPlugin(ScrollTrigger);

interface MagneticButtonProps {
  children: React.ReactNode;
  strength?: number;
  className?: string;
}

export const MagneticButton: React.FC<MagneticButtonProps> = ({
  children,
  strength = 0.25,
  className = '',
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);

  const x = useSpring(rawX, { stiffness: 300, damping: 22, mass: 0.4 });
  const y = useSpring(rawY, { stiffness: 300, damping: 22, mass: 0.4 });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (shouldReduceMotion || e.pointerType !== 'mouse') return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dx = Math.max(-10, Math.min(10, (e.clientX - (rect.left + rect.width / 2)) * strength));
    const dy = Math.max(-10, Math.min(10, (e.clientY - (rect.top + rect.height / 2)) * strength));
    rawX.set(dx);
    rawY.set(dy);
  };

  const handlePointerLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={shouldReduceMotion ? undefined : { x, y }}
      whileTap={shouldReduceMotion ? undefined : { scale: 0.96 }}
      className={`inline-block ${className}`}
    >
      {children}
    </motion.div>
  );
};

interface SplitTextRevealProps {
  text: string;
  as?: 'h1' | 'h2' | 'h3' | 'p';
  mode?: 'chars' | 'words';
  className?: string;
  immediate?: boolean;
  delay?: number;
}

/**
 * GSAP ScrollTrigger staggered character-by-character or word-by-word reveal
 */
export const SplitTextReveal: React.FC<SplitTextRevealProps> = ({
  text,
  as: Tag = 'h2',
  mode = 'chars',
  className = '',
  immediate = false,
  delay = 0,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (shouldReduceMotion) return;
    const el = containerRef.current;
    if (!el) return;

    const targets = el.querySelectorAll('.split-unit');
    if (targets.length === 0) return;

    const ctx = gsap.context(() => {
      const animVars: gsap.TweenVars = {
        yPercent: 0,
        opacity: 1,
        duration: mode === 'chars' ? 0.55 : 0.5,
        stagger: mode === 'chars' ? 0.012 : 0.03,
        delay,
        ease: 'power4.out',
      };

      if (!immediate) {
        animVars.scrollTrigger = {
          trigger: el,
          start: 'top 90%',
          once: true,
        };
      }

      gsap.fromTo(
        targets,
        { yPercent: immediate ? 105 : 28, opacity: immediate ? 0 : 1 },
        animVars
      );
    }, containerRef);

    return () => ctx.revert();
  }, [shouldReduceMotion, mode, immediate, delay, text]);

  if (shouldReduceMotion) {
    return <Tag className={className}>{text}</Tag>;
  }

  const words = text.split(' ');

  return (
    <div ref={containerRef}>
      <Tag className={className}>
        {words.map((word, wIdx) => (
          <span key={`${word}-${wIdx}`} className="inline-block whitespace-nowrap mr-[0.26em]">
            {mode === 'chars' ? (
              word.split('').map((char, cIdx) => (
                <span key={`${char}-${cIdx}`} className="inline-block overflow-hidden align-bottom">
                  <span className="split-unit inline-block will-change-transform">{char}</span>
                </span>
              ))
            ) : (
              <span className="inline-block overflow-hidden align-bottom">
                <span className="split-unit inline-block will-change-transform">{word}</span>
              </span>
            )}
          </span>
        ))}
      </Tag>
    </div>
  );
};

interface ScrubbedSplitHeadingProps {
  text: string;
  as?: 'h2' | 'h3';
  className?: string;
}

/**
 * Scroll-scrubbed per-character color-wipe reveal (from muted #3F3F46 to #FAFAFA)
 */
export const ScrubbedSplitHeading: React.FC<ScrubbedSplitHeadingProps> = ({
  text,
  as: Tag = 'h2',
  className = '',
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (shouldReduceMotion) return;
    const el = ref.current;
    if (!el) return;

    const chars = el.querySelectorAll('.scrub-char');
    if (chars.length === 0) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        chars,
        { color: '#52525B' },
        {
          color: '#FAFAFA',
          stagger: 0.04,
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top 85%',
            end: 'top 42%',
            scrub: true,
          },
        }
      );
    }, ref);

    return () => ctx.revert();
  }, [shouldReduceMotion, text]);

  if (shouldReduceMotion) {
    return <Tag className={className}>{text}</Tag>;
  }

  return (
    <div ref={ref}>
      <Tag className={className}>
        {text.split(' ').map((word, wIdx) => (
          <span key={`${word}-${wIdx}`} className="inline-block whitespace-nowrap mr-[0.26em]">
            {word.split('').map((ch, cIdx) => (
              <span key={`${ch}-${cIdx}`} className="scrub-char inline-block">
                {ch}
              </span>
            ))}
          </span>
        ))}
      </Tag>
    </div>
  );
};
