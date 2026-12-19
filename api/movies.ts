import {
  getQueryString,
  sendJson,
  type ApiRequest,
  type ApiResponse,
} from './_lib/http.js';
import {
  MOCK_TMDB_NOTICE,
  MOOD_GENRE_MAP,
  classifyTmdbError,
  extractReleaseYear,
  hasTmdbCredentials,
  mapRuntimeFilter,
  mapSortKey,
  mapYearRangeToDates,
  normalizeMovieSummary,
  tmdbGet,
  type MoodKey,
  type RawTmdbMovie,
  type RuntimeKey,
  type SortKey,
  type TmdbMovieSummary,
  type YearRangeKey,
} from './_lib/tmdb.js';
import { getMockMovies } from './_lib/mock.js';

const CACHE_HEADER = 's-maxage=3600, stale-while-revalidate=86400';

const VALID_MOODS = new Set<string>(['all', 'warm', 'laughter', 'moving', 'thrill', 'inspire']);
const VALID_YEARS = new Set<string>(['all', '2020s', '2010s', '2000s', '1990s', 'classic']);
const VALID_RUNTIMES = new Set<string>(['all', 'short', 'medium', 'long']);
const VALID_SORTS = new Set<string>(['popular', 'rating', 'newest']);

interface TmdbListResponse {
  page: number;
  total_pages: number;
  total_results: number;
  results: RawTmdbMovie[];
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'GET') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  const moodRaw = getQueryString(req, 'mood') || 'all';
  const mood = (VALID_MOODS.has(moodRaw) ? moodRaw : 'all') as MoodKey | 'all';

  const yearRaw = getQueryString(req, 'yearRange') || 'all';
  const yearRange = (VALID_YEARS.has(yearRaw) ? yearRaw : 'all') as YearRangeKey;

  const runtimeRaw = getQueryString(req, 'runtime') || 'all';
  const runtime = (VALID_RUNTIMES.has(runtimeRaw) ? runtimeRaw : 'all') as RuntimeKey;

  const sortRaw = getQueryString(req, 'sort') || 'popular';
  const sort = (VALID_SORTS.has(sortRaw) ? sortRaw : 'popular') as SortKey;

  const q = getQueryString(req, 'q').slice(0, 100);
  const pageNum = Math.max(1, Math.min(20, parseInt(getQueryString(req, 'page') || '1', 10) || 1));

  // Safe Mock Mode when TMDB credentials are not configured yet
  if (!hasTmdbCredentials()) {
    const mockResults = getMockMovies({ mood, yearRange, runtime, q, sort });
    return sendJson(
      res,
      200,
      {
        results: mockResults,
        page: 1,
        totalPages: 1,
        totalResults: mockResults.length,
        isMock: true,
        errorCode: 'missing_key',
        notice: MOCK_TMDB_NOTICE,
      },
      'no-store'
    );
  }

  try {
    let thData: TmdbListResponse;
    let enFallbackMap = new Map<number, string>();

    if (q) {
      thData = await tmdbGet<TmdbListResponse>('/search/movie', {
        query: q,
        include_adult: 'false',
        language: 'th-TH',
        page: pageNum,
      });
    } else {
      const dates = mapYearRangeToDates(yearRange);
      const rt = mapRuntimeFilter(runtime);
      const params: Record<string, string | number> = {
        include_adult: 'false',
        include_video: 'false',
        language: 'th-TH',
        page: pageNum,
        'vote_count.gte': 150,
        sort_by: mapSortKey(sort),
      };
      if (dates.gte) params['primary_release_date.gte'] = dates.gte;
      if (dates.lte) params['primary_release_date.lte'] = dates.lte;
      if (rt.gte !== undefined) params['with_runtime.gte'] = rt.gte;
      if (rt.lte !== undefined) params['with_runtime.lte'] = rt.lte;
      if (mood !== 'all') {
        params.with_genres = MOOD_GENRE_MAP[mood];
      }
      thData = await tmdbGet<TmdbListResponse>('/discover/movie', params);
    }

    const eligible = (thData.results ?? []).filter((m) => extractReleaseYear(m.release_date) !== null);

    // Fetch English overview fallback for entries missing Thai overview
    const needsFallback = eligible.some((m) => !(m.overview ?? '').trim());
    if (needsFallback) {
      try {
        const dates = mapYearRangeToDates(yearRange);
        const enData = q
          ? await tmdbGet<TmdbListResponse>('/search/movie', {
              query: q,
              include_adult: 'false',
              language: 'en-US',
              page: pageNum,
            })
          : await tmdbGet<TmdbListResponse>('/discover/movie', {
              include_adult: 'false',
              include_video: 'false',
              language: 'en-US',
              page: pageNum,
              ...(dates.gte ? { 'primary_release_date.gte': dates.gte } : {}),
              ...(dates.lte ? { 'primary_release_date.lte': dates.lte } : {}),
              'vote_count.gte': 150,
              sort_by: mapSortKey(sort),
              ...(mood !== 'all' ? { with_genres: MOOD_GENRE_MAP[mood] } : {}),
            });
        for (const item of enData.results ?? []) {
          if (item.overview?.trim()) {
            enFallbackMap.set(item.id, item.overview.trim());
          }
        }
      } catch {
        // Non-fatal: continue with whatever Thai data we already have
      }
    }

    const normalized: TmdbMovieSummary[] = [];
    for (const raw of eligible) {
      const item = normalizeMovieSummary(raw, enFallbackMap.get(raw.id));
      if (item) normalized.push(item);
    }

    return sendJson(
      res,
      200,
      {
        results: normalized,
        page: thData.page ?? pageNum,
        totalPages: Math.min(20, thData.total_pages ?? 1),
        totalResults: thData.total_results ?? normalized.length,
        isMock: false,
      },
      CACHE_HEADER
    );
  } catch (err) {
    const classified = classifyTmdbError(err);
    return sendJson(
      res,
      classified.status,
      {
        errorCode: classified.errorCode,
        error: classified.message,
      },
      'no-store'
    );
  }
}
