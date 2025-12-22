import { useState } from 'react';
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
  Globe, 
  Mountain, 
  Shield 
} from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FadeIn, SlideUp } from '@/components/ui/page-transition';
import { GENRES } from '@/types/movie';
import { cn } from '@/lib/utils';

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

// Genre colors for visual variety
const GENRE_COLORS: Record<number, string> = {
  28: 'from-red-500/20 to-orange-500/20 border-red-200 dark:border-red-800',
  12: 'from-green-500/20 to-emerald-500/20 border-green-200 dark:border-green-800',
  16: 'from-purple-500/20 to-pink-500/20 border-purple-200 dark:border-purple-800',
  35: 'from-yellow-500/20 to-amber-500/20 border-yellow-200 dark:border-yellow-800',
  80: 'from-gray-500/20 to-slate-500/20 border-gray-200 dark:border-gray-800',
  99: 'from-blue-500/20 to-cyan-500/20 border-blue-200 dark:border-blue-800',
  18: 'from-rose-500/20 to-pink-500/20 border-rose-200 dark:border-rose-800',
  10751: 'from-green-500/20 to-teal-500/20 border-green-200 dark:border-green-800',
  14: 'from-violet-500/20 to-purple-500/20 border-violet-200 dark:border-violet-800',
  36: 'from-amber-500/20 to-orange-500/20 border-amber-200 dark:border-amber-800',
  27: 'from-red-600/20 to-black/20 border-red-300 dark:border-red-900',
  10402: 'from-indigo-500/20 to-blue-500/20 border-indigo-200 dark:border-indigo-800',
  9648: 'from-slate-500/20 to-gray-500/20 border-slate-200 dark:border-slate-800',
  10749: 'from-pink-500/20 to-rose-500/20 border-pink-200 dark:border-pink-800',
  878: 'from-cyan-500/20 to-blue-500/20 border-cyan-200 dark:border-cyan-800',
  10770: 'from-gray-500/20 to-slate-500/20 border-gray-200 dark:border-gray-800',
  53: 'from-orange-500/20 to-red-500/20 border-orange-200 dark:border-orange-800',
  10752: 'from-red-700/20 to-gray-600/20 border-red-300 dark:border-red-900',
  37: 'from-yellow-600/20 to-amber-600/20 border-yellow-300 dark:border-yellow-800',
};

export default function BrowseGenres() {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredGenres = GENRES.filter(genre =>
    genre.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Layout>
      <div className="pt-24 pb-8 px-4 md:px-8 lg:px-12">
        {/* Header Section */}
        <FadeIn show={true}>
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              Browse by Genre
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
              Discover movies by your favorite genres. From action-packed adventures to heartwarming dramas, 
              find exactly what you're in the mood for.
            </p>
            
            {/* Search Bar */}
            <div className="max-w-md mx-auto relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                placeholder="Search genres..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </FadeIn>

        {/* Genre Grid */}
        <SlideUp show={true} delay={100}>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {filteredGenres.map((genre, index) => {
              const Icon = GENRE_ICONS[genre.id] || Film;
              const colorClass = GENRE_COLORS[genre.id] || 'from-gray-500/20 to-slate-500/20 border-gray-200 dark:border-gray-800';
              
              return (
                <FadeIn key={genre.id} show={true} delay={index * 50}>
                  <Link to={`/browse/genre/${genre.id}`}>
                    <div className={cn(
                      'group relative overflow-hidden rounded-xl border bg-gradient-to-br p-6 transition-all duration-300 hover:scale-105 hover:shadow-lg',
                      colorClass
                    )}>
                      {/* Background Pattern */}
                      <div className="absolute inset-0 bg-grid-white/10 [mask-image:linear-gradient(0deg,white,rgba(255,255,255,0.6))]" />
                      
                      {/* Content */}
                      <div className="relative z-10 flex flex-col items-center text-center space-y-3">
                        <div className="p-3 rounded-full bg-background/80 backdrop-blur-sm group-hover:bg-background transition-colors">
                          <Icon className="w-6 h-6 text-foreground" />
                        </div>
                        <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">
                          {genre.name}
                        </h3>
                      </div>

                      {/* Hover Effect */}
                      <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    </div>
                  </Link>
                </FadeIn>
              );
            })}
          </div>
        </SlideUp>

        {/* No Results */}
        {filteredGenres.length === 0 && (
          <SlideUp show={true} delay={200}>
            <div className="text-center py-12">
              <div className="text-6xl mb-4">🔍</div>
              <h3 className="text-lg font-semibold mb-2">No genres found</h3>
              <p className="text-muted-foreground">
                Try adjusting your search term to find the genre you're looking for.
              </p>
            </div>
          </SlideUp>
        )}

        {/* Quick Actions */}
        <SlideUp show={true} delay={300}>
          <div className="mt-16 text-center">
            <h2 className="text-2xl font-bold mb-6">Not sure what to watch?</h2>
            <div className="flex flex-wrap justify-center gap-4">
              <Button asChild variant="outline" size="lg">
                <Link to="/discover">
                  <Sparkles className="w-4 h-4 mr-2" />
                  Random Discovery
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link to="/search">
                  <Search className="w-4 h-4 mr-2" />
                  Advanced Search
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link to="/movies">
                  <Globe className="w-4 h-4 mr-2" />
                  Browse All Movies
                </Link>
              </Button>
            </div>
          </div>
        </SlideUp>
      </div>
    </Layout>
  );
}