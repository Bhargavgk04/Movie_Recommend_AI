import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Play, Info, Star, Heart, Globe, MapPin, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Movie, getGenreNames, formatRating, getRatingClass } from '@/types/movie';
import { getBackdropUrl } from '@/config/api';
import { Button } from '@/components/ui/button';
import { useFavorites } from '@/hooks/useLocalStorage';
import { useRegion } from '@/contexts/RegionContext';

interface HeroBannerProps {
  movie: Movie;
  className?: string;
  reason?: string;
}

export function HeroBanner({ movie, className, reason }: HeroBannerProps) {
  const [imageError, setImageError] = useState(false);
  const { isFavorite, toggleFavorite } = useFavorites();
  const { region } = useRegion();

  const backdropUrl = imageError
    ? '/placeholder.svg'
    : getBackdropUrl(movie.backdrop_url, 'original');

  // Get region-specific badge
  const getRegionBadge = () => {
    if (region === 'indian') {
      return (
        <div className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-semibold mb-2 bg-orange-500/20 text-orange-300 border border-orange-500/30">
          <MapPin className="w-4 h-4" />
          Indian Cinema
        </div>
      );
    }
    if (region === 'foreign') {
      return (
        <div className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-semibold mb-2 bg-blue-500/20 text-blue-300 border border-blue-500/30">
          <Globe className="w-4 h-4" />
          Foreign Cinema
        </div>
      );
    }
    return null;
  };

  return (
    <div className={cn('relative h-[70vh] md:h-[80vh] w-full overflow-hidden', className)}>
      {/* Background Image */}
      <div className="absolute inset-0">
        <img
          src={backdropUrl}
          alt={movie.movie_name}
          className="h-full w-full object-cover"
          onError={() => setImageError(true)}
        />
        {/* Gradient Overlays */}
        <div className="hero-gradient absolute inset-0" />
        <div className="hero-gradient-bottom absolute inset-0" />
      </div>

      {/* Content */}
      <div className="relative h-full flex items-end pb-20 md:pb-32">
        <div className="container px-4 md:px-8 lg:px-12 max-w-4xl">
          {/* Region Badge */}
          {getRegionBadge()}

          {/* Rating Badge */}
          <div className={cn(
            'inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-semibold mb-4 border',
            getRatingClass(movie.rating)
          )}>
            <Star className="w-4 h-4" />
            {formatRating(movie.rating)}
          </div>

          {/* Title */}
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-4 drop-shadow-lg">
            {movie.movie_name}
          </h1>

          {/* Meta Info */}
          <div className="flex flex-wrap items-center gap-3 text-white/80 text-sm md:text-base mb-4">
            <span className="font-medium">{movie.year}</span>
            <span className="w-1 h-1 bg-white/50 rounded-full" />
            <span>{getGenreNames(movie.genre_ids).join(' • ')}</span>
            {movie.original_language && (
              <>
                <span className="w-1 h-1 bg-white/50 rounded-full" />
                <span className="uppercase">{movie.original_language}</span>
              </>
            )}
          </div>

          {/* Overview */}
          <p className="text-white/90 text-base md:text-lg max-w-2xl mb-6 line-clamp-3 leading-relaxed">
            {movie.overview || 'No description available.'}
          </p>

          {/* AI-Generated Reason (Grok) */}
          {reason && (
            <div className="flex items-start gap-3 p-4 rounded-xl bg-primary/15 border border-primary/25 mb-8 max-w-2xl backdrop-blur-sm animate-in fade-in slide-in-from-left-4 duration-700">
              <Sparkles className="w-5 h-5 text-primary shrink-0 mt-0.5" />
              <div className="space-y-1">
                <span className="text-[10px] uppercase tracking-widest font-bold text-primary opacity-80">AI Suggestion</span>
                <p className="text-sm md:text-base text-white font-medium italic leading-snug">
                  "{reason}"
                </p>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-3">
            <Button
              asChild
              size="lg"
              className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold"
            >
              <Link to={`/movie/${movie._id}`}>
                <Info className="w-5 h-5 mr-2" />
                More Info
              </Link>
            </Button>
            <Button
              size="lg"
              variant="secondary"
              onClick={() => toggleFavorite(movie._id)}
              className={cn(
                'font-semibold',
                isFavorite(movie._id) && 'bg-primary text-primary-foreground hover:bg-primary/90'
              )}
            >
              <Heart className={cn('w-5 h-5 mr-2', isFavorite(movie._id) && 'fill-current')} />
              {isFavorite(movie._id) ? 'In Favorites' : 'Add to Favorites'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function HeroBannerSkeleton() {
  return (
    <div className="relative h-[70vh] md:h-[80vh] w-full overflow-hidden bg-muted">
      <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent" />
      <div className="relative h-full flex items-end pb-20 md:pb-32">
        <div className="container px-4 md:px-8 lg:px-12 max-w-4xl space-y-4">
          <div className="h-8 w-24 rounded-full skeleton" />
          <div className="h-14 w-3/4 rounded skeleton" />
          <div className="h-6 w-1/2 rounded skeleton" />
          <div className="h-20 w-full max-w-2xl rounded skeleton" />
          <div className="flex gap-3">
            <div className="h-12 w-32 rounded skeleton" />
            <div className="h-12 w-40 rounded skeleton" />
          </div>
        </div>
      </div>
    </div>
  );
}
