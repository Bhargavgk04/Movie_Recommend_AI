import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Database, Star, Calendar, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { movieApi } from '@/services/movieApi';

interface DatabaseStatsProps {
  className?: string;
}

export function DatabaseStats({ className }: DatabaseStatsProps) {
  const [stats, setStats] = useState<{
    totalMovies: number;
    totalGenres: number;
    avgRating: number;
    topRatedMovie: { title: string; rating: number; year: number } | null;
    newestMovie: { title: string; year: number } | null;
    oldestMovie: { title: string; year: number } | null;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    
    const fetchStats = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await movieApi.getStats();
        if (mounted) {
          setStats(data);
        }
      } catch (err) {
        if (mounted) {
          setError(err instanceof Error ? err.message : 'Failed to fetch stats');
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    fetchStats();
    
    return () => {
      mounted = false;
    };
  }, []);

  if (error) {
    return null; // Don't show anything if there's an error
  }

  if (loading) {
    return (
      <div className={className}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="w-5 h-5" />
              Database Statistics
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="animate-pulse space-y-3">
              <div className="h-4 bg-muted rounded w-3/4"></div>
              <div className="h-4 bg-muted rounded w-1/2"></div>
              <div className="h-4 bg-muted rounded w-2/3"></div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!stats) {
    return null;
  }

  return (
    <div className={className}>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="w-5 h-5 text-primary" />
            Database Statistics
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">
                {stats.totalMovies.toLocaleString()}
              </div>
              <div className="text-sm text-muted-foreground">Movies</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">
                {stats.totalGenres}
              </div>
              <div className="text-sm text-muted-foreground">Genres</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-primary flex items-center justify-center gap-1">
                <Star className="w-4 h-4" />
                {stats.avgRating}
              </div>
              <div className="text-sm text-muted-foreground">Avg Rating</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">
                {stats.newestMovie?.year || 'N/A'}
              </div>
              <div className="text-sm text-muted-foreground">Latest Year</div>
            </div>
          </div>

          {stats.topRatedMovie && (
            <div className="border-t pt-4">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium">Top Rated Movie</span>
              </div>
              <div className="text-sm text-muted-foreground">
                <strong>{stats.topRatedMovie.title}</strong> ({stats.topRatedMovie.year}) - ⭐ {stats.topRatedMovie.rating}
              </div>
            </div>
          )}

          <div className="flex justify-center pt-2">
            <Button asChild>
              <Link to="/movies">
                <Database className="w-4 h-4 mr-2" />
                Explore All Movies
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}