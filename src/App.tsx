import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import type {
  AppView,
  GalleryMode,
  MoodKey,
  MovieSummary,
  RuntimeFilter,
  SortFilter,
  YearRangeFilter,
} from './types/cinema';
import { fetchMovies } from './lib/api';
import { useLenis } from './hooks/useLenis';
import { FilmGrain } from './components/FilmGrain';
import { ShutterIntro } from './components/ShutterIntro';
import { Masthead } from './components/Masthead';
import { DiscoverView } from './components/DiscoverView';
import { AiCuratorView } from './components/AiCuratorView';
import { CreditView } from './components/CreditView';
import { ScreeningDrawer } from './components/ScreeningDrawer';
import { Footer } from './components/Footer';

export default function App() {
  useLenis();

  const [activeView, setActiveView] = useState<AppView>('discover');
  const [selectedMood, setSelectedMood] = useState<MoodKey | 'all'>('all');
  const [yearRange, setYearRange] = useState<YearRangeFilter>('all');
  const [runtimeFilter, setRuntimeFilter] = useState<RuntimeFilter>('all');
  const [sortFilter, setSortFilter] = useState<SortFilter>('popular');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [page, setPage] = useState(1);
  const [galleryMode, setGalleryMode] = useState<GalleryMode>('gallery');

  const [movies, setMovies] = useState<MovieSummary[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [totalResults, setTotalResults] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [isMockMode, setIsMockMode] = useState(false);
  const [reloadTick, setReloadTick] = useState(0);

  const [drawerMovie, setDrawerMovie] = useState<MovieSummary | null>(null);
  const [hoveredMovieId, setHoveredMovieId] = useState<number | null>(null);

  // Handoff prompt from Detail Drawer → AI Curator
  const [aiSeedPrompt, setAiSeedPrompt] = useState<string | null>(null);

  // Surprise Screening roulette state
  const [rouletteMovie, setRouletteMovie] = useState<MovieSummary | null>(null);
  const [isSpinning, setIsSpinning] = useState(false);
  const spinTimerRef = useRef<number | null>(null);

  // Subtle toast notification
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2800);
  }, []);

  // Debounce search query
  useEffect(() => {
    const t = window.setTimeout(() => {
      setDebouncedQuery(searchInput.trim());
      setPage(1);
    }, 360);
    return () => window.clearTimeout(t);
  }, [searchInput]);

  // Fetch movies from backend proxy `/api/movies`
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    fetchMovies({
      mood: selectedMood,
      yearRange,
      runtime: runtimeFilter,
      sort: sortFilter,
      q: debouncedQuery,
      page,
    })
      .then((res) => {
        if (cancelled) return;
        setMovies(res.results);
        setTotalPages(res.totalPages);
        setTotalResults(res.totalResults);
        setIsMockMode(Boolean(res.isMock));
        setNotice(res.notice ?? null);
      })
      .catch((err) => {
        if (cancelled) return;
        setMovies([]);
        setError(err instanceof Error ? err.message : 'ไม่สามารถโหลดข้อมูลได้ชั่วคราว');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedMood, yearRange, runtimeFilter, sortFilter, debouncedQuery, page, reloadTick]);

  useEffect(() => {
    return () => {
      if (spinTimerRef.current) window.clearInterval(spinTimerRef.current);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const featuredMovie = useMemo(() => {
    if (movies.length === 0) return null;
    if (hoveredMovieId !== null) {
      const found = movies.find((m) => m.id === hoveredMovieId);
      if (found) return found;
    }
    return movies[0];
  }, [movies, hoveredMovieId]);

  const handleSelectView = useCallback((view: AppView) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleResetFilters = useCallback(() => {
    setSelectedMood('all');
    setYearRange('all');
    setRuntimeFilter('all');
    setSortFilter('popular');
    setSearchInput('');
    setDebouncedQuery('');
    setPage(1);
  }, []);

  const handleAskAiSimilar = useCallback(
    (movie: { title: string; year: number; genres: string[] }) => {
      const genreText = movie.genres.length > 0 ? ` แนว ${movie.genres.slice(0, 2).join(', ')}` : '';
      const generatedPrompt = `ขอหนังที่มีบรรยากาศและอารมณ์คล้ายเรื่อง "${movie.title}" (${movie.year})${genreText} โดยไม่ซ้ำกับเรื่องเดิม`;
      setDrawerMovie(null);
      setAiSeedPrompt(generatedPrompt);
      handleSelectView('ai');
    },
    [handleSelectView]
  );

  const handleSurpriseScreening = useCallback(() => {
    if (isSpinning) return;
    if (movies.length === 0) {
      showToast('ไม่มีภาพยนตร์ในรายการปัจจุบัน กรุณาล้างตัวกรองก่อนสุ่มรอบฉาย');
      return;
    }

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const chosen = movies[Math.floor(Math.random() * movies.length)];

    if (prefersReduced || movies.length === 1) {
      setDrawerMovie(chosen);
      return;
    }

    setIsSpinning(true);
    let ticks = 0;
    const totalTicks = 14;
    setRouletteMovie(movies[0]);

    spinTimerRef.current = window.setInterval(() => {
      ticks += 1;
      if (ticks < totalTicks) {
        setRouletteMovie(movies[ticks % movies.length]);
      } else {
        if (spinTimerRef.current) window.clearInterval(spinTimerRef.current);
        spinTimerRef.current = null;
        setRouletteMovie(chosen);
        window.setTimeout(() => {
          setIsSpinning(false);
          setRouletteMovie(null);
          setDrawerMovie(chosen);
        }, 280);
      }
    }, 78);
  }, [movies, isSpinning, showToast]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative flex min-h-[100svh] flex-col bg-[var(--bg-obsidian)] text-[var(--ink-bone)]">
        <ShutterIntro />
        <FilmGrain />

        <Masthead
          activeView={activeView}
          onSelectView={handleSelectView}
          totalResults={totalResults}
          isMockMode={isMockMode}
        />

        <main className="flex-1">
          <AnimatePresence mode="wait">
            {activeView === 'discover' && (
              <motion.div
                key="discover"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.28 }}
              >
                <DiscoverView
                  movies={movies}
                  loading={loading}
                  error={error}
                  notice={notice}
                  page={page}
                  totalPages={totalPages}
                  totalResults={totalResults}
                  selectedMood={selectedMood}
                  yearRange={yearRange}
                  runtimeFilter={runtimeFilter}
                  sortFilter={sortFilter}
                  searchQuery={searchInput}
                  galleryMode={galleryMode}
                  featuredMovie={featuredMovie}
                  onSelectMood={(m) => {
                    setSelectedMood(m);
                    setSearchInput('');
                    setDebouncedQuery('');
                    setPage(1);
                  }}
                  onSelectYearRange={(r) => {
                    setYearRange(r);
                    setPage(1);
                  }}
                  onSelectRuntime={(r) => {
                    setRuntimeFilter(r);
                    setPage(1);
                  }}
                  onSelectSort={(s) => {
                    setSortFilter(s);
                    setPage(1);
                  }}
                  onSearchChange={setSearchInput}
                  onPageChange={(nextPage) => {
                    setPage(nextPage);
                    window.scrollTo({ top: 360, behavior: 'smooth' });
                  }}
                  onSelectGalleryMode={setGalleryMode}
                  onResetFilters={handleResetFilters}
                  onRetry={() => setReloadTick((t) => t + 1)}
                  onOpenMovie={setDrawerMovie}
                  onHoverMovie={(m) => setHoveredMovieId(m.id)}
                  onSurpriseScreening={handleSurpriseScreening}
                  onGoAiCurator={() => handleSelectView('ai')}
                />
              </motion.div>
            )}

            {activeView === 'ai' && (
              <motion.div
                key="ai"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.28 }}
              >
                <AiCuratorView
                  seedPrompt={aiSeedPrompt}
                  onConsumeSeedPrompt={() => setAiSeedPrompt(null)}
                  onOpenMovie={setDrawerMovie}
                />
              </motion.div>
            )}

            {activeView === 'credit' && (
              <motion.div
                key="credit"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.28 }}
              >
                <CreditView />
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        <Footer onSelectView={handleSelectView} />

        {/* Screening Detail Drawer */}
        <ScreeningDrawer
          summary={drawerMovie}
          onClose={() => setDrawerMovie(null)}
          onAskAiSimilar={handleAskAiSimilar}
        />

        {/* Surprise Screening Film-Reel Roulette Overlay */}
        <AnimatePresence>
          {isSpinning && rouletteMovie && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              className="fixed inset-0 z-[65] flex items-center justify-center bg-[#0E0D0B]/90 px-4 backdrop-blur-[2px]"
              aria-live="polite"
            >
              <div className="w-full max-w-lg border border-[var(--accent-tungsten)]/70 bg-[var(--bg-charcoal)] px-7 py-10 text-center">
                <p className="font-mono text-[10px] tracking-[0.22em] text-[var(--accent-tungsten)] uppercase">
                  Selecting Screening · TMDB #{rouletteMovie.id}
                </p>
                <div className="perforated-rule my-5" />
                <p className="font-display text-[38px] italic leading-tight text-[var(--ink-bone)] sm:text-[46px]">
                  {rouletteMovie.title}
                </p>
                <p className="mt-2 font-mono text-[10.5px] tracking-[0.16em] text-[var(--ink-ash)] uppercase">
                  {rouletteMovie.year} · ★{' '}
                  {rouletteMovie.voteAverage > 0 ? rouletteMovie.voteAverage.toFixed(1) : '—'}
                </p>
                <div className="perforated-rule mt-5" />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Subtle Darkroom Toast */}
        <AnimatePresence>
          {toast && (
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.2 }}
              role="status"
              className="fixed bottom-5 left-1/2 z-[60] -translate-x-1/2 border border-[var(--rule-strong)] bg-[var(--bg-elevated)] px-5 py-3 font-mono text-[10.5px] tracking-[0.1em] text-[var(--ink-bone)]"
            >
              <span className="mr-2 inline-block h-1.5 w-1.5 bg-[var(--accent-tungsten)] align-middle" />
              {toast}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
