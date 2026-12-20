import React, { useState } from 'react';
import { useReducedMotion } from 'motion/react';

interface OpticalTiltCardProps {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
  showViewfinder?: boolean;
}

/**
 * Interactive 3D perspective card with optical glass sheen and optional DSLR
 * corner focus ticks on hover. Respects prefers-reduced-motion.
 */
export const OpticalTiltCard: React.FC<OpticalTiltCardProps> = ({
  children,
  className = '',
  maxTilt = 4,
  showViewfinder = true,
}) => {
  const shouldReduceMotion = Boolean(useReducedMotion());
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (shouldReduceMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 2 * maxTilt,
      ry: (px - 0.5) * 2 * maxTilt,
      gx: px * 100,
      gy: py * 100,
      active: true,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={
        shouldReduceMotion
          ? undefined
          : {
              transform: `perspective(1100px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
              transition: tilt.active
                ? 'transform 0.12s ease-out'
                : 'transform 0.45s cubic-bezier(0.16, 1, 0.3, 1)',
            }
      }
      className={`relative isolate ${className}`}
    >
      {children}

      {/* Optical Glass Specular Sheen */}
      {!shouldReduceMotion && (
        <div
          aria-hidden="true"
          style={{
            background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(245, 158, 11, 0.12), transparent 55%)`,
          }}
          className={`pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300 ${
            tilt.active ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}

      {/* Subtle DSLR Viewfinder Corner Brackets on Hover */}
      {showViewfinder && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-3 transition-opacity duration-300 ${
            tilt.active ? 'opacity-80' : 'opacity-0'
          }`}
        >
          <span className="absolute top-0 left-0 h-2.5 w-2.5 border-t border-l border-[#F59E0B]/80" />
          <span className="absolute top-0 right-0 h-2.5 w-2.5 border-t border-r border-[#F59E0B]/80" />
          <span className="absolute bottom-0 left-0 h-2.5 w-2.5 border-b border-l border-[#F59E0B]/80" />
          <span className="absolute bottom-0 right-0 h-2.5 w-2.5 border-b border-r border-[#F59E0B]/80" />
        </div>
      )}
    </div>
  );
};
