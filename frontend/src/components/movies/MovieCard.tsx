import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, Star, Info } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Movie, getGenreNames, formatRating, getRatingClass } from '@/types/movie';
import { getPosterUrl } from '@/config/api';
import { useFavorites } from '@/hooks/useLocalStorage';
import { parseGenreIds, hasGenres } from '@/utils/genreUtils';

interface MovieCardProps {
  movie: Movie;
  className?: string;
  showOverlay?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function MovieCard({ movie, className, showOverlay = true, size = 'md' }: MovieCardProps) {
  const [imageError, setImageError] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const { isFavorite, toggleFavorite } = useFavorites();
  const navigate = useNavigate();

  const sizeClasses = {
    sm: 'w-32',
    md: 'w-40 md:w-48',
    lg: 'w-48 md:w-56',
  };

  // Enhanced poster URL handling with multiple fallbacks
  const getPosterUrlWithFallbacks = (movie: Movie) => {
    // Try poster_url first
    if (movie.poster_url && movie.poster_url.trim() !== '') {
      return getPosterUrl(movie.poster_url);
    }
    
    // Try poster_url_hd
    if (movie.poster_url_hd && movie.poster_url_hd.trim() !== '') {
      return getPosterUrl(movie.poster_url_hd);
    }
    
    // If no poster available, return a nice placeholder
    return `https://via.placeholder.com/500x750/374151/9CA3AF?text=${encodeURIComponent(movie.movie_name || 'No Poster')}`;
  };

  const finalPosterUrl = imageError 
    ? 'https://via.placeholder.com/500x750/ef4444/ffffff?text=Error+Loading'
    : getPosterUrlWithFallbacks(movie);

  // Debug logging (remove in production)
  if (process.env.NODE_ENV === 'development') {
    console.log(`MovieCard Debug - ${movie.movie_name}:`, {
      poster_url: movie.poster_url,
      poster_url_hd: movie.poster_url_hd,
      finalPosterUrl: finalPosterUrl,
      imageError,
      hasValidUrl: !!(movie.poster_url || movie.poster_url_hd)
    });
  }

  return (
    <div
      className={cn(
        'movie-card group flex-shrink-0 relative', 
        sizeClasses[size], 
        className,
        // Add z-index on hover to make sure only this card pops above others
        isHovered && 'z-50'
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Link to={`/movie/${movie._id}`} className="block">
        {/* Poster Image */}
        <div className={cn(
          'relative aspect-poster overflow-hidden rounded-md bg-muted transition-transform duration-300',
          // Add scale and shadow on hover for individual card pop effect
          isHovered && 'scale-110 shadow-2xl'
        )}>
          <img
            src={finalPosterUrl}
            alt={movie.movie_name}
            className="h-full w-full object-cover transition-transform duration-300"
            onError={(e) => {
              console.error(`Image failed to load for ${movie.movie_name}:`, finalPosterUrl);
              setImageError(true);
            }}
            onLoad={() => {
              if (process.env.NODE_ENV === 'development') {
                console.log(`Image loaded successfully for ${movie.movie_name}:`, finalPosterUrl);
              }
            }}
            loading="lazy"
          />

          {/* Rating Badge */}
          <div className={cn(
            'absolute top-2 right-2 px-2 py-0.5 rounded text-xs font-bold border',
            getRatingClass(movie.rating)
          )}>
            <Star className="inline w-3 h-3 mr-0.5 -mt-0.5" />
            {formatRating(movie.rating)}
          </div>

          {/* Hover Overlay */}
          {showOverlay && (
            <div className={cn(
              'movie-card-overlay flex flex-col justify-end p-3',
              isHovered ? 'opacity-100' : 'opacity-0'
            )}>
              {/* Action Buttons */}
              <div className="flex gap-2 mb-2">
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    toggleFavorite(movie._id);
                  }}
                  className={cn(
                    'p-2 rounded-full transition-colors',
                    isFavorite(movie._id) 
                      ? 'bg-primary text-primary-foreground' 
                      : 'bg-white/20 hover:bg-white/30 text-white'
                  )}
                  aria-label={isFavorite(movie._id) ? 'Remove from favorites' : 'Add to favorites'}
                >
                  <Heart className={cn('w-4 h-4', isFavorite(movie._id) && 'fill-current')} />
                </button>
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    navigate(`/movie/${movie._id}`);
                  }}
                  className="p-2 rounded-full bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
                  aria-label="View details"
                >
                  <Info className="w-4 h-4" />
                </button>
              </div>

              {/* Movie Info */}
              <h3 className="font-semibold text-white text-sm line-clamp-2 mb-1">
                {movie.movie_name}
              </h3>
              <div className="flex items-center gap-2 text-xs text-white/70">
                <span>{movie.year}</span>
                {hasGenres(movie.genre_ids) && (
                  <>
                    <span>•</span>
                    <span className="line-clamp-1">
                      {getGenreNames(parseGenreIds(movie.genre_ids).slice(0, 2)).join(', ')}
                    </span>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </Link>

      {/* Title below card (always visible) */}
      <div className="mt-2 px-1">
        <h3 className="font-medium text-sm text-foreground line-clamp-1">
          {movie.movie_name}
        </h3>
        <p className="text-xs text-muted-foreground">{movie.year}</p>
      </div>
    </div>
  );
}

// Skeleton loader for MovieCard
export function MovieCardSkeleton({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const sizeClasses = {
    sm: 'w-32',
    md: 'w-40 md:w-48',
    lg: 'w-48 md:w-56',
  };

  return (
    <div className={cn('flex-shrink-0', sizeClasses[size])}>
      <div className="aspect-poster rounded-md skeleton" />
      <div className="mt-2 space-y-1.5 px-1">
        <div className="h-4 w-3/4 rounded skeleton" />
        <div className="h-3 w-1/2 rounded skeleton" />
      </div>
    </div>
  );
}
