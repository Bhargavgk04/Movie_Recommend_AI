import { useState, useEffect, useCallback, useMemo } from 'react';
import { movieApi } from '@/services/movieApi';
import { Movie, SearchFilters, PaginatedResponse } from '@/types/movie';

interface UseMoviesOptions {
  initialPage?: number;
  limit?: number;
  autoFetch?: boolean;
}

interface UseMoviesReturn {
  movies: Movie[];
  loading: boolean;
  error: string | null;
  hasMore: boolean;
  totalCount: number;
  currentPage: number;
  fetchMore: () => Promise<void>;
  refresh: () => Promise<void>;
  reset: () => void;
}

export function useMovies(
  fetchFunction: (page: number, limit: number) => Promise<PaginatedResponse<Movie>>,
  options: UseMoviesOptions = {}
): UseMoviesReturn {
  const { initialPage = 1, limit = 20, autoFetch = true } = options;

  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [totalCount, setTotalCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(initialPage);

  const fetchMovies = useCallback(async (page: number, append = false) => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetchFunction(page, limit);

      // Ensure response.data is always an array
      const moviesData = Array.isArray(response.data) ? response.data : [];

      setMovies(prev => append ? [...prev, ...moviesData] : moviesData);
      setHasMore(response.hasMore);
      setTotalCount(response.total);
      setCurrentPage(page);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch movies');
      setMovies([]); // Set empty array on error
    } finally {
      setLoading(false);
    }
  }, [fetchFunction, limit]);

  const fetchMore = useCallback(async () => {
    if (!hasMore || loading) return;
    await fetchMovies(currentPage + 1, true);
  }, [fetchMovies, hasMore, loading, currentPage]);

  const refresh = useCallback(async () => {
    setCurrentPage(initialPage);
    await fetchMovies(initialPage, false);
  }, [fetchMovies, initialPage]);

  const reset = useCallback(() => {
    setMovies([]);
    setLoading(false);
    setError(null);
    setHasMore(true);
    setTotalCount(0);
    setCurrentPage(initialPage);
  }, [initialPage]);

  useEffect(() => {
    if (autoFetch) {
      let mounted = true;

      const fetch = async () => {
        try {
          setLoading(true);
          setError(null);

          const response = await fetchFunction(initialPage, limit);

          if (mounted) {
            // Ensure response.data is always an array
            const moviesData = Array.isArray(response.data) ? response.data : [];
            setMovies(moviesData);
            setHasMore(response.hasMore);
            setTotalCount(response.total);
            setCurrentPage(initialPage);
          }
        } catch (err) {
          if (mounted) {
            setError(err instanceof Error ? err.message : 'Failed to fetch movies');
            setMovies([]); // Set empty array on error
          }
        } finally {
          if (mounted) {
            setLoading(false);
          }
        }
      };

      fetch();

      return () => {
        mounted = false;
      };
    }
  }, [fetchFunction, initialPage, limit, autoFetch]);

  return {
    movies,
    loading,
    error,
    hasMore,
    totalCount,
    currentPage,
    fetchMore,
    refresh,
    reset,
  };
}

// Specialized hooks for different movie endpoints
export function useTrendingMovies(limit = 20, region: 'all' | 'indian' | 'foreign' = 'all') {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const fetchTrending = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Use unified API with region parameter
      const data = await movieApi.getTrendingMovies(limit, region);

      // Ensure data is always an array
      setMovies(Array.isArray(data) ? data : []);
      setLastUpdated(new Date());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch trending movies');
      setMovies([]); // Set empty array on error
    } finally {
      setLoading(false);
    }
  }, [limit, region]);

  useEffect(() => {
    let mounted = true;

    const runFetch = async () => {
      if (mounted) {
        await fetchTrending();
      }
    };

    runFetch();

    // Auto-refresh every 10 minutes for trending content
    const refreshInterval = setInterval(() => {
      if (mounted) {
        console.log('🔄 Auto-refreshing trending movies...');
        fetchTrending();
      }
    }, 10 * 60 * 1000); // 10 minutes

    return () => {
      mounted = false;
      clearInterval(refreshInterval);
    };
  }, [fetchTrending]);

  return { movies, loading, error, lastUpdated, refresh: fetchTrending };
}

export function usePopularMovies(limit = 20, region: 'all' | 'indian' | 'foreign' = 'all') {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const fetchPopular = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Use unified API with region parameter
      const data = await movieApi.getPopularMovies(limit, region);

      // Ensure data is always an array
      setMovies(Array.isArray(data) ? data : []);
      setLastUpdated(new Date());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch popular movies');
      setMovies([]); // Set empty array on error
    } finally {
      setLoading(false);
    }
  }, [limit, region]);

  useEffect(() => {
    let mounted = true;

    const runFetch = async () => {
      if (mounted) {
        await fetchPopular();
      }
    };

    runFetch();

    // Auto-refresh every 15 minutes for popular content (less frequent than trending)
    const refreshInterval = setInterval(() => {
      if (mounted) {
        console.log('🔄 Auto-refreshing popular movies...');
        fetchPopular();
      }
    }, 15 * 60 * 1000); // 15 minutes

    return () => {
      mounted = false;
      clearInterval(refreshInterval);
    };
  }, [fetchPopular]);

  return { movies, loading, error, lastUpdated, refresh: fetchPopular };
}

export function useRecentMovies(limit = 20, region: 'all' | 'indian' | 'foreign' = 'all') {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRecent = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await movieApi.getRecentMovies(limit, region);
      setMovies(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch recent movies');
      setMovies([]);
    } finally {
      setLoading(false);
    }
  }, [limit, region]);

  useEffect(() => {
    fetchRecent();
  }, [fetchRecent]);

  return { movies, loading, error, refresh: fetchRecent };
}

export function useUpcomingMovies(limit = 20, region: 'all' | 'indian' | 'foreign' = 'all') {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchUpcoming = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await movieApi.getUpcomingMovies(limit, region);
      setMovies(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch upcoming movies');
      setMovies([]);
    } finally {
      setLoading(false);
    }
  }, [limit, region]);

  useEffect(() => {
    fetchUpcoming();
  }, [fetchUpcoming]);

  return { movies, loading, error, refresh: fetchUpcoming };
}

export function useMoviesByGenre(genreId: number, options: UseMoviesOptions & { region?: 'all' | 'indian' | 'foreign' } = {}) {
  const { region = 'all', ...restOptions } = options;

  // Memoize the fetch function to prevent infinite re-renders
  const fetchFunction = useMemo(() => {
    if (region === 'all') {
      return (page: number, limit: number) => movieApi.getMoviesByGenre(genreId, page, limit);
    } else {
      return (page: number, limit: number) => movieApi.getMoviesByRegion(region, page, limit, { genre: genreId });
    }
  }, [genreId, region]);

  return useMovies(fetchFunction, restOptions);
}

export function useSearchMovies(filters: SearchFilters, options: UseMoviesOptions & { region?: 'all' | 'indian' | 'foreign' } = {}) {
  const { region = 'all', ...restOptions } = options;

  // Memoize the fetch function to prevent infinite re-renders
  const fetchFunction = useMemo(() => {
    if (region === 'all') {
      return (page: number, limit: number) => movieApi.searchMovies(filters, page, limit);
    } else {
      return (page: number, limit: number) => movieApi.searchMoviesByRegion(region, filters.query || '', page, limit);
    }
  }, [JSON.stringify(filters), region]); // Use JSON.stringify for deep comparison

  return useMovies(fetchFunction, { ...restOptions, autoFetch: false });
}

export function useBrowseMovies(
  criteria: { genre?: number; year?: number; language?: string },
  sortBy = 'popularity',
  sortOrder: 'asc' | 'desc' = 'desc',
  options: UseMoviesOptions & { region?: 'all' | 'indian' | 'foreign' } = {}
) {
  const { region = 'all', ...restOptions } = options;

  // Memoize the fetch function to prevent infinite re-renders
  const fetchFunction = useMemo(() => {
    if (region === 'all') {
      return (page: number, limit: number) => movieApi.browseMovies(criteria, page, limit, sortBy, sortOrder);
    } else {
      return (page: number, limit: number) => movieApi.getMoviesByRegion(region, page, limit, {
        genre: criteria.genre,
        year: criteria.year,
        sortBy
      });
    }
  }, [JSON.stringify(criteria), sortBy, sortOrder, region]); // Use JSON.stringify for deep comparison

  return useMovies(fetchFunction, restOptions);
}