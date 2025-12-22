import { useRef, useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Movie } from '@/types/movie';
import { MovieCard, MovieCardSkeleton } from './MovieCard';
import { Button } from '@/components/ui/button';

interface MovieCarouselProps {
  title: string;
  movies: Movie[];
  isLoading?: boolean;
  className?: string;
  seeAllLink?: string;
  cardSize?: 'sm' | 'md' | 'lg';
}

export function MovieCarousel({
  title,
  movies,
  isLoading = false,
  className,
  seeAllLink,
  cardSize = 'md',
}: MovieCarouselProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  // Ensure movies is always an array
  const safeMovies = Array.isArray(movies) ? movies : [];

  const checkScrollButtons = () => {
    if (!scrollRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
    setCanScrollLeft(scrollLeft > 0);
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
  };

  const scroll = (direction: 'left' | 'right') => {
    if (!scrollRef.current) return;
    const scrollAmount = scrollRef.current.clientWidth * 0.8;
    scrollRef.current.scrollBy({
      left: direction === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth',
    });
  };

  // Update scroll buttons when movies change
  useEffect(() => {
    if (safeMovies.length > 0) {
      setTimeout(checkScrollButtons, 100);
    }
  }, [safeMovies.length]);

  // Don't render anything if loading and no movies
  if (isLoading && safeMovies.length === 0) {
    return (
      <div className={cn('relative group', className)}>
        {/* Header */}
        <div className="flex items-center justify-between mb-4 px-4 md:px-8 lg:px-12">
          <h2 className="text-xl md:text-2xl font-bold text-foreground">{title}</h2>
          {seeAllLink && (
            <a
              href={seeAllLink}
              className="text-sm text-muted-foreground hover:text-primary transition-colors"
            >
              See all →
            </a>
          )}
        </div>

        {/* Loading Skeletons */}
        <div className="flex gap-3 overflow-hidden px-4 md:px-8 lg:px-12 pb-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <MovieCardSkeleton key={i} size={cardSize} />
          ))}
        </div>
      </div>
    );
  }

  // Don't render if no movies and not loading
  if (!isLoading && safeMovies.length === 0) {
    return null;
  }

  return (
    <div className={cn('relative', className)}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4 px-4 md:px-8 lg:px-12">
        <h2 className="text-xl md:text-2xl font-bold text-foreground">{title}</h2>
        {seeAllLink && (
          <a
            href={seeAllLink}
            className="text-sm text-muted-foreground hover:text-primary transition-colors"
          >
            See all →
          </a>
        )}
      </div>

      {/* Carousel Container */}
      <div className="relative group">
        {/* Left Arrow */}
        {canScrollLeft && (
          <Button
            variant="ghost"
            size="icon"
            onClick={() => scroll('left')}
            className={cn(
              'absolute left-0 top-1/2 -translate-y-1/2 z-20 h-full w-12',
              'bg-gradient-to-r from-background to-transparent',
              'opacity-0 group-hover:opacity-100 transition-opacity',
              'hover:bg-gradient-to-r hover:from-background/90 hover:to-transparent'
            )}
            aria-label="Scroll left"
          >
            <ChevronLeft className="h-8 w-8" />
          </Button>
        )}

        {/* Scrollable Content */}
        <div
          ref={scrollRef}
          onScroll={checkScrollButtons}
          className="flex gap-3 overflow-x-auto hide-scrollbar px-4 md:px-8 lg:px-12 pb-4"
        >
          {safeMovies.map((movie) => (
            <MovieCard key={movie._id} movie={movie} size={cardSize} />
          ))}
        </div>

        {/* Right Arrow */}
        {canScrollRight && (
          <Button
            variant="ghost"
            size="icon"
            onClick={() => scroll('right')}
            className={cn(
              'absolute right-0 top-1/2 -translate-y-1/2 z-20 h-full w-12',
              'bg-gradient-to-l from-background to-transparent',
              'opacity-0 group-hover:opacity-100 transition-opacity',
              'hover:bg-gradient-to-l hover:from-background/90 hover:to-transparent'
            )}
            aria-label="Scroll right"
          >
            <ChevronRight className="h-8 w-8" />
          </Button>
        )}
      </div>
    </div>
  );
}
