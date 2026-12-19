import type {
  AiRecommendApiResponse,
  MoodKey,
  MovieDetailApiResponse,
  MoviesApiResponse,
  RuntimeFilter,
  SortFilter,
  YearRangeFilter,
} from '../types/cinema';

export type ApiErrorCode =
  | 'missing_key'
  | 'invalid_key'
  | 'api_route_unreachable'
  | 'network_error';

function isJsonResponse(res: Response): boolean {
  const ct = res.headers.get('content-type') ?? '';
  return ct.includes('application/json');
}

function buildRouteUnreachableMessage(endpoint: string, status: number): string {
  return `ไม่พบเส้นทาง ${endpoint} (HTTP ${status}) กรุณารีสตาร์ทเซิร์ฟเวอร์ npm run dev อีกครั้ง`;
}

function buildNetworkErrorMessage(): string {
  return 'เชื่อมต่อเซิร์ฟเวอร์หรือฐานข้อมูล TMDB ไม่ได้ชั่วคราว กรุณาตรวจสอบอินเทอร์เน็ตแล้วกดลองใหม่';
}

function formatBackendError(
  status: number,
  payload: { error?: string; errorCode?: string }
): string {
  if (status === 401 || payload.errorCode === 'invalid_key') {
    return (
      payload.error ||
      'TMDB ปฏิเสธการเข้าถึง (HTTP 401) กรุณาตรวจสอบคีย์หรือการยืนยันอีเมล TMDB'
    );
  }
  if (status === 404 && payload.errorCode === 'api_route_unreachable') {
    return payload.error || 'ไม่พบเส้นทาง API ที่เรียกใช้งาน (HTTP 404)';
  }
  return payload.error || `เกิดข้อผิดพลาดจากเซิร์ฟเวอร์ (HTTP ${status})`;
}

export async function fetchMovies(params: {
  mood: MoodKey | 'all';
  yearRange: YearRangeFilter;
  runtime: RuntimeFilter;
  sort: SortFilter;
  q: string;
  page: number;
}): Promise<MoviesApiResponse> {
  const search = new URLSearchParams({
    mood: params.mood,
    yearRange: params.yearRange,
    runtime: params.runtime,
    sort: params.sort,
    page: String(params.page),
  });
  if (params.q.trim()) search.set('q', params.q.trim());

  let res: Response;
  try {
    res = await fetch(`/api/movies?${search.toString()}`);
  } catch {
    throw new Error(buildNetworkErrorMessage());
  }

  if (!isJsonResponse(res)) {
    throw new Error(buildRouteUnreachableMessage('/api/movies', res.status || 404));
  }

  const data = (await res.json()) as MoviesApiResponse & {
    error?: string;
    errorCode?: string;
  };
  if (!res.ok) {
    throw new Error(formatBackendError(res.status, data));
  }

  return { ...data, results: data.results ?? [] };
}

export async function fetchMovieDetail(movieId: number): Promise<MovieDetailApiResponse> {
  let res: Response;
  try {
    res = await fetch(`/api/movie-detail?id=${encodeURIComponent(String(movieId))}`);
  } catch {
    throw new Error(buildNetworkErrorMessage());
  }

  if (!isJsonResponse(res)) {
    throw new Error(buildRouteUnreachableMessage('/api/movie-detail', res.status || 404));
  }

  const data = (await res.json()) as MovieDetailApiResponse & {
    error?: string;
    errorCode?: string;
  };
  if (!res.ok) {
    throw new Error(formatBackendError(res.status, data));
  }
  return data;
}

export async function fetchAiRecommendations(payload: {
  prompt: string;
  yearRange: YearRangeFilter;
  runtime: RuntimeFilter;
  regionTone: string;
}): Promise<AiRecommendApiResponse> {
  let res: Response;
  try {
    res = await fetch('/api/ai-recommend', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new Error(buildNetworkErrorMessage());
  }

  if (!isJsonResponse(res)) {
    throw new Error(buildRouteUnreachableMessage('/api/ai-recommend', res.status || 404));
  }

  const data = (await res.json()) as AiRecommendApiResponse & {
    error?: string;
    errorCode?: string;
  };
  if (!res.ok) {
    throw new Error(formatBackendError(res.status, data));
  }

  return { ...data, recommendations: data.recommendations ?? [] };
}
