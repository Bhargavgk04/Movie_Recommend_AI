import { useState, useEffect } from 'react';
import { Layout } from '@/components/layout/Layout';
import { MovieGrid } from '@/components/movies/MovieGrid';
import { FilterPanel } from '@/components/movies/FilterPanel';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { SearchFilters } from '@/types/movie';
import { useBrowseMovies } from '@/hooks/useMovies';
import { Database, Filter, SortAsc, SortDesc } from 'lucide-react';

export default function AllMovies() {
  const [filters, setFilters] = useState<SearchFilters>({
    sortBy: 'popularity',
    sortOrder: 'desc'
  });
  const [showFilters, setShowFilters] = useState(false);

  const { 
    movies, 
    loading, 
    error, 
    hasMore, 
    totalCount, 
    fetchMore, 
    refresh 
  } = useBrowseMovies(
    {
      genre: filters.genres?.[0],
      year: filters.yearFrom,
      language: filters.language,
    },
    filters.sortBy || 'popularity',
    filters.sortOrder || 'desc',
    { limit: 50 } // Load more movies per page for better performance
  );

  const handleFiltersChange = (newFilters: SearchFilters) => {
    setFilters(newFilters);
  };

  const handleSortChange = (sortBy: string) => {
    const newFilters = { ...filters, sortBy: sortBy as SearchFilters['sortBy'] };
    setFilters(newFilters);
  };

  const handleSortOrderChange = (sortOrder: string) => {
    const newFilters = { ...filters, sortOrder: sortOrder as SearchFilters['sortOrder'] };
    setFilters(newFilters);
  };

  return (
    <Layout>
      <div className="pt-24 pb-8 px-4 md:px-8 lg:px-12">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
          <div className="mb-4 md:mb-0">
            <div className="flex items-center gap-2 mb-2">
              <Database className="w-6 h-6 text-primary" />
              <h1 className="text-3xl md:text-4xl font-bold">All Movies</h1>
            </div>
            <p className="text-muted-foreground">
              Browse the complete database of {totalCount.toLocaleString()} movies
            </p>
          </div>

          {/* Quick Sort Controls */}
          <div className="flex items-center gap-2">
            <Select value={filters.sortBy} onValueChange={handleSortChange}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="popularity">Popularity</SelectItem>
                <SelectItem value="rating">Rating</SelectItem>
                <SelectItem value="year">Year</SelectItem>
                <SelectItem value="movie_name">Title</SelectItem>
              </SelectContent>
            </Select>

            <Button
              variant="outline"
              size="sm"
              onClick={() => handleSortOrderChange(filters.sortOrder === 'desc' ? 'asc' : 'desc')}
            >
              {filters.sortOrder === 'desc' ? (
                <SortDesc className="w-4 h-4" />
              ) : (
                <SortAsc className="w-4 h-4" />
              )}
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowFilters(!showFilters)}
            >
              <Filter className="w-4 h-4 mr-2" />
              Filters
            </Button>
          </div>
        </div>

        {/* Advanced Filters */}
        {showFilters && (
          <div className="mb-8">
            <FilterPanel
              filters={filters}
              onFiltersChange={handleFiltersChange}
              showSearch={false}
            />
          </div>
        )}

        {/* Stats */}
        <div className="mb-6 flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            {loading ? 'Loading...' : `Showing ${movies.length} of ${totalCount.toLocaleString()} movies`}
          </p>
          {error && (
            <div className="text-sm text-destructive">
              Error: {error}
            </div>
          )}
        </div>

        {/* Movie Grid */}
        <MovieGrid
          movies={movies}
          loading={loading}
          hasMore={hasMore}
          onLoadMore={fetchMore}
          error={error}
          emptyMessage="No movies match your current filters"
          columns={{ sm: 2, md: 4, lg: 5, xl: 6 }}
          cardSize="sm"
        />
      </div>
    </Layout>
  );
}