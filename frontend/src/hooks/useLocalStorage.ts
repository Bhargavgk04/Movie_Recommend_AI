import { useState, useEffect, useCallback } from 'react';

export function useLocalStorage<T>(key: string, initialValue: T): [T, (value: T | ((prev: T) => T)) => void] {
  // Get stored value or use initial value
  const readValue = useCallback((): T => {
    if (typeof window === 'undefined') {
      return initialValue;
    }

    try {
      const item = window.localStorage.getItem(key);
      return item ? (JSON.parse(item) as T) : initialValue;
    } catch (error) {
      console.warn(`Error reading localStorage key "${key}":`, error);
      return initialValue;
    }
  }, [initialValue, key]);

  const [storedValue, setStoredValue] = useState<T>(readValue);

  // Update stored value
  const setValue = useCallback(
    (value: T | ((prev: T) => T)) => {
      try {
        const valueToStore = value instanceof Function ? value(storedValue) : value;
        setStoredValue(valueToStore);
        
        if (typeof window !== 'undefined') {
          window.localStorage.setItem(key, JSON.stringify(valueToStore));
          window.dispatchEvent(new StorageEvent('storage', { key }));
        }
      } catch (error) {
        console.warn(`Error setting localStorage key "${key}":`, error);
      }
    },
    [key, storedValue]
  );

  // Listen for changes from other tabs
  useEffect(() => {
    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === key && event.newValue !== null) {
        setStoredValue(JSON.parse(event.newValue));
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [key]);

  return [storedValue, setValue];
}

// Hook for favorites
export function useFavorites() {
  const [favorites, setFavorites] = useLocalStorage<string[]>('movie-favorites', []);

  const addFavorite = useCallback(
    (movieId: string) => {
      setFavorites((prev) => {
        if (prev.includes(movieId)) return prev;
        return [...prev, movieId];
      });
    },
    [setFavorites]
  );

  const removeFavorite = useCallback(
    (movieId: string) => {
      setFavorites((prev) => prev.filter((id) => id !== movieId));
    },
    [setFavorites]
  );

  const toggleFavorite = useCallback(
    (movieId: string) => {
      if (favorites.includes(movieId)) {
        removeFavorite(movieId);
      } else {
        addFavorite(movieId);
      }
    },
    [favorites, addFavorite, removeFavorite]
  );

  const isFavorite = useCallback(
    (movieId: string) => favorites.includes(movieId),
    [favorites]
  );

  return { favorites, addFavorite, removeFavorite, toggleFavorite, isFavorite };
}

// Hook for watch history
export interface WatchHistoryItem {
  movieId: string;
  timestamp: number;
}

export function useWatchHistory() {
  const [history, setHistory] = useLocalStorage<WatchHistoryItem[]>('movie-history', []);

  const addToHistory = useCallback(
    (movieId: string) => {
      setHistory((prev) => {
        // Remove if already exists
        const filtered = prev.filter((item) => item.movieId !== movieId);
        // Add to front with new timestamp
        return [{ movieId, timestamp: Date.now() }, ...filtered].slice(0, 50); // Keep last 50
      });
    },
    [setHistory]
  );

  const clearHistory = useCallback(() => {
    setHistory([]);
  }, [setHistory]);

  const removeFromHistory = useCallback(
    (movieId: string) => {
      setHistory((prev) => prev.filter((item) => item.movieId !== movieId));
    },
    [setHistory]
  );

  return { history, addToHistory, clearHistory, removeFromHistory };
}

// Hook for recent searches
export function useRecentSearches() {
  const [searches, setSearches] = useLocalStorage<string[]>('movie-searches', []);

  const addSearch = useCallback(
    (query: string) => {
      if (!query.trim()) return;
      setSearches((prev) => {
        const filtered = prev.filter((s) => s.toLowerCase() !== query.toLowerCase());
        return [query, ...filtered].slice(0, 10); // Keep last 10
      });
    },
    [setSearches]
  );

  const clearSearches = useCallback(() => {
    setSearches([]);
  }, [setSearches]);

  const removeSearch = useCallback(
    (query: string) => {
      setSearches((prev) => prev.filter((s) => s !== query));
    },
    [setSearches]
  );

  return { searches, addSearch, clearSearches, removeSearch };
}
