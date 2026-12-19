import { motion } from 'framer-motion';
import type { AppView } from '../types/cinema';
import { ApertureMark } from './EditorialIcons';
import { ScrollProgressStrip } from './ScrollProgressStrip';

interface MastheadProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  totalResults: number;
  isMockMode?: boolean;
}

const NAV_ITEMS: { key: AppView; label: string }[] = [
  { key: 'discover', label: 'DISCOVER' },
  { key: 'ai', label: 'AI CURATOR' },
  { key: 'credit', label: 'CREDIT' },
];

export function Masthead({
  activeView,
  onSelectView,
  totalResults,
}: MastheadProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-[var(--rule-hairline)] bg-[#0E0D0B]/92 backdrop-blur-[6px]">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-10">
        {/* Brand Masthead */}
        <button
          type="button"
          onClick={() => onSelectView('discover')}
          className="group flex min-h-[44px] items-center gap-2.5 text-left"
          aria-label="FeelFrame หน้าแรก"
        >
          <ApertureMark className="h-[18px] w-[18px] shrink-0 text-[var(--accent-tungsten)] transition-transform duration-500 group-hover:rotate-90" />
          <div className="flex items-baseline gap-2">
            <span className="font-display text-[24px] leading-none tracking-[-0.01em] text-[var(--ink-bone)] sm:text-[26px]">
              FeelFrame
            </span>
            <span className="hidden font-mono text-[9.5px] tracking-[0.2em] text-[var(--ink-ash)] uppercase md:inline">
              Cinema Archive
            </span>
          </div>
        </button>

        {/* Live Archive Metadata (Desktop) */}
        <div className="hidden items-center gap-4 font-mono text-[10px] tracking-[0.16em] text-[var(--ink-ash)] uppercase lg:flex">
          <span>ALL ERAS</span>
          <span className="text-[var(--rule-strong)]">/</span>
          <span className="text-[var(--ink-bone)]">
            {totalResults > 0 ? `${totalResults.toLocaleString('en-US')} TITLES` : 'TMDB INDEX'}
          </span>
        </div>

        {/* Navigation with Framer Motion shared layoutId underline */}
        <nav aria-label="เมนูหลัก" className="flex h-full items-center gap-0.5 sm:gap-2">
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => onSelectView(item.key)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative flex h-full min-w-[44px] items-center px-2 font-mono text-[9.5px] tracking-[0.14em] transition-colors sm:px-3.5 sm:text-[10.5px] sm:tracking-[0.16em] ${
                  isActive
                    ? 'text-[var(--ink-bone)]'
                    : 'text-[var(--ink-ash)] hover:text-[var(--ink-bone)]'
                }`}
              >
                <span className="whitespace-nowrap">{item.label}</span>
                {isActive && (
                  <motion.span
                    layoutId="masthead-active-rule"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute inset-x-2 bottom-[-1px] h-[2px] bg-[var(--accent-tungsten)] sm:inset-x-3.5"
                  />
                )}
              </button>
            );
          })}
        </nav>
      </div>
      <ScrollProgressStrip />
    </header>
  );
}
