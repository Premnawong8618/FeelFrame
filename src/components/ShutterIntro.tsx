import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

const SESSION_KEY = 'feelframe_shutter_seen_v1';

/**
 * Opening Shutter Wipe (≤ 0.8s, once per session, skipped if prefers-reduced-motion)
 */
export function ShutterIntro() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced) return;
      if (window.sessionStorage.getItem(SESSION_KEY) === '1') return;
      window.sessionStorage.setItem(SESSION_KEY, '1');
      setVisible(true);
      const timer = window.setTimeout(() => setVisible(false), 740);
      return () => window.clearTimeout(timer);
    } catch {
      return undefined;
    }
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[80] overflow-hidden"
        >
          <motion.div
            initial={{ y: '0%' }}
            animate={{ y: '-100%' }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.65, ease: [0.76, 0, 0.24, 1], delay: 0.08 }}
            className="absolute inset-x-0 top-0 h-1/2 border-b border-[var(--accent-tungsten)]/50 bg-[#0E0D0B]"
          />
          <motion.div
            initial={{ y: '0%' }}
            animate={{ y: '100%' }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.65, ease: [0.76, 0, 0.24, 1], delay: 0.08 }}
            className="absolute inset-x-0 bottom-0 h-1/2 border-t border-[var(--accent-tungsten)]/50 bg-[#0E0D0B]"
          />
          <motion.div
            initial={{ opacity: 1 }}
            animate={{ opacity: 0 }}
            transition={{ duration: 0.28, delay: 0.05 }}
            className="absolute inset-0 flex items-center justify-center"
          >
            <span className="font-mono text-[10px] tracking-[0.32em] text-[#EDE8DF]/80 uppercase">
              FeelFrame · Cinema Archive
            </span>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
