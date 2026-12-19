import { useEffect, useState, type ReactNode } from 'react';

interface TiltFrameProps {
  children: ReactNode;
  className?: string;
  maxDeg?: number;
}

/**
 * 3D Magnetic Poster Tilt (±6° max) + subtle warm sheen
 * Uses GPU-composited `transform` and `opacity` only, strictly enabled on `pointer: fine` devices.
 */
export function TiltFrame({ children, className = '', maxDeg = 5.5 }: TiltFrameProps) {
  const [enabled, setEnabled] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, sx: 50, sy: 50, active: false });

  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setEnabled(fine.matches && !reduced.matches);
    update();
    fine.addEventListener('change', update);
    reduced.addEventListener('change', update);
    return () => {
      fine.removeEventListener('change', update);
      reduced.removeEventListener('change', update);
    };
  }, []);

  if (!enabled) {
    return <div className={className}>{children}</div>;
  }

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * maxDeg * 2,
      ry: (px - 0.5) * maxDeg * 2,
      sx: px * 100,
      sy: py * 100,
      active: true,
    });
  };

  const handleLeave = () => {
    setTilt({ rx: 0, ry: 0, sx: 50, sy: 50, active: false });
  };

  return (
    <div
      className={`relative [perspective:900px] ${className}`}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
    >
      <div
        className="relative will-change-transform transition-transform ease-out"
        style={{
          transform: tilt.active
            ? `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg)`
            : 'rotateX(0deg) rotateY(0deg)',
          transitionDuration: tilt.active ? '90ms' : '420ms',
        }}
      >
        {children}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: tilt.active ? 1 : 0,
            background: `radial-gradient(circle 180px at ${tilt.sx}% ${tilt.sy}%, rgba(237,232,223,0.11), transparent 72%)`,
          }}
        />
      </div>
    </div>
  );
}
