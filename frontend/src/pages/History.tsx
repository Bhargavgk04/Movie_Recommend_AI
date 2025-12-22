import { useState, useEffect } from 'react';
import { History as HistoryIcon, Trash2 } from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { MovieGrid } from '@/components/movies/MovieGrid';
import { Button } from '@/components/ui/button';
import { useWatchHistory } from '@/hooks/useLocalStorage';
import { Movie } from '@/types/movie';
import { getMockMovieById } from '@/data/mockMovies';

export default function History() {
  const { history, clearHistory } = useWatchHistory();
  const [movies, setMovies] = useState<Movie[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      await new Promise((r) => setTimeout(r, 200));
      const loaded = history.map((h) => getMockMovieById(h.movieId)).filter(Boolean) as Movie[];
      setMovies(loaded);
      setIsLoading(false);
    };
    load();
  }, [history]);

  return (
    <Layout>
      <div className="pt-24 pb-8 px-4 md:px-8 lg:px-12">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <HistoryIcon className="w-8 h-8 text-primary" />
            <h1 className="text-3xl font-bold">Watch History</h1>
          </div>
          {history.length > 0 && (
            <Button variant="outline" size="sm" onClick={clearHistory}>
              <Trash2 className="w-4 h-4 mr-2" /> Clear
            </Button>
          )}
        </div>
        {history.length === 0 && !isLoading ? (
          <div className="text-center py-20">
            <HistoryIcon className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
            <h2 className="text-xl font-semibold mb-2">No history yet</h2>
            <p className="text-muted-foreground">Movies you view will appear here.</p>
          </div>
        ) : (
          <MovieGrid movies={movies} isLoading={isLoading} />
        )}
      </div>
    </Layout>
  );
}
