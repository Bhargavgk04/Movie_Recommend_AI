export interface Movie {
  _id: string;
  tmdb_id: number;
  movie_name: string;
  original_title: string;
  year: number;
  release_date: string;
  genre_ids?: number[] | string; // Can be array or string like "[99]"
  genres?: Genre[];
  overview: string;
  rating: number | string | any; // Can be number, string, or any other type
  vote_count: number | string | any; // Can be number, string, or any other type
  popularity: number;
  poster_url: string;
  poster_url_hd: string;
  backdrop_url: string;
  adult: boolean;
  original_language: string;
}

export interface Genre {
  id: number;
  name: string;
}

export interface SearchFilters {
  query?: string;
  genres?: number[];
  yearFrom?: number;
  yearTo?: number;
  ratingMin?: number;
  language?: string;
  sortBy?: 'popularity' | 'rating' | 'year' | 'title';
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  totalPages: number;
  hasMore: boolean;
}

export interface SearchResponse extends PaginatedResponse<Movie> {
  facets?: {
    genres: { id: number; name: string; count: number }[];
    years: { year: number; count: number }[];
    languages: { code: string; name: string; count: number }[];
  };
}

export interface RecommendationResponse {
  movie: Movie;
  recommendations: (Movie & { score: number; matchReasons: string[] })[];
}

// Genre mapping from TMDB
export const GENRE_MAP: Record<number, string> = {
  28: 'Action',
  12: 'Adventure',
  16: 'Animation',
  35: 'Comedy',
  80: 'Crime',
  99: 'Documentary',
  18: 'Drama',
  10751: 'Family',
  14: 'Fantasy',
  36: 'History',
  27: 'Horror',
  10402: 'Music',
  9648: 'Mystery',
  10749: 'Romance',
  878: 'Science Fiction',
  10770: 'TV Movie',
  53: 'Thriller',
  10752: 'War',
  37: 'Western',
};

export const GENRES: Genre[] = Object.entries(GENRE_MAP).map(([id, name]) => ({
  id: parseInt(id),
  name,
}));

export const LANGUAGE_MAP: Record<string, string> = {
  en: 'English',
  es: 'Spanish',
  fr: 'French',
  de: 'German',
  it: 'Italian',
  pt: 'Portuguese',
  ja: 'Japanese',
  ko: 'Korean',
  zh: 'Chinese',
  hi: 'Hindi',
  ru: 'Russian',
  ar: 'Arabic',
  th: 'Thai',
  vi: 'Vietnamese',
  id: 'Indonesian',
  tr: 'Turkish',
  pl: 'Polish',
  nl: 'Dutch',
  sv: 'Swedish',
  da: 'Danish',
  no: 'Norwegian',
  fi: 'Finnish',
};

export function getGenreName(id: number): string {
  return GENRE_MAP[id] || 'Unknown';
}

export function getGenreNames(ids: number[] | string | undefined): string[] {
  if (!ids) return [];
  
  try {
    // Handle string format like "[99]" or "[18,35]"
    const genreIds = typeof ids === 'string' ? JSON.parse(ids) : ids;
    if (!Array.isArray(genreIds)) return [];
    
    return genreIds.map(id => getGenreName(id)).filter(name => name !== 'Unknown');
  } catch (e) {
    return [];
  }
}

export function getLanguageName(code: string): string {
  return LANGUAGE_MAP[code] || code.toUpperCase();
}

export function getRatingClass(rating: number): string {
  if (rating >= 7) return 'rating-high';
  if (rating >= 5) return 'rating-medium';
  return 'rating-low';
}

export function formatRating(rating: any): string {
  // Handle null, undefined, or empty values
  if (rating === null || rating === undefined || rating === '') {
    return '0.0';
  }
  
  // Convert to number
  let numRating: number;
  if (typeof rating === 'string') {
    numRating = parseFloat(rating);
  } else if (typeof rating === 'number') {
    numRating = rating;
  } else {
    // Handle any other type by trying to convert to string first, then number
    numRating = parseFloat(String(rating));
  }
  
  // Check if conversion was successful
  if (isNaN(numRating) || !isFinite(numRating)) {
    return '0.0';
  }
  
  // Ensure rating is within reasonable bounds (0-10)
  numRating = Math.max(0, Math.min(10, numRating));
  
  return numRating.toFixed(1);
}

export function formatVoteCount(count: any): string {
  // Handle null, undefined, or empty values
  if (count === null || count === undefined || count === '') {
    return '0';
  }
  
  // Convert to number
  let numCount: number;
  if (typeof count === 'string') {
    numCount = parseInt(count);
  } else if (typeof count === 'number') {
    numCount = count;
  } else {
    // Handle any other type by trying to convert to string first, then number
    numCount = parseInt(String(count));
  }
  
  // Check if conversion was successful
  if (isNaN(numCount) || numCount < 0) {
    return '0';
  }
  
  if (numCount >= 1000000) return `${(numCount / 1000000).toFixed(1)}M`;
  if (numCount >= 1000) return `${(numCount / 1000).toFixed(1)}K`;
  return numCount.toString();
}
