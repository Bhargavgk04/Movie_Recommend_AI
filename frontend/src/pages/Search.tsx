import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search as SearchIcon } from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { SearchBar } from '@/components/movies/SearchBar';
import { FilterPanel } from '@/components/movies/FilterPanel';
import { MovieGrid } from '@/components/movies/MovieGrid';
import { Button } from '@/components/ui/button';
import { Movie, SearchFilters } from '@/types/movie';
import { useSearchMovies, useBrowseMovies } from '@/hooks/useMovies';

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [currentFilters, setCurrentFilters] = useState<SearchFilters>({});
  const [hasInitialized, setHasInitialized] = useState(false);

  // Parse filters from URL
  const getFiltersFromUrl = useCallback((): SearchFilters => {
    return {
      query: searchParams.get('q') || undefined,
      genres: searchParams.get('genres')?.split(',').map(Number).filter(Boolean) || undefined,
      yearFrom: searchParams.get('yearFrom') ? parseInt(searchParams.get('yearFrom')!) : undefined,
      yearTo: searchParams.get('yearTo') ? parseInt(searchParams.get('yearTo')!) : undefined,
      ratingMin: searchParams.get('ratingMin') ? parseFloat(searchParams.get('ratingMin')!) : undefined,
      language: searchParams.get('language') || undefined,
      sortBy: (searchParams.get('sortBy') as SearchFilters['sortBy']) || 'popularity',
      sortOrder: (searchParams.get('sortOrder') as SearchFilters['sortOrder']) || 'desc',
    };
  }, [searchParams]);

  // Use search hook for query-based searches
  const searchHook = useSearchMovies(currentFilters, { autoFetch: false });
  
  // Use browse hook for non-query searches
  const browseHook = useBrowseMovies(
    {
      genre: currentFilters.genres?.[0],
      year: currentFilters.yearFrom,
      language: currentFilters.language,
    },
    currentFilters.sortBy || 'popularity',
    currentFilters.sortOrder || 'desc',
    { autoFetch: false }
  );

  // Choose which hook to use based on whether there's a search query
  const activeHook = currentFilters.query ? searchHook : browseHook;

  // Sync URL with filters
  const updateUrl = useCallback((newFilters: SearchFilters) => {
    const params = new URLSearchParams();
    
    if (newFilters.query) params.set('q', newFilters.query);
    if (newFilters.genres?.length) params.set('genres', newFilters.genres.join(','));
    if (newFilters.yearFrom) params.set('yearFrom', newFilters.yearFrom.toString());
    if (newFilters.yearTo) params.set('yearTo', newFilters.yearTo.toString());
    if (newFilters.ratingMin) params.set('ratingMin', newFilters.ratingMin.toString());
    if (newFilters.language) params.set('language', newFilters.language);
    if (newFilters.sortBy && newFilters.sortBy !== 'popularity') params.set('sortBy', newFilters.sortBy);
    if (newFilters.sortOrder && newFilters.sortOrder !== 'desc') params.set('sortOrder', newFilters.sortOrder);

    setSearchParams(params);
  }, [setSearchParams]);

  // Handle filter changes
  const handleFiltersChange = useCallback((newFilters: SearchFilters) => {
    setCurrentFilters(newFilters);
    updateUrl(newFilters);
    
    // Reset and fetch with new filters
    if (newFilters.query) {
      searchHook.reset();
      // Trigger search with new filters - this will be handled by useEffect
    } else {
      browseHook.reset();
      // Trigger browse with new filters - this will be handled by useEffect
    }
  }, [updateUrl, searchHook, browseHook]);

  // Handle search from search bar
  const handleSearch = useCallback((query: string) => {
    const newFilters = { ...currentFilters, query };
    handleFiltersChange(newFilters);
  }, [currentFilters, handleFiltersChange]);

  // Initialize filters from URL on mount
  useEffect(() => {
    if (!hasInitialized) {
      const urlFilters = getFiltersFromUrl();
      setCurrentFilters(urlFilters);
      setHasInitialized(true);
    }
  }, [getFiltersFromUrl, hasInitialized]);

  // Trigger search/browse when filters change
  useEffect(() => {
    if (hasInitialized && currentFilters) {
      if (currentFilters.query) {
        searchHook.refresh();
      } else {
        browseHook.refresh();
      }
    }
  }, [currentFilters, hasInitialized]);

  return (
    <Layout>
      <div className="pt-24 pb-8 px-4 md:px-8 lg:px-12">
        {/* Header */}
        <div className="max-w-4xl mx-auto text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-4">Search Movies</h1>
          <p className="text-muted-foreground mb-6">
            Explore our vast collection of movies from the database
          </p>
          <SearchBar
            className="max-w-xl mx-auto"
            placeholder="Search by title, actor, or keyword..."
            autoFocus
            defaultValue={currentFilters.query}
            onSearch={handleSearch}
            showDropdown={false}
          />
        </div>

        {/* Filters */}
        <FilterPanel
          filters={currentFilters}
          onFiltersChange={handleFiltersChange}
          className="mb-8"
        />

        {/* Results */}
        <div className="mb-4 flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            {hasInitialized && !activeHook.loading && (
              <>
                {activeHook.totalCount.toLocaleString()} {activeHook.totalCount === 1 ? 'movie' : 'movies'} found
                {currentFilters.query && (
                  <> for "<span className="text-foreground">{currentFilters.query}</span>"</>
                )}
              </>
            )}
          </p>
          {activeHook.totalCount > 0 && (
            <p className="text-xs text-muted-foreground">
              Showing {activeHook.movies.length} of {activeHook.totalCount.toLocaleString()}
            </p>
          )}
        </div>

        <MovieGrid
          movies={activeHook.movies}
          loading={activeHook.loading}
          hasMore={activeHook.hasMore}
          onLoadMore={activeHook.fetchMore}
          error={activeHook.error}
        />
      </div>
    </Layout>
  );
}
