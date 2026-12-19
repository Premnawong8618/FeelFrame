import { useEffect, useState } from 'react';
import type { MovieSummary } from '../types/cinema';
import { buildBackdropUrl, buildFallbackPosterSpec, buildPosterUrl } from '../lib/format';
import { ProceduralPoster } from './ProceduralPoster';

interface TmdbPosterProps {
  movie: MovieSummary;
  orientation?: 'portrait' | 'landscape';
  className?: string;
  compact?: boolean;
  showCaption?: boolean;
  directorFallback?: string;
  runtimeFallback?: number;
}

export function TmdbPoster({
  movie,
  orientation = 'portrait',
  className = '',
  compact = false,
  showCaption = true,
  directorFallback,
  runtimeFallback,
}: TmdbPosterProps) {
  const isLandscape = orientation === 'landscape';
  const primarySrc = isLandscape
    ? buildBackdropUrl(movie.backdropPath) ?? buildPosterUrl(movie.posterPath)
    : buildPosterUrl(movie.posterPath);

  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [primarySrc, movie.id]);

  if (!primarySrc || failed) {
    const spec = buildFallbackPosterSpec(movie, directorFallback, runtimeFallback);
    return (
      <ProceduralPoster
        movie={spec}
        orientation={orientation}
        className={className}
        compact={compact}
        showCaption={showCaption}
      />
    );
  }

  return (
    <div
      className={`group/poster relative overflow-hidden border border-[var(--rule-hairline)] bg-[#14120F] transition-colors duration-500 hover:border-[var(--rule-strong)] ${
        isLandscape ? 'aspect-[16/10]' : 'aspect-[3/4]'
      } ${className}`}
    >
      <img
        src={primarySrc}
        alt={`โปสเตอร์ภาพยนตร์ ${movie.title} (${movie.year})`}
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover/poster:scale-[1.035]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0E0D0B]/70 via-transparent to-[#0E0D0B]/20"
      />
      {!compact && showCaption && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between p-3 font-mono text-[9.5px] tracking-[0.16em] text-[#EDE8DF]/90 uppercase">
          <span className="truncate pr-2">{movie.year}</span>
          <span className="shrink-0">TMDB ★ {movie.voteAverage > 0 ? movie.voteAverage.toFixed(1) : '—'}</span>
        </div>
      )}
    </div>
  );
}
