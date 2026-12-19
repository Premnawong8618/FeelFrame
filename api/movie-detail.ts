import {
  getQueryString,
  sendJson,
  type ApiRequest,
  type ApiResponse,
} from './_lib/http.js';
import {
  MOCK_TMDB_NOTICE,
  classifyTmdbError,
  extractReleaseYear,
  hasTmdbCredentials,
  safeHttpsUrl,
  tmdbGet,
  truncateExcerpt,
  type TmdbMovieDetail,
  type TmdbReviewItem,
  type TmdbTrailerItem,
  type TmdbWatchProvider,
} from './_lib/tmdb.js';
import { getMockMovieDetail } from './_lib/mock.js';

interface RawDetailResponse {
  id: number;
  title?: string;
  original_title?: string;
  release_date?: string;
  overview?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  vote_average?: number;
  vote_count?: number;
  genres?: { id: number; name: string }[];
  original_language?: string;
  runtime?: number | null;
  tagline?: string;
  credits?: {
    cast?: { name: string; character?: string; order?: number }[];
    crew?: { name: string; job?: string }[];
  };
  videos?: {
    results?: {
      key?: string;
      name?: string;
      site?: string;
      type?: string;
      official?: boolean;
    }[];
  };
  'watch/providers'?: {
    results?: {
      TH?: {
        link?: string;
        flatrate?: { provider_id: number; provider_name: string; logo_path?: string | null }[];
        rent?: { provider_id: number; provider_name: string; logo_path?: string | null }[];
        buy?: { provider_id: number; provider_name: string; logo_path?: string | null }[];
      };
    };
  };
}

interface RawReviewResponse {
  results?: {
    id: string;
    author?: string;
    content?: string;
    created_at?: string;
    url?: string;
    author_details?: { rating?: number | null };
  }[];
}

function mapProviders(
  list?: { provider_id: number; provider_name: string; logo_path?: string | null }[]
): TmdbWatchProvider[] {
  if (!Array.isArray(list)) return [];
  return list.slice(0, 6).map((p) => ({
    providerId: p.provider_id,
    providerName: p.provider_name,
    logoPath: typeof p.logo_path === 'string' && p.logo_path.startsWith('/') ? p.logo_path : null,
  }));
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'GET') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  const rawId = getQueryString(req, 'id');
  if (!/^\d+$/.test(rawId)) {
    return sendJson(res, 400, { error: 'รหัสภาพยนตร์ไม่ถูกต้อง (ต้องเป็นตัวเลขเท่านั้น)' });
  }
  const movieId = Number(rawId);

  if (!hasTmdbCredentials()) {
    const mock = getMockMovieDetail(movieId);
    if (!mock) {
      return sendJson(res, 404, { error: 'ไม่พบภาพยนตร์ตามรหัสที่ระบุ' });
    }
    return sendJson(
      res,
      200,
      {
        movie: mock,
        isMock: true,
        errorCode: 'missing_key',
        notice: MOCK_TMDB_NOTICE,
      },
      'no-store'
    );
  }

  try {
    const thDetail = await tmdbGet<RawDetailResponse>(`/movie/${movieId}`, {
      language: 'th-TH',
      append_to_response: 'credits,videos,watch/providers',
    });

    const year = extractReleaseYear(thDetail.release_date) ?? 0;
    let overview = (thDetail.overview ?? '').trim();
    let overviewFallbackEn = false;
    let videosList = thDetail.videos?.results ?? [];

    // Fetch English fallback only if Thai overview or official YouTube trailer is missing
    if (!overview || videosList.length === 0) {
      try {
        const enDetail = await tmdbGet<RawDetailResponse>(`/movie/${movieId}`, {
          language: 'en-US',
          append_to_response: 'videos',
        });
        if (!overview && enDetail.overview?.trim()) {
          overview = enDetail.overview.trim();
          overviewFallbackEn = true;
        }
        if (videosList.length === 0 && enDetail.videos?.results) {
          videosList = enDetail.videos.results;
        }
      } catch {
        // Non-fatal fallback
      }
    }

    // Strict YouTube official trailer filter (no fake links)
    const officialYt = videosList.filter(
      (v) => v.site === 'YouTube' && v.official === true && typeof v.key === 'string' && v.key.length > 0
    );
    const chosenVideo =
      officialYt.find((v) => v.type === 'Trailer') ??
      officialYt.find((v) => v.type === 'Teaser') ??
      null;

    const trailer: TmdbTrailerItem | null = chosenVideo
      ? {
          key: chosenVideo.key!,
          name: chosenVideo.name ?? 'Official Trailer',
          url: `https://www.youtube.com/watch?v=${encodeURIComponent(chosenVideo.key!)}`,
        }
      : null;

    // Reviews: fetch both th-TH and en-US, deduplicate by review.id, max 350 chars excerpt
    const [thReviewsRes, enReviewsRes] = await Promise.allSettled([
      tmdbGet<RawReviewResponse>(`/movie/${movieId}/reviews`, { language: 'th-TH', page: 1 }),
      tmdbGet<RawReviewResponse>(`/movie/${movieId}/reviews`, { language: 'en-US', page: 1 }),
    ]);

    const seenIds = new Set<string>();
    const reviews: TmdbReviewItem[] = [];

    const appendReviews = (
      result: PromiseSettledResult<RawReviewResponse>,
      lang: 'th' | 'en'
    ) => {
      if (result.status !== 'fulfilled') return;
      for (const r of result.value.results ?? []) {
        if (!r?.id || seenIds.has(r.id)) continue;
        const safeUrl = safeHttpsUrl(r.url);
        if (!safeUrl || !r.content?.trim()) continue;
        seenIds.add(r.id);
        reviews.push({
          id: r.id,
          author: (r.author ?? 'TMDB Member').trim(),
          contentExcerpt: truncateExcerpt(r.content, 350),
          createdAt: r.created_at ?? '',
          language: lang,
          url: safeUrl,
          rating: typeof r.author_details?.rating === 'number' ? r.author_details.rating : null,
        });
      }
    };

    appendReviews(thReviewsRes, 'th');
    appendReviews(enReviewsRes, 'en');

    const director =
      thDetail.credits?.crew?.find((c) => c.job === 'Director')?.name ?? 'ไม่ระบุผู้กำกับ';
    const cast = (thDetail.credits?.cast ?? []).slice(0, 6).map((c) => ({
      name: c.name,
      character: c.character ?? '',
    }));

    const thProviders = thDetail['watch/providers']?.results?.TH;
    const flatrate = mapProviders(thProviders?.flatrate);
    const rent = mapProviders(thProviders?.rent);
    const buy = mapProviders(thProviders?.buy);
    const hasProviders = flatrate.length > 0 || rent.length > 0 || buy.length > 0;

    const movie: TmdbMovieDetail = {
      id: thDetail.id,
      title: (thDetail.title ?? thDetail.original_title ?? 'Untitled').trim(),
      originalTitle: (thDetail.original_title ?? thDetail.title ?? 'Untitled').trim(),
      releaseDate: thDetail.release_date ?? `${year}-01-01`,
      year,
      overview,
      overviewFallbackEn,
      posterPath:
        typeof thDetail.poster_path === 'string' && thDetail.poster_path.trim().length > 0
          ? `/${thDetail.poster_path.trim().replace(/^\/+/, '')}`
          : null,
      backdropPath:
        typeof thDetail.backdrop_path === 'string' && thDetail.backdrop_path.trim().length > 0
          ? `/${thDetail.backdrop_path.trim().replace(/^\/+/, '')}`
          : null,
      voteAverage: typeof thDetail.vote_average === 'number' ? Number(thDetail.vote_average.toFixed(1)) : 0,
      voteCount: typeof thDetail.vote_count === 'number' ? thDetail.vote_count : 0,
      genreIds: (thDetail.genres ?? []).map((g) => g.id),
      originalLanguage: thDetail.original_language ?? 'en',
      runtime: typeof thDetail.runtime === 'number' && thDetail.runtime > 0 ? thDetail.runtime : null,
      tagline: (thDetail.tagline ?? '').trim(),
      genres: thDetail.genres ?? [],
      director,
      cast,
      trailer,
      reviews: reviews.slice(0, 6),
      watchProviders: hasProviders
        ? {
            link: safeHttpsUrl(thProviders?.link),
            flatrate,
            rent,
            buy,
          }
        : null,
    };

    return sendJson(
      res,
      200,
      { movie, isMock: false },
      's-maxage=3600, stale-while-revalidate=86400'
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : '';
    if (message === 'TMDB_HTTP_404') {
      return sendJson(res, 404, { error: 'ไม่พบภาพยนตร์ตามรหัสนี้บน TMDB' });
    }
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
