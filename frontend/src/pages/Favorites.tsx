import { useState, useEffect } from 'react';
import { Heart } from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { MovieGrid } from '@/components/movies/MovieGrid';
import { useFavorites } from '@/hooks/useLocalStorage';
import { Movie } from '@/types/movie';
import { getMockMovieById } from '@/data/mockMovies';

export default function Favorites() {
  const { favorites } = useFavorites();
  const [movies, setMovies] = useState<Movie[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadFavorites = async () => {
      setIsLoading(true);
      await new Promise((r) => setTimeout(r, 200));
      const loaded = favorites.map(getMockMovieById).filter(Boolean) as Movie[];
      setMovies(loaded);
      setIsLoading(false);
    };
    loadFavorites();
  }, [favorites]);

  return (
    <Layout>
      <div className="pt-24 pb-8 px-4 md:px-8 lg:px-12">
        <div className="flex items-center gap-3 mb-8">
          <Heart className="w-8 h-8 text-primary" />
          <h1 className="text-3xl font-bold">My Favorites</h1>
        </div>
        {favorites.length === 0 && !isLoading ? (
          <div className="text-center py-20">
            <Heart className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
            <h2 className="text-xl font-semibold mb-2">No favorites yet</h2>
            <p className="text-muted-foreground">Movies you add to favorites will appear here.</p>
          </div>
        ) : (
          <MovieGrid movies={movies} isLoading={isLoading} />
        )}
      </div>
    </Layout>
  );
}
