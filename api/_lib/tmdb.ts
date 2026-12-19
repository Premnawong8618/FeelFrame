import { fetchWithTimeout, getServerEnv } from './http.js';

export const TMDB_BASE = 'https://api.themoviedb.org/3';
export const MOCK_TMDB_NOTICE = 'กำลังแสดงข้อมูลตัวอย่าง (ยังไม่ได้ตั้งค่าคีย์ TMDB)';
export const DEFAULT_GEMINI_MODEL = 'gemini-2.5-flash';

export type TmdbAuthMode = 'bearer' | 'api_key' | 'none';
export type MoodKey = 'warm' | 'laughter' | 'moving' | 'thrill' | 'inspire';
export type YearRangeKey = 'all' | '2020s' | '2010s' | '2000s' | '1990s' | 'classic';
export type RuntimeKey = 'all' | 'short' | 'medium' | 'long';
export type SortKey = 'popular' | 'rating' | 'newest';

export interface TmdbMovieSummary {
  id: number;
  title: string;
  originalTitle: string;
  releaseDate: string;
  year: number;
  overview: string;
  overviewFallbackEn: boolean;
  posterPath: string | null;
  backdropPath: string | null;
  voteAverage: number;
  voteCount: number;
  genreIds: number[];
  originalLanguage: string;
}

export interface TmdbReviewItem {
  id: string;
  author: string;
  contentExcerpt: string;
  createdAt: string;
  language: 'th' | 'en';
  url: string;
  rating: number | null;
}

export interface TmdbTrailerItem {
  key: string;
  name: string;
  url: string;
}

export interface TmdbWatchProvider {
  providerId: number;
  providerName: string;
  logoPath: string | null;
}

export interface TmdbMovieDetail extends TmdbMovieSummary {
  runtime: number | null;
  tagline: string;
  genres: { id: number; name: string }[];
  director: string;
  cast: { name: string; character: string }[];
  trailer: TmdbTrailerItem | null;
  reviews: TmdbReviewItem[];
  watchProviders: {
    link: string | null;
    flatrate: TmdbWatchProvider[];
    rent: TmdbWatchProvider[];
    buy: TmdbWatchProvider[];
  } | null;
}

/** Mood → TMDB genre IDs mapping (OR `|` syntax for richer results) */
export const MOOD_GENRE_MAP: Record<MoodKey, string> = {
  warm: '10751|16|35',       // Family / Animation / Comedy
  laughter: '35',            // Comedy
  moving: '18|10749',        // Drama / Romance
  thrill: '53|9648|80',      // Thriller / Mystery / Crime
  inspire: '18|36|10402',    // Drama / History / Music
};

/**
 * Normalizes an environment secret: trims whitespace and strips matching
 * surrounding single/double quotes that users may paste into `.env.local`.
 * Never logs or exposes the value.
 */
export function cleanEnvValue(raw: string | undefined): string {
  if (!raw) return '';
  let val = raw.trim();
  if (
    (val.startsWith('"') && val.endsWith('"')) ||
    (val.startsWith("'") && val.endsWith("'"))
  ) {
    val = val.slice(1, -1).trim();
  }
  return val;
}

/** Checks whether an env variable holds a real non-placeholder value. */
export function isConfiguredEnvValue(raw: string | undefined): boolean {
  const val = cleanEnvValue(raw);
  if (!val) return false;
  if (/^your_.*_here$/i.test(val)) return false;
  return true;
}

/**
 * Auto-detects TMDB auth format:
 * - If TMDB_READ_ACCESS_TOKEN looks like a JWT (starts with `eyJ`) → Bearer header
 * - Else if TMDB_API_KEY is present → query param `?api_key=...`
 * - Else if TMDB_READ_ACCESS_TOKEN is present (non-JWT) → fallback query param `?api_key=...`
 */
export function getTmdbAuthMode(): TmdbAuthMode {
  const token = cleanEnvValue(getServerEnv('TMDB_READ_ACCESS_TOKEN'));
  const apiKey = cleanEnvValue(getServerEnv('TMDB_API_KEY'));

  if (isConfiguredEnvValue(token) && token.startsWith('eyJ')) {
    return 'bearer';
  }
  if (isConfiguredEnvValue(apiKey)) {
    return 'api_key';
  }
  if (isConfiguredEnvValue(token)) {
    return 'api_key';
  }
  return 'none';
}

export function hasTmdbCredentials(): boolean {
  return getTmdbAuthMode() !== 'none';
}

/**
 * Resolves active Gemini model from `GEMINI_MODEL` (configurable via env),
 * falling back to `DEFAULT_GEMINI_MODEL` when omitted so setting `GEMINI_API_KEY` alone works.
 */
export function resolveGeminiModel(): string {
  const raw = cleanEnvValue(getServerEnv('GEMINI_MODEL'));
  if (isConfiguredEnvValue(raw) && /^[a-zA-Z0-9._-]+$/.test(raw)) {
    return raw;
  }
  return DEFAULT_GEMINI_MODEL;
}

export function getGeminiConfigStatus(): {
  geminiConfigured: boolean;
  geminiModelSet: boolean;
} {
  const keyOk = isConfiguredEnvValue(getServerEnv('GEMINI_API_KEY'));
  const model = resolveGeminiModel();
  return {
    geminiConfigured: keyOk,
    geminiModelSet: Boolean(model),
  };
}

function buildAuth(params: URLSearchParams): HeadersInit {
  const mode = getTmdbAuthMode();
  const token = cleanEnvValue(getServerEnv('TMDB_READ_ACCESS_TOKEN'));
  const apiKey = cleanEnvValue(getServerEnv('TMDB_API_KEY'));

  if (mode === 'bearer') {
    return {
      Authorization: `Bearer ${token}`,
      Accept: 'application/json',
    };
  }
  if (mode === 'api_key') {
    const keyToUse = isConfiguredEnvValue(apiKey) ? apiKey : token;
    params.set('api_key', keyToUse);
  }
  return { Accept: 'application/json' };
}

export async function tmdbGet<T>(
  path: string,
  paramsObj: Record<string, string | number> = {}
): Promise<T> {
  const baseParams = new URLSearchParams();
  for (const [k, v] of Object.entries(paramsObj)) {
    baseParams.set(k, String(v));
  }

  const mode = getTmdbAuthMode();
  const token = cleanEnvValue(getServerEnv('TMDB_READ_ACCESS_TOKEN'));
  const apiKey = cleanEnvValue(getServerEnv('TMDB_API_KEY'));

  // Attempt 1: Bearer token if JWT is configured
  if (mode === 'bearer') {
    const url = `${TMDB_BASE}${path}?${baseParams.toString()}`;
    const res = await fetchWithTimeout(
      url,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/json',
        },
      },
      9000
    );
    if (res.ok) {
      return (await res.json()) as T;
    }
    // Automatic fallback to v3 api_key if Bearer returns 401/403 and api_key is also set
    if ((res.status === 401 || res.status === 403) && isConfiguredEnvValue(apiKey)) {
      const retryParams = new URLSearchParams(baseParams);
      retryParams.set('api_key', apiKey);
      const retryRes = await fetchWithTimeout(
        `${TMDB_BASE}${path}?${retryParams.toString()}`,
        { headers: { Accept: 'application/json' } },
        9000
      );
      if (retryRes.ok) {
        return (await retryRes.json()) as T;
      }
      throw new Error(`TMDB_HTTP_${retryRes.status}`);
    }
    throw new Error(`TMDB_HTTP_${res.status}`);
  }

  // Attempt 2: v3 api_key query param
  const params = new URLSearchParams(baseParams);
  buildAuth(params);
  const url = `${TMDB_BASE}${path}?${params.toString()}`;
  const res = await fetchWithTimeout(url, { headers: { Accept: 'application/json' } }, 9000);
  if (!res.ok) {
    throw new Error(`TMDB_HTTP_${res.status}`);
  }
  return (await res.json()) as T;
}

export function classifyTmdbError(err: unknown): {
  status: number;
  errorCode: 'invalid_key' | 'network_error';
  message: string;
} {
  const msg = err instanceof Error ? err.message : '';
  if (msg === 'TMDB_HTTP_401' || msg === 'TMDB_HTTP_403') {
    return {
      status: 401,
      errorCode: 'invalid_key',
      message: 'TMDB ปฏิเสธคีย์ (HTTP 401) กรุณาตรวจสอบว่าคีย์ถูกต้องและยืนยันอีเมล TMDB แล้ว',
    };
  }
  const isAbort = err instanceof Error && err.name === 'AbortError';
  return {
    status: isAbort ? 504 : 502,
    errorCode: 'network_error',
    message: isAbort
      ? 'การเชื่อมต่อ api.themoviedb.org หมดเวลา กรุณาลองใหม่อีกครั้ง'
      : 'เชื่อมต่อ api.themoviedb.org ไม่ได้ชั่วคราว กรุณาลองใหม่อีกครั้ง',
  };
}

export function extractReleaseYear(releaseDate?: string | null): number | null {
  if (!releaseDate || typeof releaseDate !== 'string') return null;
  const match = /^(\d{4})/.exec(releaseDate.trim());
  if (!match) return null;
  const year = Number(match[1]);
  return Number.isFinite(year) ? year : null;
}

export function mapYearRangeToDates(yearRange: YearRangeKey): { gte?: string; lte?: string } {
  if (yearRange === 'classic') return { lte: '1989-12-31' };
  if (yearRange === '1990s') return { gte: '1990-01-01', lte: '1999-12-31' };
  if (yearRange === '2000s') return { gte: '2000-01-01', lte: '2009-12-31' };
  if (yearRange === '2010s') return { gte: '2010-01-01', lte: '2019-12-31' };
  if (yearRange === '2020s') return { gte: '2020-01-01' };
  return {};
}

export function mapRuntimeFilter(runtime: RuntimeKey): { gte?: number; lte?: number } {
  if (runtime === 'short') return { lte: 90 };
  if (runtime === 'medium') return { gte: 91, lte: 120 };
  if (runtime === 'long') return { gte: 121 };
  return {};
}

export function mapSortKey(sort: SortKey): string {
  if (sort === 'rating') return 'vote_average.desc';
  if (sort === 'newest') return 'primary_release_date.desc';
  return 'popularity.desc';
}

export function truncateExcerpt(text: string, maxChars = 350): string {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (cleaned.length <= maxChars) return cleaned;
  return `${cleaned.slice(0, maxChars).trimEnd()}…`;
}

export function safeHttpsUrl(raw?: string | null): string | null {
  if (!raw || typeof raw !== 'string') return null;
  try {
    const parsed = new URL(raw.trim());
    return parsed.protocol === 'https:' ? parsed.toString() : null;
  } catch {
    return null;
  }
}

export interface RawTmdbMovie {
  id: number;
  title?: string;
  original_title?: string;
  release_date?: string;
  overview?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  vote_average?: number;
  vote_count?: number;
  genre_ids?: number[];
  original_language?: string;
}

export function normalizeMovieSummary(
  thMovie: RawTmdbMovie,
  enOverviewFallback?: string
): TmdbMovieSummary | null {
  if (!thMovie || typeof thMovie.id !== 'number') return null;
  const year = extractReleaseYear(thMovie.release_date);
  if (!year) return null;

  const thOverview = (thMovie.overview ?? '').trim();
  const fallback = (enOverviewFallback ?? '').trim();
  const useFallback = thOverview.length === 0 && fallback.length > 0;

  return {
    id: thMovie.id,
    title: (thMovie.title ?? thMovie.original_title ?? 'Untitled').trim(),
    originalTitle: (thMovie.original_title ?? thMovie.title ?? 'Untitled').trim(),
    releaseDate: thMovie.release_date ?? `${year}-01-01`,
    year,
    overview: useFallback ? fallback : thOverview,
    overviewFallbackEn: useFallback,
    posterPath:
      typeof thMovie.poster_path === 'string' && thMovie.poster_path.trim().length > 0
        ? `/${thMovie.poster_path.trim().replace(/^\/+/, '')}`
        : null,
    backdropPath:
      typeof thMovie.backdrop_path === 'string' && thMovie.backdrop_path.trim().length > 0
        ? `/${thMovie.backdrop_path.trim().replace(/^\/+/, '')}`
        : null,
    voteAverage:
      typeof thMovie.vote_average === 'number' ? Number(thMovie.vote_average.toFixed(1)) : 0,
    voteCount: typeof thMovie.vote_count === 'number' ? thMovie.vote_count : 0,
    genreIds: Array.isArray(thMovie.genre_ids) ? thMovie.genre_ids : [],
    originalLanguage: thMovie.original_language ?? 'en',
  };
}
