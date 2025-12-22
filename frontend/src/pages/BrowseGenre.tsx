import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  ArrowLeft, 
  Filter, 
  SlidersHorizontal, 
  Calendar, 
  Star, 
  TrendingUp,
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
import { Layout } from '@/components/layout/Layout';
import { MovieGrid } from '@/components/movies/MovieGrid';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { FadeIn, SlideUp } from '@/components/ui/page-transition';
import { GENRE_MAP } from '@/types/movie';
import { useMoviesByGenre } from '@/hooks/useMovies';
import { cn } from '@/lib/utils';

// Genre icons mapping (same as BrowseGenres)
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

// Genre colors (same as BrowseGenres)
const GENRE_COLORS: Record<number, string> = {
  28: 'from-red-500/20 to-orange-500/20',
  12: 'from-green-500/20 to-emerald-500/20',
  16: 'from-purple-500/20 to-pink-500/20',
  35: 'from-yellow-500/20 to-amber-500/20',
  80: 'from-gray-500/20 to-slate-500/20',
  99: 'from-blue-500/20 to-cyan-500/20',
  18: 'from-rose-500/20 to-pink-500/20',
  10751: 'from-green-500/20 to-teal-500/20',
  14: 'from-violet-500/20 to-purple-500/20',
  36: 'from-amber-500/20 to-orange-500/20',
  27: 'from-red-600/20 to-black/20',
  10402: 'from-indigo-500/20 to-blue-500/20',
  9648: 'from-slate-500/20 to-gray-500/20',
  10749: 'from-pink-500/20 to-rose-500/20',
  878: 'from-cyan-500/20 to-blue-500/20',
  10770: 'from-gray-500/20 to-slate-500/20',
  53: 'from-orange-500/20 to-red-500/20',
  10752: 'from-red-700/20 to-gray-600/20',
  37: 'from-yellow-600/20 to-amber-600/20',
};

export default function BrowseGenre() {
  const { id } = useParams<{ id: string }>();
  const genreId = parseInt(id || '0');
  const genreName = GENRE_MAP[genreId] || 'Unknown';
  const [sortBy, setSortBy] = useState<'popularity' | 'rating' | 'year'>('popularity');

  const { movies, loading, error, hasMore, fetchMore } = useMoviesByGenre(genreId);

  const Icon = GENRE_ICONS[genreId] || Film;
  const colorClass = GENRE_COLORS[genreId] || 'from-gray-500/20 to-slate-500/20';

  return (
    <Layout>
      <div className="pt-24 pb-8">
        {/* Hero Header */}
        <FadeIn show={true}>
          <div className={cn(
            'relative overflow-hidden bg-gradient-to-br mb-8',
            colorClass
          )}>
            <div className="absolute inset-0 bg-grid-white/10 [mask-image:linear-gradient(0deg,white,rgba(255,255,255,0.6))]" />
            <div className="relative z-10 px-4 md:px-8 lg:px-12 py-12">
              <Button variant="ghost" size="sm" asChild className="mb-6">
                <Link to="/browse/genres">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Genres
                </Link>
              </Button>
              
              <div className="flex items-center gap-4 mb-4">
                <div className="p-4 rounded-full bg-background/80 backdrop-blur-sm">
                  <Icon className="w-8 h-8 text-foreground" />
                </div>
                <div>
                  <h1 className="text-4xl md:text-5xl font-bold text-foreground">
                    {genreName}
                  </h1>
                  <p className="text-lg text-muted-foreground mt-2">
                    Discover the best {genreName.toLowerCase()} movies
                  </p>
                </div>
              </div>

              {/* Stats */}
              <div className="flex flex-wrap gap-4 mt-6">
                <Badge variant="secondary" className="bg-background/80 backdrop-blur-sm">
                  <Film className="w-3 h-3 mr-1" />
                  {movies.length} movies loaded
                </Badge>
                {movies.length > 0 && (
                  <Badge variant="secondary" className="bg-background/80 backdrop-blur-sm">
                    <Star className="w-3 h-3 mr-1" />
                    Avg Rating: {(movies.reduce((acc, movie) => acc + movie.rating, 0) / movies.length).toFixed(1)}
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </FadeIn>

        {/* Controls */}
        <SlideUp show={true} delay={100}>
          <div className="px-4 md:px-8 lg:px-12 mb-8">
            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Filter className="w-4 h-4" />
                <span>Sort and filter results</span>
              </div>
              
              <div className="flex flex-wrap gap-3">
                <Select value={sortBy} onValueChange={(value: any) => setSortBy(value)}>
                  <SelectTrigger className="w-[180px]">
                    <SlidersHorizontal className="w-4 h-4 mr-2" />
                    <SelectValue placeholder="Sort by" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="popularity">
                      <div className="flex items-center">
                        <TrendingUp className="w-4 h-4 mr-2" />
                        Most Popular
                      </div>
                    </SelectItem>
                    <SelectItem value="rating">
                      <div className="flex items-center">
                        <Star className="w-4 h-4 mr-2" />
                        Highest Rated
                      </div>
                    </SelectItem>
                    <SelectItem value="year">
                      <div className="flex items-center">
                        <Calendar className="w-4 h-4 mr-2" />
                        Newest First
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>

                <Button variant="outline" size="sm">
                  <Filter className="w-4 h-4 mr-2" />
                  More Filters
                </Button>
              </div>
            </div>
          </div>
        </SlideUp>

        {/* Movie Grid */}
        <SlideUp show={true} delay={200}>
          <div className="px-4 md:px-8 lg:px-12">
            <MovieGrid 
              movies={movies} 
              loading={loading} 
              hasMore={hasMore}
              onLoadMore={fetchMore}
              error={error}
              emptyMessage={`No ${genreName.toLowerCase()} movies found. Try adjusting your filters or check back later.`}
              cardSize="md"
            />
          </div>
        </SlideUp>

        {/* Related Genres */}
        {movies.length > 0 && (
          <SlideUp show={true} delay={300}>
            <div className="px-4 md:px-8 lg:px-12 mt-16">
              <h2 className="text-2xl font-bold mb-6">Explore Related Genres</h2>
              <div className="flex flex-wrap gap-3">
                {Object.entries(GENRE_MAP)
                  .filter(([id]) => parseInt(id) !== genreId)
                  .slice(0, 6)
                  .map(([id, name]) => {
                    const relatedIcon = GENRE_ICONS[parseInt(id)] || Film;
                    return (
                      <Link key={id} to={`/browse/genre/${id}`}>
                        <Button variant="outline" size="sm" className="gap-2">
                          {relatedIcon && <relatedIcon className="w-4 h-4" />}
                          {name}
                        </Button>
                      </Link>
                    );
                  })}
              </div>
            </div>
          </SlideUp>
        )}
      </div>
    </Layout>
  );
}
