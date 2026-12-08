import { API_BASE_URL, API_ENDPOINTS } from '@/config/api';
import type { Movie, SearchFilters, SearchResponse, PaginatedResponse, Genre } from '@/types/movie';

class MovieApiService {
  private baseUrl: string;

  constructor() {
    this.baseUrl = API_BASE_URL;
  }

  private async request<T>(endpoint: string, options?: RequestInit): Promise<T> {
    try {
      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...options?.headers,
        },
      });

      if (!response.ok) {
        let errorMessage = `API Error: ${response.status} ${response.statusText}`;

        try {
          const errorData = await response.json();
          if (errorData.error) {
            errorMessage = errorData.error;
          }
          if (errorData.message) {
            errorMessage = errorData.message;
          }
        } catch (parseError) {
          errorMessage = `Server error (${response.status}): ${response.statusText}`;
        }

        throw new Error(errorMessage);
      }

      try {
        const data = await response.json();
        return data;
      } catch (parseError) {
        throw new Error('Server returned invalid response format. Please try again.');
      }
    } catch (error) {
      throw error;
    }
  }

  // Search movies with filters
  async searchMovies(filters: SearchFilters, page = 1, limit = 20): Promise<SearchResponse> {
    const params = new URLSearchParams();

    if (filters.query) params.append('q', filters.query);
    if (filters.genres?.length) params.append('genres', filters.genres.join(','));
    if (filters.yearFrom) params.append('yearFrom', filters.yearFrom.toString());
    if (filters.yearTo) params.append('yearTo', filters.yearTo.toString());
    if (filters.ratingMin) params.append('ratingMin', filters.ratingMin.toString());
    if (filters.language) params.append('language', filters.language);
    if (filters.sortBy) params.append('sortBy', filters.sortBy);
    if (filters.sortOrder) params.append('sortOrder', filters.sortOrder);
    params.append('page', page.toString());
    params.append('limit', limit.toString());

    return this.request<SearchResponse>(`${API_ENDPOINTS.movies.search}?${params}`);
  }

  // Browse movies by criteria
  async browseMovies(
    criteria: { genre?: number; year?: number; language?: string },
    page = 1,
    limit = 20,
    sortBy = 'popularity',
    sortOrder: 'asc' | 'desc' = 'desc'
  ): Promise<PaginatedResponse<Movie>> {
    const params = new URLSearchParams();

    if (criteria.genre) params.append('genre', criteria.genre.toString());
    if (criteria.year) params.append('year', criteria.year.toString());
    if (criteria.language) params.append('language', criteria.language);
    params.append('sortBy', sortBy);
    params.append('sortOrder', sortOrder);
    params.append('page', page.toString());
    params.append('limit', limit.toString());

    return this.request<PaginatedResponse<Movie>>(`${API_ENDPOINTS.movies.browse}?${params}`);
  }

  // Get trending movies (enhanced with TMDB and region support)
  async getTrendingMovies(limit = 20, region: 'all' | 'indian' | 'foreign' = 'all'): Promise<Movie[]> {
    const params = new URLSearchParams({
      limit: limit.toString(),
      region: region
    });
    const response = await this.request<{ success: boolean; data: Movie[] }>(`${API_ENDPOINTS.movies.trending}?${params}`);
    return response.data || [];
  }

  // Get popular movies from TMDB with region support
  async getPopularMovies(limit = 20, region: 'all' | 'indian' | 'foreign' = 'all'): Promise<Movie[]> {
    const params = new URLSearchParams({
      limit: limit.toString(),
      region: region
    });
    const response = await this.request<{ success: boolean; data: Movie[] }>(`${API_ENDPOINTS.movies.popular}?${params}`);
    return response.data || [];
  }

  // Get recent releases (Now Playing)
  async getRecentMovies(limit = 20, region: 'all' | 'indian' | 'foreign' = 'all'): Promise<Movie[]> {
    const params = new URLSearchParams({
      limit: limit.toString(),
      region: region
    });
    const response = await this.request<{ success: boolean; data: Movie[] }>(`${API_ENDPOINTS.movies.recent}?${params}`);
    return response.data || [];
  }

  // Get upcoming movies (Creating Buzz)
  async getUpcomingMovies(limit = 20, region: 'all' | 'indian' | 'foreign' = 'all'): Promise<Movie[]> {
    const params = new URLSearchParams({
      limit: limit.toString(),
      region: region
    });
    const response = await this.request<{ success: boolean; data: Movie[] }>(`${API_ENDPOINTS.movies.upcoming}?${params}`);
    return response.data || [];
  }

  // Get trending movies from TMDB only
  async getTrendingFromTMDB(limit = 20, timeWindow = 'week'): Promise<Movie[]> {
    const params = new URLSearchParams({
      limit: limit.toString(),
      time_window: timeWindow
    });
    const response = await this.request<{ success: boolean; data: Movie[] }>(`/movies/trending-tmdb?${params}`);
    return response.data || [];
  }

  // Get random movies (for discovery)
  async getRandomMovies(
    count = 10,
    filters?: { genres?: number[]; yearFrom?: number; yearTo?: number; ratingMin?: number }
  ): Promise<Movie[]> {
    const params = new URLSearchParams({ count: count.toString() });

    if (filters?.genres?.length) params.append('genres', filters.genres.join(','));
    if (filters?.yearFrom) params.append('yearFrom', filters.yearFrom.toString());
    if (filters?.yearTo) params.append('yearTo', filters.yearTo.toString());
    if (filters?.ratingMin) params.append('ratingMin', filters.ratingMin.toString());

    const response = await this.request<{ success: boolean; data: Movie[] }>(`${API_ENDPOINTS.movies.random}?${params}`);
    return response.data || [];
  }

  // Get movie details
  async getMovie(id: string): Promise<Movie> {
    return this.request<Movie>(API_ENDPOINTS.movies.detail(id));
  }

  // Get movie recommendations
  async getRecommendations(id: string, limit = 12): Promise<Movie[]> {
    const params = new URLSearchParams({ limit: limit.toString() });
    const response = await this.request<{ success: boolean; data: Movie[] }>(`${API_ENDPOINTS.movies.recommendations(id)}?${params}`);
    return response.data || [];
  }

  // Get all genres with movie counts
  async getGenres(): Promise<(Genre & { count: number })[]> {
    const response = await this.request<{ success: boolean; data: (Genre & { count: number })[] }>(API_ENDPOINTS.genres.list);
    return response.data || [];
  }

  // Get movies by genre
  async getMoviesByGenre(genreId: number, page = 1, limit = 20): Promise<PaginatedResponse<Movie>> {
    const params = new URLSearchParams({ page: page.toString(), limit: limit.toString() });
    return this.request<PaginatedResponse<Movie>>(`${API_ENDPOINTS.genres.movies(genreId)}?${params}`);
  }

  // Get movie suggestions for autocomplete
  async getMovieSuggestions(query: string, limit = 8): Promise<Movie[]> {
    if (!query || query.trim().length < 2) return [];

    const params = new URLSearchParams({
      q: query.trim(),
      limit: limit.toString()
    });

    const response = await this.request<{ success: boolean; data: Movie[] }>(`${API_ENDPOINTS.movies.suggestions}?${params}`);
    return response.data || [];
  }

  // Get database statistics
  async getStats(): Promise<{
    totalMovies: number;
    totalGenres: number;
    avgRating: number;
    topRatedMovie: { title: string; rating: number; year: number } | null;
    newestMovie: { title: string; year: number } | null;
    oldestMovie: { title: string; year: number } | null;
  }> {
    return this.request(`${API_ENDPOINTS.stats}`);
  }

  // Region-based movie methods
  async getMoviesByRegion(
    region: 'indian' | 'foreign',
    page = 1,
    limit = 20,
    filters?: { genre?: number; year?: number; sortBy?: string }
  ): Promise<PaginatedResponse<Movie>> {
    const params = new URLSearchParams();
    params.append('page', page.toString());
    params.append('limit', limit.toString());

    if (filters?.genre) params.append('genre', filters.genre.toString());
    if (filters?.year) params.append('year', filters.year.toString());
    if (filters?.sortBy) params.append('sortBy', filters.sortBy);

    return this.request<PaginatedResponse<Movie>>(`/movies/region/${region}?${params}`);
  }

  async getTrendingMoviesByRegion(region: 'indian' | 'foreign', limit = 20): Promise<Movie[]> {
    const params = new URLSearchParams({ limit: limit.toString() });
    const response = await this.request<{ success: boolean; data: Movie[] }>(`/movies/trending/${region}?${params}`);
    return response.data || [];
  }

  async searchMoviesByRegion(
    region: 'indian' | 'foreign',
    query: string,
    page = 1,
    limit = 20
  ): Promise<SearchResponse> {
    const params = new URLSearchParams();
    params.append('q', query);
    params.append('page', page.toString());
    params.append('limit', limit.toString());

    return this.request<SearchResponse>(`/movies/search/${region}?${params}`);
  }

  // Enhanced methods that respect region selection
  async getMoviesWithRegion(
    region: 'all' | 'indian' | 'foreign',
    method: 'trending' | 'browse' | 'search',
    options: any = {}
  ): Promise<any> {
    if (region === 'all') {
      switch (method) {
        case 'trending':
          return this.getTrendingMovies(options.limit);
        case 'browse':
          return this.browseMovies(options.criteria, options.page, options.limit, options.sortBy, options.sortOrder);
        case 'search':
          return this.searchMovies(options.filters, options.page, options.limit);
        default:
          throw new Error('Invalid method');
      }
    } else {
      switch (method) {
        case 'trending':
          return this.getTrendingMoviesByRegion(region, options.limit);
        case 'browse':
          return this.getMoviesByRegion(region, options.page, options.limit, options.filters);
        case 'search':
          return this.searchMoviesByRegion(region, options.query, options.page, options.limit);
        default:
          throw new Error('Invalid method');
      }
    }
  }
}

export const movieApi = new MovieApiService();
