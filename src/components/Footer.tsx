import type { AppView } from '../types/cinema';
import { ApertureMark } from './EditorialIcons';
import { TmdbWordmark } from './TmdbWordmark';

interface FooterProps {
  onSelectView: (view: AppView) => void;
}

export function Footer({ onSelectView }: FooterProps) {
  return (
    <footer className="border-t border-[var(--rule-hairline)] bg-[var(--bg-obsidian)]">
      <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10">
        <div className="grid gap-8 md:grid-cols-[1.2fr_1fr_auto] md:items-end">
          <div>
            <div className="flex items-center gap-2.5">
              <ApertureMark className="h-4 w-4 text-[var(--accent-tungsten)]" />
              <span className="font-display text-2xl italic text-[var(--ink-bone)]">
                FeelFrame
              </span>
            </div>
            <p className="mt-2.5 max-w-[48ch] text-xs leading-relaxed text-[var(--ink-ash)]">
              คลังแนะนำภาพยนตร์ทุกยุคสมัยตามอารมณ์ ขับเคลื่อนด้วยข้อมูลตรวจสอบจาก TMDB และผู้ช่วยคัดสรร AI เพื่อแนะนำภาพยนตร์ที่เหมาะสมกับ MOOD ของคุณ
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3 text-[11px] text-[var(--ink-ash)]">
              <TmdbWordmark className="h-4 text-[var(--ink-bone)]" />
              <span className="text-[11px] leading-relaxed text-[var(--ink-ash-dim)]">
                68313874 เปรมณวงศ์ จันทร์เทศ
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-x-6 gap-y-2 font-mono text-[10px] tracking-[0.16em] uppercase">
            <button
              type="button"
              onClick={() => onSelectView('discover')}
              className="min-h-[44px] text-[var(--ink-ash)] transition-colors hover:text-[var(--ink-bone)]"
            >
              01 Discover
            </button>
            <button
              type="button"
              onClick={() => onSelectView('ai')}
              className="min-h-[44px] text-[var(--ink-ash)] transition-colors hover:text-[var(--ink-bone)]"
            >
              02 AI Curator
            </button>
            <button
              type="button"
              onClick={() => onSelectView('credit')}
              className="min-h-[44px] text-[var(--ink-bone)] underline decoration-[var(--accent-tungsten)] underline-offset-4 transition-colors hover:text-[var(--accent-tungsten)]"
            >
              03 Credit
            </button>
          </div>

          <p className="font-mono text-[9.5px] tracking-[0.18em] text-[var(--ink-ash-dim)] uppercase">
            End Credits · All Eras Archive
          </p>
        </div>
      </div>
    </footer>
  );
}
