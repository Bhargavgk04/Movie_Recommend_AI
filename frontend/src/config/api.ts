// API Configuration
// Update this URL to point to your deployed backend
export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const API_ENDPOINTS = {
  // Movies
  movies: {
    search: '/movies/search',
    browse: '/movies/browse',
    trending: '/movies/trending',
    popular: '/movies/popular',
    recent: '/movies/recent',
    upcoming: '/movies/upcoming',
    random: '/movies/random',
    suggestions: '/movies/suggestions',
    detail: (id: string) => `/movies/${id}`,
    recommendations: (id: string) => `/movies/${id}/recommendations`,
  },
  // Genres
  genres: {
    list: '/genres',
    movies: (id: number) => `/genres/${id}/movies`,
  },
  // Stats
  stats: '/stats',
};

export const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p';

export const IMAGE_SIZES = {
  poster: {
    small: 'w185',
    medium: 'w342',
    large: 'w500',
    original: 'original',
  },
  backdrop: {
    small: 'w300',
    medium: 'w780',
    large: 'w1280',
    original: 'original',
  },
};

export function getPosterUrl(path: string | null, size: keyof typeof IMAGE_SIZES.poster = 'medium'): string {
  if (!path || path.trim() === '') return '/placeholder.svg';
  if (path.startsWith('http')) return path; // Already a full URL from TMDB
  return `${TMDB_IMAGE_BASE}/${IMAGE_SIZES.poster[size]}${path}`;
}

export function getBackdropUrl(path: string | null, size: keyof typeof IMAGE_SIZES.backdrop = 'large'): string {
  if (!path) return '/placeholder.svg';
  if (path.startsWith('http')) return path; // Already a full URL from TMDB
  return `${TMDB_IMAGE_BASE}/${IMAGE_SIZES.backdrop[size]}${path}`;
}
