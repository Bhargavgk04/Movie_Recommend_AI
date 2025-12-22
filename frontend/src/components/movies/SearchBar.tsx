import { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, Clock, Film } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useRecentSearches } from '@/hooks/useLocalStorage';
import { useMovieSuggestions } from '@/hooks/useMovieSuggestions';
import { getPosterUrl } from '@/config/api';

interface SearchBarProps {
  className?: string;
  placeholder?: string;
  autoFocus?: boolean;
  onSearch?: (query: string) => void;
  defaultValue?: string;
  showDropdown?: boolean;
}

export function SearchBar({
  className,
  placeholder = 'Search movies...',
  autoFocus = false,
  onSearch,
  defaultValue = '',
  showDropdown = true,
}: SearchBarProps) {
  const [query, setQuery] = useState(defaultValue);
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const { searches, addSearch, removeSearch, clearSearches } = useRecentSearches();
  
  // Get movie suggestions
  const { suggestions, loading: suggestionsLoading } = useMovieSuggestions(
    query, 
    showDropdown && isFocused
  );

  const handleSearch = useCallback(
    (searchQuery: string) => {
      const trimmed = searchQuery.trim();
      if (!trimmed) return;

      addSearch(trimmed);
      
      if (onSearch) {
        onSearch(trimmed);
      } else {
        navigate(`/search?q=${encodeURIComponent(trimmed)}`);
      }
      
      setIsFocused(false);
      inputRef.current?.blur();
    },
    [addSearch, navigate, onSearch]
  );

  const handleMovieClick = useCallback((movieId: string, movieTitle: string) => {
    addSearch(movieTitle);
    navigate(`/movie/${movieId}`);
    setIsFocused(false);
    inputRef.current?.blur();
  }, [addSearch, navigate]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSearch(query);
  };

  const handleClear = () => {
    setQuery('');
    inputRef.current?.focus();
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (inputRef.current && !inputRef.current.contains(e.target as Node)) {
        setIsFocused(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const hasQuery = query.trim().length >= 2;
  const showSuggestions = showDropdown && isFocused && hasQuery && suggestions.length > 0;
  const showRecentSearches = showDropdown && isFocused && !hasQuery && searches.length > 0;

  return (
    <div className={cn('relative', className)}>
      <form onSubmit={handleSubmit}>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setIsFocused(true)}
            placeholder={placeholder}
            autoFocus={autoFocus}
            className={cn(
              'pl-10 pr-10 h-11 bg-secondary border-none',
              'focus:ring-2 focus:ring-primary focus:bg-secondary/80',
              'placeholder:text-muted-foreground'
            )}
          />
          {query && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={handleClear}
              className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8"
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
      </form>

      {/* Movie Suggestions Dropdown */}
      {showSuggestions && (
        <div className="absolute top-full left-0 right-0 mt-2 py-2 bg-popover border border-border rounded-lg shadow-lg z-50 animate-fade-in">
          <div className="px-3 pb-2 border-b border-border">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Movie Suggestions
            </span>
          </div>
          <ul className="py-1 max-h-80 overflow-y-auto">
            {suggestions.map((movie) => (
              <li key={movie._id}>
                <button
                  onClick={() => handleMovieClick(movie._id, movie.movie_name)}
                  className="w-full flex items-center gap-3 px-3 py-2 hover:bg-secondary/50 transition-colors text-left"
                >
                  <div className="w-8 h-12 bg-secondary rounded flex-shrink-0 overflow-hidden">
                    {movie.poster_url ? (
                      <img
                        src={getPosterUrl(movie.poster_url, 'small')}
                        alt={movie.movie_name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.style.display = 'none';
                          target.nextElementSibling?.classList.remove('hidden');
                        }}
                      />
                    ) : null}
                    <div className={cn(
                      'w-full h-full flex items-center justify-center',
                      movie.poster_url ? 'hidden' : ''
                    )}>
                      <Film className="w-4 h-4 text-muted-foreground" />
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium truncate">{movie.movie_name}</div>
                    <div className="text-sm text-muted-foreground flex items-center gap-2">
                      {movie.year && <span>{movie.year}</span>}
                      {movie.rating > 0 && (
                        <>
                          <span>•</span>
                          <span>⭐ {movie.rating.toFixed(1)}</span>
                        </>
                      )}
                    </div>
                  </div>
                </button>
              </li>
            ))}
          </ul>
          {suggestionsLoading && (
            <div className="px-3 py-2 text-center text-sm text-muted-foreground">
              Searching...
            </div>
          )}
        </div>
      )}

      {/* Recent Searches Dropdown */}
      {showRecentSearches && (
        <div className="absolute top-full left-0 right-0 mt-2 py-2 bg-popover border border-border rounded-lg shadow-lg z-50 animate-fade-in">
          <div className="flex items-center justify-between px-3 pb-2 border-b border-border">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Recent Searches
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={clearSearches}
              className="h-6 px-2 text-xs text-muted-foreground hover:text-foreground"
            >
              Clear all
            </Button>
          </div>
          <ul className="py-1">
            {searches.map((search) => (
              <li key={search}>
                <button
                  onClick={() => {
                    setQuery(search);
                    handleSearch(search);
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2 hover:bg-secondary/50 transition-colors text-left group"
                >
                  <Clock className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                  <span className="flex-1 truncate">{search}</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeSearch(search);
                    }}
                    className="h-6 w-6 opacity-0 group-hover:opacity-100"
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
