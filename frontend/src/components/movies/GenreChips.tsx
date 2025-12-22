import { Link } from 'react-router-dom';
import { 
  Film, 
  Zap, 
  Heart, 
  Laugh, 
  Sword, 
  Sparkles, 
  Camera, 
  Users, 
  Rocket, 
  Clock, 
  Skull, 
  Music, 
  Search, 
  Crown, 
  Mountain, 
  Shield 
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { GENRES, Genre } from '@/types/movie';

// Genre icons mapping
const GENRE_ICONS: Record<number, React.ComponentType<any>> = {
  28: Zap,        // Action
  12: Mountain,   // Adventure
  16: Sparkles,   // Animation
  35: Laugh,      // Comedy
  80: Shield,     // Crime
  99: Camera,     // Documentary
  18: Heart,      // Drama
  10751: Users,   // Family
  14: Sparkles,   // Fantasy
  36: Clock,      // History
  27: Skull,      // Horror
  10402: Music,   // Music
  9648: Search,   // Mystery
  10749: Heart,   // Romance
  878: Rocket,    // Science Fiction
  10770: Film,    // TV Movie
  53: Zap,        // Thriller
  10752: Sword,   // War
  37: Crown,      // Western
};

interface GenreChipsProps {
  selectedGenres?: number[];
  onGenreClick?: (genreId: number) => void;
  className?: string;
  linkMode?: boolean;
  size?: 'sm' | 'md';
  showIcons?: boolean;
  limit?: number;
}

export function GenreChips({
  selectedGenres = [],
  onGenreClick,
  className,
  linkMode = false,
  size = 'md',
  showIcons = true,
  limit,
}: GenreChipsProps) {
  const sizeClasses = {
    sm: 'px-2.5 py-1 text-xs gap-1',
    md: 'px-3 py-1.5 text-sm gap-1.5',
  };

  const iconSizes = {
    sm: 'w-3 h-3',
    md: 'w-4 h-4',
  };

  const displayGenres = limit ? GENRES.slice(0, limit) : GENRES;

  return (
    <div className={cn('flex flex-wrap gap-2', className)}>
      {displayGenres.map((genre) => {
        const isSelected = selectedGenres.includes(genre.id);
        const Icon = showIcons ? GENRE_ICONS[genre.id] || Film : null;
        
        const chipClasses = cn(
          'rounded-full font-medium transition-all duration-200 flex items-center',
          sizeClasses[size],
          isSelected
            ? 'bg-primary text-primary-foreground shadow-md'
            : 'bg-secondary text-secondary-foreground hover:bg-secondary/80 hover:shadow-sm'
        );

        if (linkMode) {
          return (
            <Link
              key={genre.id}
              to={`/browse/genre/${genre.id}`}
              className={chipClasses}
            >
              {Icon && <Icon className={iconSizes[size]} />}
              {genre.name}
            </Link>
          );
        }

        return (
          <button
            key={genre.id}
            onClick={() => onGenreClick?.(genre.id)}
            className={chipClasses}
          >
            {Icon && <Icon className={iconSizes[size]} />}
            {genre.name}
          </button>
        );
      })}
    </div>
  );
}

// Single genre badge component
interface GenreBadgeProps {
  genre: Genre | number;
  className?: string;
  size?: 'sm' | 'md';
  showIcon?: boolean;
}

export function GenreBadge({ genre, className, size = 'sm', showIcon = false }: GenreBadgeProps) {
  const genreData = typeof genre === 'number' 
    ? GENRES.find(g => g.id === genre) 
    : genre;

  if (!genreData) return null;

  const Icon = showIcon ? GENRE_ICONS[genreData.id] || Film : null;

  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs gap-1',
    md: 'px-2.5 py-1 text-sm gap-1.5',
  };

  const iconSizes = {
    sm: 'w-3 h-3',
    md: 'w-4 h-4',
  };

  return (
    <span className={cn(
      'rounded-full bg-secondary/80 text-secondary-foreground flex items-center',
      sizeClasses[size],
      className
    )}>
      {Icon && <Icon className={iconSizes[size]} />}
      {genreData.name}
    </span>
  );
}
