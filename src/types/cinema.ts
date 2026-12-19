export type MoodKey = 'warm' | 'laughter' | 'moving' | 'thrill' | 'inspire';

export type PosterMotif =
  | 'aperture'
  | 'blinds'
  | 'spotlight'
  | 'monolith'
  | 'waves'
  | 'split-frame'
  | 'grid-echo'
  | 'eclipse';

export type YearRangeFilter = 'all' | '2020s' | '2010s' | '2000s' | '1990s' | 'classic';
export type RuntimeFilter = 'all' | 'short' | 'medium' | 'long';
export type SortFilter = 'popular' | 'rating' | 'newest';
export type AppView = 'discover' | 'ai' | 'credit';
export type GalleryMode = 'gallery' | 'index';

export interface MoodConfig {
  key: MoodKey;
  code: string;
  labelTh: string;
  labelEn: string;
  descriptionTh: string;
}

export interface MovieSummary {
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

export interface MovieReview {
  id: string;
  author: string;
  contentExcerpt: string;
  createdAt: string;
  language: 'th' | 'en';
  url: string;
  rating: number | null;
}

export interface MovieTrailer {
  key: string;
  name: string;
  url: string;
}

export interface WatchProviderItem {
  providerId: number;
  providerName: string;
  logoPath: string | null;
}

export interface MovieDetail extends MovieSummary {
  runtime: number | null;
  tagline: string;
  genres: { id: number; name: string }[];
  director: string;
  cast: { name: string; character: string }[];
  trailer: MovieTrailer | null;
  reviews: MovieReview[];
  watchProviders: {
    link: string | null;
    flatrate: WatchProviderItem[];
    rent: WatchProviderItem[];
    buy: WatchProviderItem[];
  } | null;
}

export interface AiRecommendation {
  movie: MovieSummary;
  moodMatchScore: number;
  curatorNoteTh: string;
  toneTagsTh: string[];
  verifiedByTmdb: boolean;
}

export interface MoviesApiResponse {
  results: MovieSummary[];
  page: number;
  totalPages: number;
  totalResults: number;
  isMock?: boolean;
  notice?: string;
}

export interface MovieDetailApiResponse {
  movie: MovieDetail;
  isMock?: boolean;
  notice?: string;
}

export interface AiRecommendApiResponse {
  recommendations: AiRecommendation[];
  isMock?: boolean;
  aiFallback?: boolean;
  notice?: string;
}

export interface ProceduralPosterSpec {
  id: string;
  catalogNo: string;
  titleEn: string;
  year: number;
  director: string;
  durationMin: number;
  moodCode: string;
  primaryMood: MoodKey;
  colorStart: string;
  colorEnd: string;
  posterMotif: PosterMotif;
}
