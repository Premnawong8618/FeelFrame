import type { MovieSummary, ProceduralPosterSpec } from '../types/cinema';
import { MOOD_CONFIG, POSTER_MOTIFS, POSTER_PALETTES, inferMoodFromGenreIds } from '../data/moods';

export const TMDB_POSTER_BASE = 'https://image.tmdb.org/t/p/w500';
export const TMDB_BACKDROP_BASE = 'https://image.tmdb.org/t/p/w1280';

export function buildPosterUrl(posterPath: string | null | undefined): string | null {
  if (!posterPath || typeof posterPath !== 'string') return null;
  const clean = posterPath.trim().replace(/^\/+/, '');
  if (!clean) return null;
  return `${TMDB_POSTER_BASE}/${clean}`;
}

export function buildBackdropUrl(backdropPath: string | null | undefined): string | null {
  if (!backdropPath || typeof backdropPath !== 'string') return null;
  const clean = backdropPath.trim().replace(/^\/+/, '');
  if (!clean) return null;
  return `${TMDB_BACKDROP_BASE}/${clean}`;
}

export function formatRuntime(minutes: number | null | undefined): string {
  if (!minutes || minutes <= 0) return 'N/A';
  return `${minutes} MIN`;
}

export function formatVote(voteAverage: number): string {
  if (!voteAverage || voteAverage <= 0) return '—';
  return voteAverage.toFixed(1);
}

export function formatThaiDate(isoString: string): string {
  if (!isoString) return 'ไม่ระบุวันที่';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return 'ไม่ระบุวันที่';
  return new Intl.DateTimeFormat('th-TH', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function safeHttpsUrl(url?: string | null): string | null {
  if (!url || typeof url !== 'string') return null;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'https:' ? parsed.toString() : null;
  } catch {
    return null;
  }
}

/** Converts any TMDB movie summary into a deterministic Fallback ProceduralPoster spec */
export function buildFallbackPosterSpec(
  movie: MovieSummary,
  director = 'ARCHIVE EDITION',
  runtime = 110
): ProceduralPosterSpec {
  const moodKey = inferMoodFromGenreIds(movie.genreIds);
  const palette = POSTER_PALETTES[Math.abs(movie.id) % POSTER_PALETTES.length];
  const motif = POSTER_MOTIFS[Math.abs(movie.id * 7 + movie.year) % POSTER_MOTIFS.length];
  return {
    id: `tmdb-${movie.id}`,
    catalogNo: String(Math.abs(movie.id) % 1000).padStart(3, '0'),
    titleEn: movie.originalTitle || movie.title,
    year: movie.year,
    director,
    durationMin: runtime,
    moodCode: MOOD_CONFIG[moodKey].code,
    primaryMood: moodKey,
    colorStart: palette.start,
    colorEnd: palette.end,
    posterMotif: motif,
  };
}
