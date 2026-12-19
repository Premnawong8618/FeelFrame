import { motion, useScroll, useSpring } from 'framer-motion';

/** Thin 35mm scroll progress rule positioned directly beneath the sticky masthead */
export function ScrollProgressStrip() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 bottom-[-1px] h-[2px] overflow-hidden"
    >
      <motion.div
        style={{ scaleX, transformOrigin: '0% 50%' }}
        className="h-full w-full bg-[var(--accent-tungsten)]"
      />
    </div>
  );
}
