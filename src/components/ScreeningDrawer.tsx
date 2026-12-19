import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ExternalLink,
  Play,
  RefreshCw,
  Sparkles,
  Tv,
  X,
} from 'lucide-react';
import type { MovieDetail, MovieSummary } from '../types/cinema';
import { fetchMovieDetail } from '../lib/api';
import {
  buildBackdropUrl,
  formatRuntime,
  formatThaiDate,
  formatVote,
  safeHttpsUrl,
} from '../lib/format';
import { TmdbPoster } from './TmdbPoster';
import { RatingDiamond } from './EditorialIcons';

interface ScreeningDrawerProps {
  summary: MovieSummary | null;
  onClose: () => void;
  onAskAiSimilar: (movie: { title: string; year: number; genres: string[] }) => void;
}

export function ScreeningDrawer({
  summary,
  onClose,
  onAskAiSimilar,
}: ScreeningDrawerProps) {
  const [detail, setDetail] = useState<MovieDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isMock, setIsMock] = useState(false);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    if (!summary) {
      setDetail(null);
      setError(null);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    setDetail(null);

    fetchMovieDetail(summary.id)
      .then((res) => {
        if (cancelled) return;
        setDetail(res.movie);
        setIsMock(Boolean(res.isMock));
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : 'ไม่สามารถโหลดรายละเอียดได้');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [summary, reloadTick]);

  useEffect(() => {
    if (!summary) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKey);
    };
  }, [summary, onClose]);

  const activeData = detail ?? null;
  const backdropUrl = buildBackdropUrl(activeData?.backdropPath ?? summary?.backdropPath ?? null);

  return (
    <AnimatePresence>
      {summary && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-end md:items-stretch"
          role="dialog"
          aria-modal="true"
          aria-labelledby="screening-drawer-title"
        >
          {/* Dimmed Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24 }}
            className="absolute inset-0 bg-[#0E0D0B]/80 backdrop-blur-[2px]"
            onClick={onClose}
          />

          {/* Ambient Backdrop Layer inside Drawer */}
          <motion.aside
            initial={{ y: '100%', x: 0 }}
            animate={{ y: 0, x: 0 }}
            exit={{ y: '100%', x: 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 34 }}
            className="relative z-10 flex max-h-[92svh] w-full flex-col overflow-hidden border-t border-[var(--rule-strong)] bg-[var(--bg-charcoal)] md:hidden"
          >
            <DrawerInner
              summary={summary}
              detail={activeData}
              backdropUrl={backdropUrl}
              loading={loading}
              error={error}
              isMock={isMock}
              onRetry={() => setReloadTick((t) => t + 1)}
              onClose={onClose}
              onAskAiSimilar={onAskAiSimilar}
            />
          </motion.aside>

          <motion.aside
            initial={{ x: '100%', y: 0 }}
            animate={{ x: 0, y: 0 }}
            exit={{ x: '100%', y: 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 34 }}
            className="relative z-10 hidden h-full w-full max-w-[660px] flex-col overflow-hidden border-l border-[var(--rule-strong)] bg-[var(--bg-charcoal)] md:flex"
          >
            <DrawerInner
              summary={summary}
              detail={activeData}
              backdropUrl={backdropUrl}
              loading={loading}
              error={error}
              isMock={isMock}
              onRetry={() => setReloadTick((t) => t + 1)}
              onClose={onClose}
              onAskAiSimilar={onAskAiSimilar}
            />
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}

interface DrawerInnerProps {
  summary: MovieSummary;
  detail: MovieDetail | null;
  backdropUrl: string | null;
  loading: boolean;
  error: string | null;
  isMock: boolean;
  onRetry: () => void;
  onClose: () => void;
  onAskAiSimilar: (movie: { title: string; year: number; genres: string[] }) => void;
}

function DrawerInner({
  summary,
  detail,
  backdropUrl,
  loading,
  error,
  isMock,
  onRetry,
  onClose,
  onAskAiSimilar,
}: DrawerInnerProps) {
  const trailerUrl = safeHttpsUrl(detail?.trailer?.url);
  const movieForPoster = detail ?? summary;
  const ratingStars = Math.round((detail?.voteAverage ?? summary.voteAverage) / 2);

  return (
    <>
      {/* Top Bar */}
      <div className="relative z-20 flex shrink-0 items-center justify-between border-b border-[var(--rule-hairline)] bg-[var(--bg-charcoal)]/95 px-5 py-3 sm:px-7">
        <div className="flex items-center gap-3 font-mono text-[10px] tracking-[0.18em] text-[var(--ink-ash)] uppercase">
          <span className="text-[var(--accent-tungsten)]">TMDB #{summary.id}</span>
          <span className="text-[var(--rule-strong)]">/</span>
          <span>SCREENING DOSSIER</span>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="ปิดรายละเอียดภาพยนตร์"
          className="flex h-11 w-11 -mr-2 items-center justify-center border border-transparent text-[var(--ink-ash)] transition-colors hover:border-[var(--rule-hairline)] hover:text-[var(--ink-bone)]"
        >
          <X className="h-4 w-4" strokeWidth={1.35} />
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="relative flex-1 overflow-y-auto">
        {/* Ambient blurred backdrop crossfade */}
        <AnimatePresence mode="wait">
          {backdropUrl && (
            <motion.div
              key={backdropUrl}
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.24 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45 }}
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-72 overflow-hidden"
            >
              <img
                src={backdropUrl}
                alt=""
                className="h-full w-full scale-105 object-cover blur-[18px]"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-[#161411]/30 via-[#161411]/75 to-[#161411]" />
            </motion.div>
          )}
        </AnimatePresence>

        <div className="relative z-10 px-5 py-6 sm:px-7 sm:py-7">
          {isMock && (
            <div className="mb-5 border-l-2 border-[var(--accent-tungsten)] bg-[var(--accent-tungsten-soft)] px-3.5 py-2 font-mono text-[10px] tracking-[0.06em] text-[var(--ink-bone)]">
              กำลังแสดงข้อมูลตัวอย่าง (ยังไม่ได้ตั้งค่าคีย์ TMDB)
            </div>
          )}

          {/* Header Grid */}
          <div className="grid gap-6 sm:grid-cols-[185px_1fr]">
            <TmdbPoster
              movie={movieForPoster}
              directorFallback={detail?.director}
              runtimeFallback={detail?.runtime ?? 110}
              className="mx-auto w-full max-w-[195px] sm:mx-0"
            />

            <div className="flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2 font-mono text-[9.5px] tracking-[0.14em] text-[var(--ink-ash)] uppercase">
                  <span className="border border-[var(--accent-tungsten)]/50 bg-[var(--accent-tungsten-soft)] px-2 py-0.5 text-[var(--ink-bone)]">
                    {summary.year}
                  </span>
                  {detail?.genres.slice(0, 3).map((g) => (
                    <span key={g.id} className="border border-[var(--rule-hairline)] px-2 py-0.5">
                      {g.name}
                    </span>
                  ))}
                </div>

                <h2
                  id="screening-drawer-title"
                  className="mt-3.5 font-display text-[32px] italic leading-[1.06] text-[var(--ink-bone)] sm:text-[38px]"
                >
                  {detail?.title ?? summary.title}
                </h2>
                {(detail?.originalTitle ?? summary.originalTitle) !==
                  (detail?.title ?? summary.title) && (
                  <p className="mt-1 font-thai-serif text-base text-[var(--ink-ash)]">
                    {detail?.originalTitle ?? summary.originalTitle}
                  </p>
                )}

                {detail?.tagline && (
                  <p className="mt-3 font-display text-lg italic text-[var(--accent-tungsten)]">
                    “{detail.tagline}”
                  </p>
                )}
              </div>

              {/* Hairline Metadata Grid */}
              <dl className="mt-5 grid grid-cols-2 border-t border-l border-[var(--rule-hairline)]">
                {[
                  { label: 'TMDB SCORE', value: `${formatVote(detail?.voteAverage ?? summary.voteAverage)} / 10` },
                  { label: 'RUNTIME', value: formatRuntime(detail?.runtime) },
                  { label: 'DIRECTOR', value: detail?.director ?? (loading ? 'กำลังโหลด…' : '—') },
                  { label: 'RELEASED', value: detail?.releaseDate ?? summary.releaseDate },
                ].map((cell) => (
                  <div
                    key={cell.label}
                    className="border-r border-b border-[var(--rule-hairline)] px-3 py-2.5"
                  >
                    <dt className="font-mono text-[9px] tracking-[0.18em] text-[var(--ink-ash)] uppercase">
                      {cell.label}
                    </dt>
                    <dd className="mt-0.5 truncate font-mono text-[11.5px] text-[var(--ink-bone)]">
                      {cell.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          {/* Action Row: Official Trailer & Ask AI Similar */}
          <div className="mt-6 flex flex-wrap gap-2.5">
            {trailerUrl && (
              <a
                href={trailerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 bg-[var(--accent-tungsten)] px-5 text-xs font-medium tracking-[0.04em] text-[var(--ink-bone)] transition-colors hover:bg-[#DC5A3F]"
              >
                <Play className="h-3.5 w-3.5" strokeWidth={1.6} fill="currentColor" />
                <span>ดูตัวอย่างหนังทางการ (YouTube)</span>
                <ExternalLink className="h-3.5 w-3.5 opacity-80" strokeWidth={1.35} />
              </a>
            )}

            <button
              type="button"
              onClick={() =>
                onAskAiSimilar({
                  title: detail?.originalTitle ?? summary.originalTitle ?? summary.title,
                  year: detail?.year ?? summary.year,
                  genres: detail?.genres.map((g) => g.name) ?? [],
                })
              }
              className="inline-flex min-h-[44px] items-center gap-2 border border-[var(--rule-strong)] bg-[var(--bg-elevated)] px-5 text-xs font-medium tracking-[0.04em] text-[var(--ink-bone)] transition-colors hover:border-[var(--accent-tungsten)] hover:text-[var(--accent-tungsten)]"
            >
              <Sparkles className="h-3.5 w-3.5" strokeWidth={1.4} />
              <span>ให้ AI หาหนังคล้ายเรื่องนี้</span>
            </button>
          </div>

          {/* Error Banner with Retry */}
          {error && (
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border border-[var(--accent-tungsten)]/60 bg-[var(--accent-tungsten-soft)] p-4">
              <div className="flex items-start gap-2.5 text-xs text-[var(--ink-bone)]">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-tungsten)]" strokeWidth={1.4} />
                <span>{error}</span>
              </div>
              <button
                type="button"
                onClick={onRetry}
                className="inline-flex min-h-[40px] items-center gap-1.5 border border-[var(--rule-strong)] px-3 font-mono text-[10px] tracking-[0.12em] uppercase hover:bg-[var(--bg-obsidian)]"
              >
                <RefreshCw className="h-3 w-3" strokeWidth={1.4} />
                <span>ลองใหม่</span>
              </button>
            </div>
          )}

          {/* Overview */}
          <section className="mt-7 border-t border-[var(--rule-hairline)] pt-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-mono text-[10px] tracking-[0.18em] text-[var(--accent-tungsten)] uppercase">
                Synopsis / เรื่องย่อ
              </p>
              {(detail?.overviewFallbackEn ?? summary.overviewFallbackEn) && (
                <span className="border border-[var(--rule-hairline)] px-2 py-0.5 font-mono text-[9px] tracking-[0.12em] text-[var(--ink-ash)] uppercase">
                  เรื่องย่อภาษาอังกฤษ
                </span>
              )}
            </div>
            <p className="mt-3 text-[15px] leading-[1.85] text-[var(--ink-bone)]">
              {(detail?.overview ?? summary.overview) || 'ยังไม่มีเรื่องย่อสำหรับภาพยนตร์เรื่องนี้บนฐานข้อมูล TMDB'}
            </p>
          </section>

          {/* Loading Skeleton for Cast/Reviews */}
          {loading && !detail && (
            <div className="mt-7 space-y-3 border-t border-[var(--rule-hairline)] pt-5">
              <div className="h-3 w-28 animate-pulse bg-[var(--bg-elevated)]" />
              <div className="h-14 w-full animate-pulse bg-[var(--bg-elevated)]" />
              <div className="h-24 w-full animate-pulse bg-[var(--bg-elevated)]" />
            </div>
          )}

          {/* Cast */}
          {detail && detail.cast.length > 0 && (
            <section className="mt-7 border-t border-[var(--rule-hairline)] pt-5">
              <p className="font-mono text-[10px] tracking-[0.18em] text-[var(--ink-ash)] uppercase">
                Principal Cast / นักแสดงนำ
              </p>
              <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5 sm:grid-cols-3">
                {detail.cast.map((actor) => (
                  <div key={`${actor.name}-${actor.character}`} className="border-l border-[var(--rule-hairline)] pl-2.5">
                    <p className="truncate text-xs font-medium text-[var(--ink-bone)]">{actor.name}</p>
                    {actor.character && (
                      <p className="truncate text-[11px] text-[var(--ink-ash)]">{actor.character}</p>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Watch Providers (TH) with mandatory JustWatch attribution */}
          {detail?.watchProviders && (
            <section className="mt-7 border-t border-[var(--rule-hairline)] pt-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="flex items-center gap-1.5 font-mono text-[10px] tracking-[0.18em] text-[var(--ink-ash)] uppercase">
                  <Tv className="h-3.5 w-3.5 text-[var(--accent-tungsten)]" strokeWidth={1.35} />
                  <span>Where to Watch (TH)</span>
                </p>
                <span className="font-mono text-[9px] tracking-[0.12em] text-[var(--ink-ash-dim)]">
                  Powered by JustWatch
                </span>
              </div>

              <div className="mt-3 space-y-3">
                {[
                  { label: 'สตรีมมิง (Subscription)', items: detail.watchProviders.flatrate },
                  { label: 'เช่ารับชม (Rent)', items: detail.watchProviders.rent },
                  { label: 'ซื้อรับชม (Buy)', items: detail.watchProviders.buy },
                ]
                  .filter((group) => group.items.length > 0)
                  .map((group) => (
                    <div key={group.label}>
                      <p className="mb-1.5 text-[11px] text-[var(--ink-ash)]">{group.label}</p>
                      <div className="flex flex-wrap gap-2">
                        {group.items.map((provider) => (
                          <span
                            key={provider.providerId}
                            className="inline-flex items-center gap-2 border border-[var(--rule-hairline)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-xs text-[var(--ink-bone)]"
                          >
                            {provider.providerName}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
              </div>

              {detail.watchProviders.link && (
                <a
                  href={detail.watchProviders.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex min-h-[40px] items-center gap-1.5 font-mono text-[10px] tracking-[0.12em] text-[var(--ink-ash)] underline decoration-[var(--rule-strong)] underline-offset-4 hover:text-[var(--ink-bone)]"
                >
                  <span>ดูช่องทางทั้งหมดบน TMDB / JustWatch</span>
                  <ExternalLink className="h-3 w-3" strokeWidth={1.35} />
                </a>
              )}
            </section>
          )}

          {/* TMDB User Reviews (excerpt <= 350 chars + direct link to TMDB) */}
          {detail && (
            <section className="mt-7 border-t border-[var(--rule-hairline)] pt-5">
              <div className="flex items-center justify-between gap-2">
                <p className="font-mono text-[10px] tracking-[0.18em] text-[var(--accent-tungsten)] uppercase">
                  Viewer Reviews / รีวิวจากผู้ชม TMDB
                </p>
                <div className="flex items-center gap-0.5 text-[var(--accent-tungsten)]">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <RatingDiamond key={i} filled={i <= ratingStars} className="h-2.5 w-2.5" />
                  ))}
                </div>
              </div>

              {detail.reviews.length === 0 ? (
                <p className="mt-3 border border-dashed border-[var(--rule-hairline)] p-4 text-xs text-[var(--ink-ash)]">
                  {isMock
                    ? 'รีวิวจากผู้ชมจริงจะแสดงที่นี่เมื่อเชื่อมต่อ TMDB API Key แล้ว'
                    : 'ยังไม่มีรีวิวสำหรับภาพยนตร์เรื่องนี้บน TMDB'}
                </p>
              ) : (
                <div className="mt-4 space-y-4">
                  {detail.reviews.map((review) => {
                    const reviewHref = safeHttpsUrl(review.url);
                    return (
                      <article
                        key={review.id}
                        className="border border-[var(--rule-hairline)] bg-[var(--bg-elevated)] p-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[9.5px] tracking-[0.12em] text-[var(--ink-ash)] uppercase">
                          <span className="text-[var(--ink-bone)]">{review.author}</span>
                          <div className="flex items-center gap-2">
                            <span className="border border-[var(--rule-hairline)] px-1.5 py-0.5">
                              {review.language === 'th' ? 'TH' : 'EN'}
                            </span>
                            {review.createdAt && <span>{formatThaiDate(review.createdAt)}</span>}
                          </div>
                        </div>

                        <p className="mt-2.5 text-[13.5px] leading-[1.75] text-[var(--ink-bone)]/92">
                          {review.contentExcerpt}
                        </p>

                        {reviewHref && (
                          <a
                            href={reviewHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-3 inline-flex min-h-[40px] items-center gap-1.5 font-mono text-[10px] tracking-[0.12em] text-[var(--accent-tungsten)] transition-colors hover:text-[var(--ink-bone)]"
                          >
                            <span>อ่านรีวิวฉบับเต็มบน TMDB</span>
                            <ExternalLink className="h-3 w-3" strokeWidth={1.4} />
                          </a>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          )}
        </div>
      </div>
    </>
  );
}
