import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Grid,
  List,
  RefreshCw,
  RotateCcw,
  Search,
  Shuffle,
  Sparkles,
  Ticket,
  X,
} from 'lucide-react';
import type {
  GalleryMode,
  MoodKey,
  MovieSummary,
  RuntimeFilter,
  SortFilter,
  YearRangeFilter,
} from '../types/cinema';
import {
  MOOD_CONFIG,
  MOOD_ORDER,
  RUNTIME_OPTIONS,
  SORT_OPTIONS,
  YEAR_RANGE_OPTIONS,
  inferMoodFromGenreIds,
} from '../data/moods';
import { buildBackdropUrl, formatVote } from '../lib/format';
import { TmdbPoster } from './TmdbPoster';
import { TiltFrame } from './TiltFrame';
import { RatingDiamond, RegistrationMark } from './EditorialIcons';

interface DiscoverViewProps {
  movies: MovieSummary[];
  loading: boolean;
  error: string | null;
  notice: string | null;
  page: number;
  totalPages: number;
  totalResults: number;
  selectedMood: MoodKey | 'all';
  yearRange: YearRangeFilter;
  runtimeFilter: RuntimeFilter;
  sortFilter: SortFilter;
  searchQuery: string;
  galleryMode: GalleryMode;
  featuredMovie: MovieSummary | null;
  onSelectMood: (mood: MoodKey | 'all') => void;
  onSelectYearRange: (range: YearRangeFilter) => void;
  onSelectRuntime: (runtime: RuntimeFilter) => void;
  onSelectSort: (sort: SortFilter) => void;
  onSearchChange: (q: string) => void;
  onPageChange: (page: number) => void;
  onSelectGalleryMode: (mode: GalleryMode) => void;
  onResetFilters: () => void;
  onRetry: () => void;
  onOpenMovie: (movie: MovieSummary) => void;
  onHoverMovie: (movie: MovieSummary) => void;
  onSurpriseScreening: () => void;
  onGoAiCurator: () => void;
}

export function DiscoverView({
  movies,
  loading,
  error,
  notice,
  page,
  totalPages,
  totalResults,
  selectedMood,
  yearRange,
  runtimeFilter,
  sortFilter,
  searchQuery,
  galleryMode,
  featuredMovie,
  onSelectMood,
  onSelectYearRange,
  onSelectRuntime,
  onSelectSort,
  onSearchChange,
  onPageChange,
  onSelectGalleryMode,
  onResetFilters,
  onRetry,
  onOpenMovie,
  onHoverMovie,
  onSurpriseScreening,
  onGoAiCurator,
}: DiscoverViewProps) {
  const prefersReduced = useReducedMotion();
  const [cursorPreview, setCursorPreview] = useState<{
    movie: MovieSummary;
    x: number;
    y: number;
  } | null>(null);

  // Warm Projector Spotlight Cursor (desktop pointer: fine only)
  const [finePointer, setFinePointer] = useState(false);
  const [spotlight, setSpotlight] = useState({ x: 32, y: 38, active: false });

  useEffect(() => {
    const mq = window.matchMedia('(pointer: fine)');
    const rm = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setFinePointer(mq.matches && !rm.matches);
    sync();
    mq.addEventListener('change', sync);
    rm.addEventListener('change', sync);
    return () => {
      mq.removeEventListener('change', sync);
      rm.removeEventListener('change', sync);
    };
  }, []);

  const handleHeroPointerMove = (e: React.MouseEvent<HTMLElement>) => {
    if (!finePointer) return;
    const rect = e.currentTarget.getBoundingClientRect();
    setSpotlight({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
      active: true,
    });
  };

  const handleRowPointerMove = (
    e: React.MouseEvent<HTMLButtonElement>,
    movie: MovieSummary
  ) => {
    setCursorPreview({ movie, x: e.clientX, y: e.clientY });
  };

  const heroBackdropUrl = buildBackdropUrl(featuredMovie?.backdropPath ?? null);
  const hasFilters =
    selectedMood !== 'all' ||
    yearRange !== 'all' ||
    runtimeFilter !== 'all' ||
    searchQuery.trim().length > 0;

  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-24 sm:px-6 lg:px-10">
      {/* Polite Safe Mock Mode Banner */}
      {notice && (
        <div
          role="status"
          className="mt-5 border-l-2 border-[var(--accent-tungsten)] bg-[var(--accent-tungsten-soft)] px-4 py-2.5 text-xs text-[var(--ink-bone)]"
        >
          {notice}
        </div>
      )}

      {/* ── ASYMMETRIC SPLIT HERO + AMBIENT BACKDROP + SPOTLIGHT ───────────── */}
      <section
        className="relative overflow-hidden border-b border-[var(--rule-hairline)] pt-10 pb-12 lg:pt-14 lg:pb-16"
        onMouseMove={handleHeroPointerMove}
        onMouseLeave={() => setSpotlight((s) => ({ ...s, active: false }))}
      >
        {/* Ambient Backdrop Crossfade */}
        <AnimatePresence mode="wait">
          {heroBackdropUrl && !prefersReduced && (
            <motion.div
              key={heroBackdropUrl}
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.18 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.7 }}
              aria-hidden="true"
              className="pointer-events-none absolute -inset-6 overflow-hidden"
            >
              <img
                src={heroBackdropUrl}
                alt=""
                className="h-full w-full scale-105 object-cover blur-[26px]"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#0E0D0B] via-[#0E0D0B]/70 to-[#0E0D0B]" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0E0D0B] via-transparent to-[#0E0D0B]/80" />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Warm Projector Spotlight Cursor */}
        {finePointer && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-opacity duration-500"
            style={{
              opacity: spotlight.active ? 1 : 0,
              background: `radial-gradient(circle 360px at ${spotlight.x}% ${spotlight.y}%, rgba(237, 214, 178, 0.06), transparent 72%)`,
            }}
          />
        )}

        <div className="relative z-10 grid gap-10 lg:grid-cols-[minmax(0,1.4fr)_380px] lg:gap-12">
          {/* Left: Editorial Typography + Search + Mood Program */}
          <div className="flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-3 font-mono text-[10px] tracking-[0.2em] text-[var(--ink-ash)] uppercase">
                <RegistrationMark className="h-3 w-3 text-[var(--accent-tungsten)]" />
                <span>Vol. 02 · TMDB Verified · All Eras</span>
              </div>

              {/* Masked Line Reveal */}
              <motion.h1
                initial={
                  prefersReduced
                    ? false
                    : { clipPath: 'inset(0 0 100% 0)', opacity: 0.4, y: 12 }
                }
                animate={{ clipPath: 'inset(0 0 0% 0)', opacity: 1, y: 0 }}
                transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                className="mt-5 font-thai-serif text-[clamp(2.2rem,5vw,4.25rem)] leading-[1.12] tracking-[-0.02em] text-[var(--ink-bone)]"
              >
                ค้นหาภาพยนตร์
                <br className="hidden sm:block" />
                ตาม
                <span className="px-2 font-display italic font-normal text-[var(--accent-tungsten)] sm:px-3">
                  mood
                </span>
                ของคืนนี้
              </motion.h1>

              <p className="mt-4 max-w-[54ch] text-[15px] leading-[1.75] text-[var(--ink-ash)]">
                ค้นหาภาพยนตร์ตามอารมณ์ พร้อมข้อมูล โปสเตอร์ ตัวอย่างทางการ และรีวิวผู้ชมจากฐานข้อมูล TMDB หรือให้ AI Curator ช่วยคัดสรรเรื่องที่ตรงกับความรู้สึกของคุณ
              </p>

              {/* Editorial Search Bar + AI Shortcut */}
              <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:items-center">
                <div className="relative flex-1 max-w-md">
                  <Search
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--ink-ash)]"
                    strokeWidth={1.35}
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => onSearchChange(e.target.value)}
                    placeholder="ค้นหาชื่อเรื่องภาษาอังกฤษหรือไทย..."
                    aria-label="ค้นหาชื่อภาพยนตร์"
                    className="min-h-[46px] w-full border border-[var(--rule-strong)] bg-[#0E0D0B]/90 pr-10 pl-10 text-sm text-[var(--ink-bone)] placeholder:text-[var(--ink-ash-dim)] focus:border-[var(--accent-tungsten)] focus:outline-none"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => onSearchChange('')}
                      aria-label="ล้างคำค้นหา"
                      className="absolute top-1/2 right-1 flex h-9 w-9 -translate-y-1/2 items-center justify-center text-[var(--ink-ash)] hover:text-[var(--ink-bone)]"
                    >
                      <X className="h-3.5 w-3.5" strokeWidth={1.4} />
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={onGoAiCurator}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 border border-[var(--accent-tungsten)]/65 bg-[var(--accent-tungsten-soft)] px-4 text-xs font-medium text-[var(--ink-bone)] transition-colors hover:bg-[var(--accent-tungsten)]"
                >
                  <Sparkles className="h-3.5 w-3.5" strokeWidth={1.4} />
                  <span>ถาม AI Curator</span>
                </button>
              </div>
            </div>

            {/* Festival Program Mood List */}
            <div className="mt-9 lg:mt-11">
              <div className="mb-3 flex items-center justify-between font-mono text-[9.5px] tracking-[0.18em] text-[var(--ink-ash)] uppercase">
                <span>Program By Mood / เลือกอารมณ์</span>
                <span>
                  {totalResults > 0 ? `${totalResults.toLocaleString('en-US')} TITLES` : '00 TITLES'}
                </span>
              </div>

              <div className="grid grid-cols-2 border-t border-l border-[var(--rule-hairline)] bg-[#0E0D0B]/60 sm:grid-cols-3 lg:grid-cols-6">
                <button
                  type="button"
                  onClick={() => onSelectMood('all')}
                  className={`group relative flex min-h-[60px] flex-col items-start justify-between border-r border-b border-[var(--rule-hairline)] px-3.5 py-2.5 text-left transition-colors ${
                    selectedMood === 'all'
                      ? 'bg-[var(--accent-tungsten-soft)] text-[var(--ink-bone)]'
                      : 'text-[var(--ink-ash)] hover:bg-[var(--bg-charcoal)] hover:text-[var(--ink-bone)]'
                  }`}
                >
                  <span
                    className={`font-mono text-[9.5px] tracking-[0.16em] ${
                      selectedMood === 'all'
                        ? 'text-[var(--accent-tungsten)]'
                        : 'text-[var(--ink-ash-dim)]'
                    }`}
                  >
                    00
                  </span>
                  <span className="text-[13px] font-medium">ทั้งหมด</span>
                  {selectedMood === 'all' && (
                    <motion.span
                      layoutId="mood-active-edge"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute inset-x-0 bottom-0 h-[2px] bg-[var(--accent-tungsten)]"
                    />
                  )}
                </button>

                {MOOD_ORDER.map((moodKey) => {
                  const mood = MOOD_CONFIG[moodKey];
                  const isActive = selectedMood === moodKey;
                  return (
                    <button
                      key={moodKey}
                      type="button"
                      onClick={() => onSelectMood(moodKey)}
                      className={`group relative flex min-h-[60px] flex-col items-start justify-between border-r border-b border-[var(--rule-hairline)] px-3.5 py-2.5 text-left transition-colors ${
                        isActive
                          ? 'bg-[var(--accent-tungsten-soft)] text-[var(--ink-bone)]'
                          : 'text-[var(--ink-ash)] hover:bg-[var(--bg-charcoal)] hover:text-[var(--ink-bone)]'
                      }`}
                    >
                      <span
                        className={`font-mono text-[9.5px] tracking-[0.16em] ${
                          isActive ? 'text-[var(--accent-tungsten)]' : 'text-[var(--ink-ash-dim)]'
                        }`}
                      >
                        {mood.code}
                      </span>
                      <span className="text-[13px] font-medium leading-tight">{mood.labelTh}</span>
                      {isActive && (
                        <motion.span
                          layoutId="mood-active-edge"
                          transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                          className="absolute inset-x-0 bottom-0 h-[2px] bg-[var(--accent-tungsten)]"
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              {selectedMood !== 'all' && !searchQuery.trim() && (
                <p className="mt-3 text-xs leading-relaxed text-[var(--ink-ash)]">
                  <span className="mr-2 font-mono text-[10px] tracking-[0.14em] text-[var(--accent-tungsten)] uppercase">
                    {MOOD_CONFIG[selectedMood].labelEn} —
                  </span>
                  {MOOD_CONFIG[selectedMood].descriptionTh}
                </p>
              )}
              {searchQuery.trim() && (
                <p className="mt-3 font-mono text-[10px] tracking-[0.08em] text-[var(--ink-ash)]">
                  กำลังค้นหาชื่อเรื่อง “{searchQuery.trim()}”
                </p>
              )}
            </div>
          </div>

          {/* Right: Featured Screening Ticket with Notches & 3D Tilt */}
          <div className="flex flex-col">
            <div className="mb-2.5 flex items-center justify-between font-mono text-[9.5px] tracking-[0.18em] text-[var(--ink-ash)] uppercase">
              <span className="flex items-center gap-1.5">
                <Ticket className="h-3.5 w-3.5 text-[var(--accent-tungsten)]" strokeWidth={1.35} />
                <span>Featured Ticket</span>
              </span>
              <span>รอบฉายคืนนี้</span>
            </div>

            {featuredMovie ? (
              <TiltFrame maxDeg={4}>
                <div
                  className="ticket-notch-surface border border-[var(--rule-strong)] bg-[var(--bg-charcoal)]"
                  style={{ ['--notch-y' as string]: '70%' }}
                >
                  <button
                    type="button"
                    onClick={() => onOpenMovie(featuredMovie)}
                    className="group block w-full text-left"
                  >
                    <div className="p-4 pb-3">
                      <TmdbPoster movie={featuredMovie} orientation="landscape" />
                    </div>

                    <div className="px-5 pt-1 pb-4">
                      <div className="flex items-baseline justify-between gap-3">
                        <h2 className="line-clamp-1 font-display text-[26px] italic leading-tight text-[var(--ink-bone)] transition-colors group-hover:text-[var(--accent-tungsten)]">
                          {featuredMovie.title}
                        </h2>
                        <span className="shrink-0 font-mono text-[10px] tracking-[0.14em] text-[var(--accent-tungsten)]">
                          {featuredMovie.year}
                        </span>
                      </div>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--ink-ash)]">
                        {featuredMovie.overview || featuredMovie.originalTitle}
                      </p>
                      <div className="mt-3 flex items-center justify-between font-mono text-[9.5px] tracking-[0.14em] text-[var(--ink-ash)] uppercase">
                        <span>TMDB ★ {formatVote(featuredMovie.voteAverage)}</span>
                        <span>{featuredMovie.voteCount.toLocaleString('en-US')} VOTES</span>
                      </div>
                    </div>
                  </button>

                  <div className="px-5">
                    <div className="perforated-rule-accent" />
                  </div>

                  <div className="flex items-center justify-between gap-3 px-5 py-4">
                    <button
                      type="button"
                      onClick={onSurpriseScreening}
                      className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 bg-[var(--accent-tungsten)] px-4 text-xs font-medium tracking-[0.04em] text-[var(--ink-bone)] transition-colors hover:bg-[#DC5A3F]"
                    >
                      <Shuffle className="h-3.5 w-3.5" strokeWidth={1.5} />
                      <span>สุ่มรอบฉายให้หน่อย</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenMovie(featuredMovie)}
                      aria-label="เปิดรายละเอียดเรื่องนี้"
                      className="flex h-[44px] w-[44px] shrink-0 items-center justify-center border border-[var(--rule-strong)] text-[var(--ink-bone)] transition-colors hover:border-[var(--ink-bone)] hover:bg-[var(--bg-elevated)]"
                    >
                      <ArrowUpRight className="h-4 w-4" strokeWidth={1.35} />
                    </button>
                  </div>
                </div>
              </TiltFrame>
            ) : loading ? (
              <div className="aspect-[4/4.3] animate-pulse border border-[var(--rule-hairline)] bg-[var(--bg-charcoal)]" />
            ) : (
              <div className="flex min-h-[340px] flex-col items-center justify-center border border-dashed border-[var(--rule-strong)] bg-[var(--bg-charcoal)] p-8 text-center">
                <Ticket className="h-7 w-7 text-[var(--ink-ash-dim)]" strokeWidth={1.2} />
                <p className="mt-3 font-thai-serif text-base text-[var(--ink-bone)]">
                  ไม่มีตั๋วแนะนำในเงื่อนไขนี้
                </p>
                <button
                  type="button"
                  onClick={onResetFilters}
                  className="mt-4 min-h-[44px] border border-[var(--rule-strong)] px-4 font-mono text-[10px] tracking-[0.14em] text-[var(--ink-bone)] uppercase hover:border-[var(--accent-tungsten)]"
                >
                  Reset Filters
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ── 1px ARCHITECTURAL CONTROL STRIP ───────────────────────────────── */}
      <section className="flex flex-col gap-3 border-b border-[var(--rule-hairline)] py-4 xl:flex-row xl:items-center xl:justify-between">
        {/* Year Range + Runtime + Sort */}
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={yearRange}
            onChange={(e) => onSelectYearRange(e.target.value as YearRangeFilter)}
            aria-label="กรองช่วงปีฉาย"
            className="min-h-[44px] border border-[var(--rule-hairline)] bg-[var(--bg-charcoal)] px-3 font-mono text-[10px] tracking-[0.08em] text-[var(--ink-bone)] focus:border-[var(--accent-tungsten)] focus:outline-none"
          >
            {YEAR_RANGE_OPTIONS.map((opt) => (
              <option key={opt.key} value={opt.key}>
                ปี: {opt.label}
              </option>
            ))}
          </select>

          <select
            value={runtimeFilter}
            onChange={(e) => onSelectRuntime(e.target.value as RuntimeFilter)}
            aria-label="กรองความยาวภาพยนตร์"
            className="min-h-[44px] border border-[var(--rule-hairline)] bg-[var(--bg-charcoal)] px-3 font-mono text-[10px] tracking-[0.08em] text-[var(--ink-bone)] focus:border-[var(--accent-tungsten)] focus:outline-none"
          >
            {RUNTIME_OPTIONS.map((opt) => (
              <option key={opt.key} value={opt.key}>
                เวลา: {opt.label}
              </option>
            ))}
          </select>

          <select
            value={sortFilter}
            onChange={(e) => onSelectSort(e.target.value as SortFilter)}
            aria-label="เรียงลำดับ"
            className="min-h-[44px] border border-[var(--rule-hairline)] bg-[var(--bg-charcoal)] px-3 font-mono text-[10px] tracking-[0.08em] text-[var(--ink-bone)] focus:border-[var(--accent-tungsten)] focus:outline-none"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.key} value={opt.key}>
                เรียง: {opt.label}
              </option>
            ))}
          </select>

          {hasFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex min-h-[44px] items-center gap-1.5 border border-[var(--rule-hairline)] px-3 font-mono text-[10px] tracking-[0.12em] text-[var(--ink-ash)] uppercase transition-colors hover:border-[var(--rule-strong)] hover:text-[var(--ink-bone)]"
            >
              <RotateCcw className="h-3 w-3" strokeWidth={1.35} />
              <span>ล้างตัวกรอง</span>
            </button>
          )}
        </div>

        {/* Right Controls: View Toggle + Surprise Screening */}
        <div className="flex flex-wrap items-center gap-2">
          <div
            className="flex border border-[var(--rule-hairline)] p-0.5"
            role="group"
            aria-label="สลับมุมมองรายการหนัง"
          >
            {[
              { key: 'gallery' as const, label: 'GALLERY', icon: Grid },
              { key: 'index' as const, label: 'INDEX', icon: List },
            ].map((item) => {
              const Icon = item.icon;
              const active = galleryMode === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => onSelectGalleryMode(item.key)}
                  aria-pressed={active}
                  className={`relative inline-flex min-h-[40px] items-center gap-1.5 px-3 font-mono text-[10px] tracking-[0.14em] transition-colors ${
                    active ? 'text-[var(--bg-obsidian)]' : 'text-[var(--ink-ash)] hover:text-[var(--ink-bone)]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="view-toggle-bg"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute inset-0 bg-[var(--ink-bone)]"
                    />
                  )}
                  <Icon className="relative z-10 h-3.5 w-3.5" strokeWidth={1.4} />
                  <span className="relative z-10">{item.label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onSurpriseScreening}
            className="inline-flex min-h-[44px] items-center gap-2 border border-[var(--accent-tungsten)]/65 bg-[var(--accent-tungsten-soft)] px-4 font-mono text-[10px] tracking-[0.14em] text-[var(--ink-bone)] uppercase transition-colors hover:bg-[var(--accent-tungsten)]"
          >
            <Shuffle className="h-3.5 w-3.5" strokeWidth={1.4} />
            <span>Surprise Screening</span>
          </button>
        </div>
      </section>

      {/* ── ERROR BANNER + RETRY ──────────────────────────────────────────── */}
      {error && !loading && (
        <section className="mt-8 flex flex-wrap items-center justify-between gap-4 border border-[var(--accent-tungsten)]/60 bg-[var(--accent-tungsten-soft)] p-5">
          <div className="flex items-start gap-3 text-sm text-[var(--ink-bone)]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-tungsten)]" strokeWidth={1.4} />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex min-h-[44px] items-center gap-2 border border-[var(--rule-strong)] bg-[var(--bg-obsidian)] px-4 font-mono text-[10px] tracking-[0.14em] text-[var(--ink-bone)] uppercase hover:border-[var(--accent-tungsten)]"
          >
            <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.4} />
            <span>ลองใหม่</span>
          </button>
        </section>
      )}

      {/* ── LOADING SKELETON ──────────────────────────────────────────────── */}
      {loading && (
        <section className="mt-10 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }, (_, i) => (
            <div key={i} className={i === 0 ? 'sm:col-span-2 space-y-3' : 'space-y-3'}>
              <div
                className={`animate-pulse border border-[var(--rule-hairline)] bg-[var(--bg-charcoal)] ${
                  i === 0 ? 'aspect-[16/10]' : 'aspect-[3/4]'
                }`}
              />
              <div className="h-3 w-24 animate-pulse bg-[var(--bg-elevated)]" />
              <div className="h-6 w-3/4 animate-pulse bg-[var(--bg-elevated)]" />
            </div>
          ))}
        </section>
      )}

      {/* ── EMPTY STATE ───────────────────────────────────────────────────── */}
      {!loading && !error && movies.length === 0 && (
        <section className="py-16">
          <div className="ticket-notch-horizontal mx-auto max-w-xl border border-[var(--rule-strong)] bg-[var(--bg-charcoal)] px-8 py-14 text-center">
            <p className="font-mono text-[10px] tracking-[0.2em] text-[var(--accent-tungsten)] uppercase">
              Admit Zero · Empty Reel
            </p>
            <h3 className="mt-3 font-thai-serif text-2xl text-[var(--ink-bone)]">
              ไม่พบภาพยนตร์ที่ตรงกับเงื่อนไข
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink-ash)]">
              ลองล้างตัวกรองหรือเปลี่ยนคำค้นหา หรือให้ AI Curator ช่วยแนะนำภาพยนตร์ตามอารมณ์แทนได้
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={onResetFilters}
                className="inline-flex min-h-[44px] items-center gap-2 bg-[var(--ink-bone)] px-5 text-xs font-medium text-[var(--bg-obsidian)] transition-colors hover:bg-[var(--accent-tungsten)] hover:text-[var(--ink-bone)]"
              >
                <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>ล้างตัวกรองทั้งหมด</span>
              </button>
              <button
                type="button"
                onClick={onGoAiCurator}
                className="inline-flex min-h-[44px] items-center gap-2 border border-[var(--rule-strong)] px-5 text-xs text-[var(--ink-bone)] hover:border-[var(--accent-tungsten)]"
              >
                <Sparkles className="h-3.5 w-3.5" strokeWidth={1.4} />
                <span>ลองถาม AI Curator</span>
              </button>
            </div>
          </div>
        </section>
      )}

      {/* ── GALLERY VIEW (Asymmetric Editorial Rhythm + 3D Tilt) ─────────── */}
      {!loading && !error && movies.length > 0 && galleryMode === 'gallery' && (
        <section className="mt-10">
          <div className="grid grid-cols-1 gap-x-6 gap-y-11 sm:grid-cols-2 lg:grid-cols-4">
            {movies.map((movie, idx) => {
              const isWide = (idx === 0 && movies.length >= 3) || (idx === 7 && movies.length >= 10);
              const moodKey = inferMoodFromGenreIds(movie.genreIds);
              const mood = MOOD_CONFIG[moodKey];
              const starFill = Math.round(movie.voteAverage / 2);

              return (
                <motion.article
                  key={movie.id}
                  initial={prefersReduced ? false : { opacity: 0, y: 16 }}
                  whileInView={prefersReduced ? undefined : { opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{ duration: 0.42, delay: Math.min(idx * 0.03, 0.22) }}
                  className={isWide ? 'flex flex-col sm:col-span-2' : 'flex flex-col'}
                >
                  <button
                    type="button"
                    onClick={() => onOpenMovie(movie)}
                    onMouseEnter={() => onHoverMovie(movie)}
                    className="group flex h-full flex-col text-left"
                  >
                    <TiltFrame className="w-full" maxDeg={isWide ? 3.5 : 5.5}>
                      <TmdbPoster
                        movie={movie}
                        orientation={isWide ? 'landscape' : 'portrait'}
                      />
                    </TiltFrame>

                    <div className="mt-3.5 flex flex-1 flex-col justify-between border-b border-[var(--rule-hairline)] pb-4 transition-colors group-hover:border-[var(--accent-tungsten)]/60">
                      <div>
                        <div className="flex items-center justify-between gap-2 font-mono text-[9.5px] tracking-[0.16em] text-[var(--ink-ash)] uppercase">
                          <span>
                            <span className="text-[var(--accent-tungsten)]">
                              {String((page - 1) * 20 + idx + 1).padStart(2, '0')}
                            </span>
                            {' · '}
                            {mood.labelTh}
                          </span>
                          <span>{movie.year}</span>
                        </div>

                        <h3
                          className={`mt-2 font-display italic leading-[1.08] text-[var(--ink-bone)] transition-colors group-hover:text-[var(--accent-tungsten)] ${
                            isWide ? 'text-[30px] sm:text-[34px]' : 'text-[24px]'
                          }`}
                        >
                          {movie.title}
                        </h3>
                        {movie.originalTitle !== movie.title && (
                          <p className="mt-1 truncate text-xs text-[var(--ink-ash)]">
                            {movie.originalTitle}
                          </p>
                        )}

                        {isWide && movie.overview && (
                          <p className="mt-2.5 max-w-[60ch] text-[13.5px] leading-[1.7] text-[var(--ink-ash)] line-clamp-2">
                            {movie.overview}
                          </p>
                        )}
                      </div>

                      <div className="mt-3 flex items-center justify-between font-mono text-[9.5px] tracking-[0.12em] text-[var(--ink-ash-dim)] uppercase">
                        <span className="flex items-center gap-1.5">
                          <span>★ {formatVote(movie.voteAverage)}</span>
                          {movie.overviewFallbackEn && (
                            <span className="border border-[var(--rule-hairline)] px-1 text-[8px]">
                              EN
                            </span>
                          )}
                        </span>
                        <span className="flex items-center gap-1 text-[var(--accent-tungsten)]">
                          {[1, 2, 3, 4, 5].map((d) => (
                            <RatingDiamond key={d} filled={d <= starFill} className="h-2.5 w-2.5" />
                          ))}
                        </span>
                      </div>
                    </div>
                  </button>
                </motion.article>
              );
            })}
          </div>
        </section>
      )}

      {/* ── INDEX VIEW (Archival Ledger with Kinetic Floating Preview) ─────── */}
      {!loading && !error && movies.length > 0 && galleryMode === 'index' && (
        <section className="mt-6">
          <div className="hidden grid-cols-[56px_minmax(0,2.2fr)_80px_96px_132px_96px] gap-4 border-b border-[var(--rule-strong)] px-3 py-3 font-mono text-[9.5px] tracking-[0.18em] text-[var(--ink-ash)] uppercase lg:grid">
            <span>NO.</span>
            <span>TITLE</span>
            <span>YEAR</span>
            <span>SCORE</span>
            <span>MOOD</span>
            <span className="text-right">DETAIL</span>
          </div>

          <div className="divide-y divide-[var(--rule-hairline)] border-b border-[var(--rule-hairline)]">
            {movies.map((movie, idx) => {
              const mood = MOOD_CONFIG[inferMoodFromGenreIds(movie.genreIds)];
              return (
                <button
                  key={movie.id}
                  type="button"
                  onClick={() => onOpenMovie(movie)}
                  onMouseEnter={(e) => {
                    onHoverMovie(movie);
                    handleRowPointerMove(e, movie);
                  }}
                  onMouseMove={(e) => handleRowPointerMove(e, movie)}
                  onMouseLeave={() => setCursorPreview(null)}
                  className="group grid min-h-[58px] w-full grid-cols-[44px_minmax(0,1fr)_auto] items-center gap-3 px-2 py-3.5 text-left transition-colors hover:bg-[var(--bg-charcoal)] lg:grid-cols-[56px_minmax(0,2.2fr)_80px_96px_132px_96px] lg:gap-4 lg:px-3"
                >
                  <span className="font-mono text-[11px] tracking-[0.14em] text-[var(--accent-tungsten)]">
                    {String((page - 1) * 20 + idx + 1).padStart(2, '0')}
                  </span>

                  <div className="min-w-0">
                    <span className="block truncate font-display text-[22px] italic leading-tight text-[var(--ink-bone)] transition-colors group-hover:text-[var(--accent-tungsten)]">
                      {movie.title}
                    </span>
                    <span className="block truncate text-xs text-[var(--ink-ash)]">
                      {movie.originalTitle}
                      <span className="lg:hidden"> · {movie.year} · ★ {formatVote(movie.voteAverage)}</span>
                    </span>
                  </div>

                  <span className="hidden font-mono text-[11px] text-[var(--ink-ash)] lg:block">
                    {movie.year}
                  </span>
                  <span className="hidden font-mono text-[11px] text-[var(--ink-bone)] lg:block">
                    ★ {formatVote(movie.voteAverage)}
                  </span>
                  <span className="hidden font-mono text-[10px] tracking-[0.06em] text-[var(--ink-ash)] lg:block">
                    {mood.code} {mood.labelTh}
                  </span>

                  <div className="flex items-center justify-end gap-1 font-mono text-[9.5px] tracking-[0.14em] text-[var(--ink-ash)] uppercase group-hover:text-[var(--accent-tungsten)]">
                    <span>Open</span>
                    <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.35} />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Kinetic Hover Preview Poster (Desktop only) */}
          {cursorPreview && finePointer && (
            <div
              aria-hidden="true"
              className="pointer-events-none fixed z-30 hidden w-[166px] transition-transform duration-150 ease-out lg:block"
              style={{
                left: Math.min(cursorPreview.x + 24, window.innerWidth - 196),
                top: Math.max(16, Math.min(cursorPreview.y - 110, window.innerHeight - 250)),
              }}
            >
              <TmdbPoster movie={cursorPreview.movie} showCaption={false} />
            </div>
          )}
        </section>
      )}

      {/* ── PAGINATION ────────────────────────────────────────────────────── */}
      {!loading && !error && totalPages > 1 && (
        <nav
          aria-label="เปลี่ยนหน้าผลลัพธ์"
          className="mt-12 flex items-center justify-center gap-3 font-mono text-[10.5px] tracking-[0.14em]"
        >
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
            className="inline-flex min-h-[44px] items-center gap-1.5 border border-[var(--rule-hairline)] px-4 text-[var(--ink-bone)] transition-colors hover:border-[var(--rule-strong)] disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ChevronLeft className="h-3.5 w-3.5" strokeWidth={1.4} />
            <span>PREV</span>
          </button>
          <span className="px-2 text-[var(--ink-ash)]">
            PAGE <span className="text-[var(--ink-bone)]">{page}</span> / {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
            className="inline-flex min-h-[44px] items-center gap-1.5 border border-[var(--rule-hairline)] px-4 text-[var(--ink-bone)] transition-colors hover:border-[var(--rule-strong)] disabled:cursor-not-allowed disabled:opacity-35"
          >
            <span>NEXT</span>
            <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.4} />
          </button>
        </nav>
      )}
    </div>
  );
}
