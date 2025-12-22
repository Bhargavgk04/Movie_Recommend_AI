import { Movie } from '@/types/movie';
import { MovieCard, MovieCardSkeleton } from './MovieCard';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { useInfiniteScroll } from '@/hooks/useInfiniteScroll';
import { cn } from '@/lib/utils';

interface MovieGridProps {
  movies: Movie[];
  loading?: boolean;
  isLoading?: boolean; // Backward compatibility
  hasMore?: boolean;
  onLoadMore?: () => Promise<void>;
  error?: string | null;
  className?: string;
  cardSize?: 'sm' | 'md' | 'lg';
  emptyMessage?: string;
  columns?: {
    sm?: number;
    md?: number;
    lg?: number;
    xl?: number;
  };
}

export function MovieGrid({
  movies,
  loading,
  isLoading, // Backward compatibility
  hasMore = false,
  onLoadMore,
  error,
  className,
  cardSize = 'md',
  emptyMessage = 'No movies found',
  columns = { sm: 2, md: 3, lg: 4, xl: 5 }
}: MovieGridProps) {
  const actualLoading = loading || isLoading || false;
  const { isFetching, lastElementRef } = useInfiniteScroll(
    onLoadMore || (async () => {}), 
    hasMore && !!onLoadMore
  );

  const gridCols = {
    [`grid-cols-${columns.sm || 2}`]: true,
    [`md:grid-cols-${columns.md || 3}`]: true,
    [`lg:grid-cols-${columns.lg || 4}`]: true,
    [`xl:grid-cols-${columns.xl || 5}`]: true,
  };

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="text-destructive mb-2">⚠️ Error loading movies</div>
        <p className="text-muted-foreground">{error}</p>
      </div>
    );
  }

  return (
    <div className={cn('space-y-6', className)}>
      {/* Movie Grid */}
      <div className={cn('grid gap-4', gridCols)}>
        {movies.map((movie, index) => (
          <div
            key={movie._id}
            ref={index === movies.length - 1 && onLoadMore ? lastElementRef : null}
          >
            <MovieCard movie={movie} size={cardSize} />
          </div>
        ))}
        
        {/* Loading skeletons */}
        {(actualLoading || isFetching) && (
          <>
            {Array.from({ length: 10 }).map((_, i) => (
              <MovieCardSkeleton key={`skeleton-${i}`} size={cardSize} />
            ))}
          </>
        )}
      </div>

      {/* Loading indicator */}
      {(actualLoading || isFetching) && movies.length > 0 && (
        <div className="flex justify-center py-8">
          <LoadingSpinner size="lg" />
        </div>
      )}

      {/* No more results */}
      {!hasMore && movies.length > 0 && onLoadMore && (
        <div className="text-center py-8 text-muted-foreground">
          <p>You've reached the end! No more movies to load.</p>
        </div>
      )}

      {/* No results */}
      {!actualLoading && movies.length === 0 && (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">🎬</div>
          <h3 className="text-lg font-semibold mb-2">No movies found</h3>
          <p className="text-muted-foreground">
            {emptyMessage}
          </p>
        </div>
      )}
    </div>
  );
}