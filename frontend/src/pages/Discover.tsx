import { useState, useCallback } from 'react';
import { Shuffle, Sparkles } from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { MovieGrid } from '@/components/movies/MovieGrid';
import { GenreChips } from '@/components/movies/GenreChips';
import { Button } from '@/components/ui/button';
import { Movie } from '@/types/movie';
import { movieApi } from '@/services/movieApi';

export default function Discover() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [selectedGenres, setSelectedGenres] = useState<number[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const discover = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const results = await movieApi.getRandomMovies(20, {
        genres: selectedGenres.length > 0 ? selectedGenres : undefined,
        ratingMin: 5.0,
      });
      
      setMovies(results);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to discover movies');
    } finally {
      setIsLoading(false);
    }
  }, [selectedGenres]);

  const toggleGenre = (id: number) => {
    setSelectedGenres((prev) =>
      prev.includes(id) ? prev.filter((g) => g !== id) : [...prev, id]
    );
  };

  return (
    <Layout>
      <div className="pt-24 pb-8 px-4 md:px-8 lg:px-12">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <Sparkles className="w-12 h-12 text-primary mx-auto mb-4" />
          <h1 className="text-3xl font-bold mb-2">Random Discovery</h1>
          <p className="text-muted-foreground mb-6">
            Select genres and let us surprise you with random picks from the database!
          </p>
          <GenreChips selectedGenres={selectedGenres} onGenreClick={toggleGenre} className="justify-center mb-6" />
          <Button size="lg" onClick={discover} disabled={isLoading}>
            <Shuffle className="w-5 h-5 mr-2" />
            {isLoading ? 'Finding...' : movies.length > 0 ? 'Shuffle Again' : 'Discover Movies'}
          </Button>
        </div>
        {error && (
          <div className="text-center text-destructive mb-4">{error}</div>
        )}
        {movies.length > 0 && (
          <MovieGrid 
            movies={movies} 
            loading={isLoading} 
            hasMore={false}
            onLoadMore={async () => {}}
          />
        )}
      </div>
    </Layout>
  );
}
