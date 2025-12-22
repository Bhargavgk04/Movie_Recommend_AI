import { useState, useEffect, useCallback } from 'react';
import { movieApi } from '@/services/movieApi';
import { Movie } from '@/types/movie';

export function useMovieSuggestions(query: string, enabled = true) {
  const [suggestions, setSuggestions] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchSuggestions = useCallback(async (searchQuery: string) => {
    if (!enabled || !searchQuery || searchQuery.trim().length < 2) {
      setSuggestions([]);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const results = await movieApi.getMovieSuggestions(searchQuery.trim());
      setSuggestions(results);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch suggestions');
      setSuggestions([]);
    } finally {
      setLoading(false);
    }
  }, [enabled]);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchSuggestions(query);
    }, 300); // Debounce for 300ms

    return () => clearTimeout(timeoutId);
  }, [query, fetchSuggestions]);

  return { suggestions, loading, error };
}