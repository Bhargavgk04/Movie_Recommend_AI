import { useState, useEffect, useRef } from "react";
import { useParams, Link } from "react-router-dom";
import {
  Heart,
  Star,
  Calendar,
  Globe,
  Users,
  ArrowLeft,
  ExternalLink,
  Clock,
  Bookmark,
  Share2,
} from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { MovieCarousel } from "@/components/movies/MovieCarousel";
import { GenreBadge } from "@/components/movies/GenreChips";
import { Button } from "@/components/ui/button";
import {
  Movie,
  formatRating,
  formatVoteCount,
  getLanguageName,
} from "@/types/movie";
import { getBackdropUrl, getPosterUrl } from "@/config/api";
import { useFavorites, useWatchHistory } from "@/hooks/useLocalStorage";
import { movieApi } from "@/services/movieApi";
import { parseGenreIds, hasGenres } from "@/utils/genreUtils";
import { cn } from "@/lib/utils";

// Helper function to safely format popularity
const formatPopularity = (popularity: number | string | null | undefined): string => {
  if (popularity === null || popularity === undefined) return '0';
  const num = typeof popularity === 'string' ? parseFloat(popularity) : popularity;
  return isNaN(num) ? '0' : num.toFixed(0);
};

interface MovieDetails {
  _id: string;
  movie_name: string;
  original_title?: string;
  overview?: string;
  rating: number;
  vote_count: number;
  popularity: number | string | null | undefined;
  year: number;
  original_language: string;
  genre_ids: string;
  backdrop_url?: string;
  poster_url?: string;
  poster_url_hd?: string;
  tmdb_id: number;
  tmdb_details?: {
    runtime?: number;
    director?: string;
    budget?: number;
    revenue?: number;
    cast?: Array<{
      id: number;
      name: string;
      character: string;
      profile_path?: string;
    }>;
    crew?: Array<{
      id: number;
      name: string;
      job: string;
      profile_path?: string;
    }>;
    production_companies?: string[];
    production_countries?: string[];
  };
}

export default function MovieDetail() {
  const { id } = useParams<{ id: string }>();
  const [movie, setMovie] = useState<MovieDetails | null>(null);
  const [recommendations, setRecommendations] = useState<Movie[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [imageError, setImageError] = useState(false);
  
  // Use ref to track if we're currently loading
  const isLoadingRef = useRef(false);

  const { isFavorite, toggleFavorite } = useFavorites();
  const { addToHistory } = useWatchHistory();

  useEffect(() => {
    if (!id) {
      setError("No movie ID provided");
      setIsLoading(false);
      return;
    }

    // Prevent multiple simultaneous requests
    if (isLoadingRef.current) {
      console.log('⏳ Already loading, skipping...');
      return;
    }

    let isCancelled = false;
    isLoadingRef.current = true;

    const loadMovie = async () => {
      try {
        setIsLoading(true);
        setError(null);
        setImageError(false);

        console.log('🎬 Loading movie details for ID:', id);

        // Load enhanced movie data with TMDB details
        const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/movies/${id}/details`);
        
        if (isCancelled) return;
        
        if (!response.ok) {
          let errorMessage = `Failed to load movie: ${response.status} ${response.statusText}`;
          
          // Try to get error details from response
          try {
            const errorData = await response.json();
            if (errorData.error) {
              errorMessage = errorData.error;
            }
          } catch {
            // If response is not JSON (like HTML error page), use status text
            errorMessage = `Server error (${response.status}): Unable to load movie details`;
          }
          
          throw new Error(errorMessage);
        }
        
        let movieData: MovieDetails;
        try {
          movieData = await response.json();
        } catch (parseError) {
          throw new Error('Server returned invalid response format. Please try again.');
        }
        
        if (isCancelled) return;
        
        console.log('✅ Movie data loaded:', movieData.movie_name);
        setMovie(movieData);
        
        // Add to history
        addToHistory(id);

        // Load recommendations separately (non-blocking)
        try {
          const recommendationsData = await movieApi.getRecommendations(id, 12);
          if (!isCancelled) {
            // Ensure recommendations is always an array
            setRecommendations(Array.isArray(recommendationsData) ? recommendationsData : []);
          }
        } catch (recError) {
          console.warn('Failed to load recommendations:', recError);
          if (!isCancelled) {
            setRecommendations([]); // Set empty array on error
          }
        }

      } catch (err) {
        if (!isCancelled) {
          console.error('Error loading movie:', err);
          setError(err instanceof Error ? err.message : "Failed to load movie");
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
        isLoadingRef.current = false;
      }
    };

    loadMovie();

    return () => {
      isCancelled = true;
    };
  }, [id]); // Only depend on id

  if (isLoading) {
    return (
      <Layout>
        <div className="min-h-screen pt-16">
          <div className="relative h-[50vh] md:h-[60vh] skeleton" />
          <div className="container px-4 md:px-8 lg:px-12 -mt-32 relative z-10">
            <div className="flex flex-col md:flex-row gap-8">
              <div className="w-48 md:w-64 aspect-poster rounded-lg skeleton flex-shrink-0" />
              <div className="flex-1 space-y-4">
                <div className="h-10 w-3/4 rounded skeleton" />
                <div className="h-6 w-1/2 rounded skeleton" />
                <div className="h-24 w-full rounded skeleton" />
              </div>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  if (error || !movie) {
    return (
      <Layout>
        <div className="min-h-screen pt-24 flex items-center justify-center">
          <div className="text-center max-w-md">
            <h1 className="text-2xl font-bold mb-4">
              {error ? "Error Loading Movie" : "Movie Not Found"}
            </h1>
            <p className="text-muted-foreground mb-6">
              {error || "The movie you're looking for doesn't exist or may have been removed."}
            </p>
            <div className="flex gap-3 justify-center">
              <Button asChild>
                <Link to="/">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Home
                </Link>
              </Button>
              <Button variant="outline" onClick={() => window.location.reload()}>
                Try Again
              </Button>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  const backdropUrl = imageError
    ? "/placeholder.svg"
    : getBackdropUrl(movie.backdrop_url, "original");

  const posterUrl = getPosterUrl(
    movie.poster_url_hd || movie.poster_url,
    "large"
  );

  return (
    <Layout>
      {/* Hero Section with Backdrop */}
      <div className="relative h-[70vh] overflow-hidden">
        <img
          src={backdropUrl}
          alt={movie.movie_name}
          className="w-full h-full object-cover"
          onError={() => setImageError(true)}
        />
        
        {/* Gradient Overlays */}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-background/80 via-transparent to-background/40" />

        {/* Navigation */}
        <div className="absolute top-20 left-4 md:left-8 z-20">
          <Button variant="secondary" size="sm" asChild className="backdrop-blur-sm bg-background/80">
            <Link to="/">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Link>
          </Button>
        </div>

        {/* Hero Content */}
        <div className="absolute inset-0 flex items-end">
          <div className="container px-4 md:px-8 lg:px-12 pb-12">
            <div className="flex flex-col lg:flex-row gap-8 items-end">
              {/* Poster */}
              <div className="flex-shrink-0">
                <img
                  src={posterUrl}
                  alt={movie.movie_name}
                  className="w-64 md:w-80 rounded-xl shadow-2xl border-4 border-background/20"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = "/placeholder.svg";
                  }}
                />
              </div>

              {/* Movie Info */}
              <div className="flex-1 text-white">
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-4 drop-shadow-lg">
                  {movie.movie_name}
                </h1>

                {movie.original_title && movie.original_title !== movie.movie_name && (
                  <p className="text-xl text-white/80 mb-4 italic drop-shadow">
                    {movie.original_title}
                  </p>
                )}

                {/* Quick Stats */}
                <div className="flex flex-wrap items-center gap-4 mb-6">
                  <div className="flex items-center gap-2 px-4 py-2 bg-primary rounded-full text-primary-foreground font-bold">
                    <Star className="w-5 h-5 fill-current" />
                    {formatRating(movie.rating)}
                  </div>
                  
                  <div className="flex items-center gap-2 text-white/90">
                    <Calendar className="w-5 h-5" />
                    {movie.year}
                  </div>

                  {movie.tmdb_details?.runtime && (
                    <div className="flex items-center gap-2 text-white/90">
                      <Clock className="w-5 h-5" />
                      {Math.floor(movie.tmdb_details.runtime / 60)}h {movie.tmdb_details.runtime % 60}m
                    </div>
                  )}

                  <div className="flex items-center gap-2 text-white/90">
                    <Globe className="w-5 h-5" />
                    {getLanguageName(movie.original_language)}
                  </div>
                </div>

                {/* Genres */}
                {hasGenres(movie.genre_ids) && (
                  <div className="flex flex-wrap gap-2 mb-6">
                    {parseGenreIds(movie.genre_ids).slice(0, 4).map((genreId) => (
                      <Link key={genreId} to={`/browse/genre/${genreId}`}>
                        <GenreBadge genre={genreId} size="md" className="bg-white/20 text-white border-white/30 hover:bg-white/30" />
                      </Link>
                    ))}
                  </div>
                )}

                {/* Overview */}
                <p className="text-lg text-white/90 leading-relaxed mb-8 max-w-3xl drop-shadow line-clamp-3">
                  {movie.overview || "No overview available for this movie."}
                </p>

                {/* Action Buttons */}
                <div className="flex flex-wrap gap-4">
                  <Button
                    size="lg"
                    variant="outline"
                    onClick={() => toggleFavorite(movie._id)}
                    className={cn(
                      "border-white/30 text-white hover:bg-white/20",
                      isFavorite(movie._id) && "bg-white/20"
                    )}
                  >
                    <Heart
                      className={cn(
                        "w-5 h-5 mr-2",
                        isFavorite(movie._id) && "fill-current"
                      )}
                    />
                    {isFavorite(movie._id) ? "Favorited" : "Add to Favorites"}
                  </Button>

                  <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/20">
                    <Bookmark className="w-5 h-5 mr-2" />
                    Watchlist
                  </Button>

                  <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/20">
                    <Share2 className="w-5 h-5 mr-2" />
                    Share
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content Sections */}
      <div className="container px-4 md:px-8 lg:px-12 py-12 space-y-16">
        {/* Movie Details Grid */}
        <section>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-8">
              {/* Full Overview */}
              <div>
                <h2 className="text-2xl font-bold mb-4">Synopsis</h2>
                <p className="text-muted-foreground leading-relaxed text-lg">
                  {movie.overview || "No overview available for this movie."}
                </p>
              </div>

              {/* Director & Key Info */}
              {movie.tmdb_details?.director && (
                <div>
                  <h3 className="text-xl font-semibold mb-3">Director</h3>
                  <p className="text-muted-foreground text-lg">{movie.tmdb_details.director}</p>
                </div>
              )}
            </div>

            {/* Sidebar Stats */}
            <div className="space-y-6">
              <div className="bg-muted/30 rounded-xl p-6">
                <h3 className="text-lg font-semibold mb-4">Movie Info</h3>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Rating</span>
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 fill-primary text-primary" />
                      <span className="font-medium">{formatRating(movie.rating)}</span>
                    </div>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Votes</span>
                    <span className="font-medium">{formatVoteCount(movie.vote_count)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Popularity</span>
                    <span className="font-medium">{formatPopularity(movie.popularity)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Release Year</span>
                    <span className="font-medium">{movie.year}</span>
                  </div>
                  {movie.tmdb_details?.runtime && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Runtime</span>
                      <span className="font-medium">
                        {Math.floor(movie.tmdb_details.runtime / 60)}h {movie.tmdb_details.runtime % 60}m
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Language</span>
                    <span className="font-medium">{getLanguageName(movie.original_language)}</span>
                  </div>
                </div>
              </div>

              <Button variant="outline" size="lg" asChild className="w-full">
                <a
                  href={`https://www.themoviedb.org/movie/${movie.tmdb_id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <ExternalLink className="w-4 h-4 mr-2" />
                  View on TMDB
                </a>
              </Button>
            </div>
          </div>
        </section>
        {/* Enhanced TMDB Content */}
        {movie.tmdb_details && (
          <div className="space-y-12">
            {/* Financial & Production Stats */}
            {(movie.tmdb_details.budget && movie.tmdb_details.budget > 0) || 
             (movie.tmdb_details.revenue && movie.tmdb_details.revenue > 0) ? (
              <section>
                <h2 className="text-2xl font-bold mb-6">Box Office</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {movie.tmdb_details.budget && movie.tmdb_details.budget > 0 && (
                    <div className="group relative overflow-hidden bg-muted/30 hover:bg-muted/50 rounded-xl p-6 transition-all duration-300 hover:scale-105 hover:shadow-lg border border-border/50">
                      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-primary/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                      <div className="relative z-10 text-center">
                        <div className="text-3xl font-bold text-primary mb-2 transition-transform duration-300 group-hover:scale-110">
                          ${(movie.tmdb_details.budget / 1000000).toFixed(1)}M
                        </div>
                        <div className="text-sm font-medium text-muted-foreground group-hover:text-foreground transition-colors duration-300">
                          Budget
                        </div>
                      </div>
                    </div>
                  )}
                  {movie.tmdb_details.revenue && movie.tmdb_details.revenue > 0 && (
                    <div className="group relative overflow-hidden bg-muted/30 hover:bg-muted/50 rounded-xl p-6 transition-all duration-300 hover:scale-105 hover:shadow-lg border border-border/50">
                      <div className="absolute inset-0 bg-gradient-to-br from-green-500/5 to-green-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                      <div className="relative z-10 text-center">
                        <div className="text-3xl font-bold text-green-600 dark:text-green-400 mb-2 transition-transform duration-300 group-hover:scale-110">
                          ${(movie.tmdb_details.revenue / 1000000).toFixed(1)}M
                        </div>
                        <div className="text-sm font-medium text-muted-foreground group-hover:text-foreground transition-colors duration-300">
                          Box Office
                        </div>
                      </div>
                    </div>
                  )}
                  {movie.tmdb_details.budget && movie.tmdb_details.revenue && 
                   movie.tmdb_details.budget > 0 && movie.tmdb_details.revenue > 0 && (
                    <div className="group relative overflow-hidden bg-muted/30 hover:bg-muted/50 rounded-xl p-6 transition-all duration-300 hover:scale-105 hover:shadow-lg border border-border/50">
                      <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 to-amber-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                      <div className="relative z-10 text-center">
                        <div className="text-3xl font-bold text-amber-600 dark:text-amber-400 mb-2 transition-transform duration-300 group-hover:scale-110">
                          {((movie.tmdb_details.revenue / movie.tmdb_details.budget) * 100).toFixed(0)}%
                        </div>
                        <div className="text-sm font-medium text-muted-foreground group-hover:text-foreground transition-colors duration-300">
                          ROI
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </section>
            ) : null}

            {/* Cast Section */}
            {movie.tmdb_details.cast && Array.isArray(movie.tmdb_details.cast) && movie.tmdb_details.cast.length > 0 && (
              <section>
                <h2 className="text-2xl font-bold mb-6">Cast</h2>
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-8 gap-4">
                  {movie.tmdb_details.cast.slice(0, 12).map((actor) => (
                    <div key={actor.id} className="group cursor-pointer text-center">
                      <div className="w-16 h-16 bg-muted rounded-full mb-3 overflow-hidden group-hover:shadow-lg transition-shadow mx-auto">
                        {actor.profile_path ? (
                          <img
                            src={`https://image.tmdb.org/t/p/w185${actor.profile_path}`}
                            alt={actor.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = '/placeholder.svg';
                            }}
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                            <Users className="w-6 h-6" />
                          </div>
                        )}
                      </div>
                      <h3 className="font-medium text-xs line-clamp-1 mb-1">{actor.name}</h3>
                      <p className="text-xs text-muted-foreground line-clamp-2">{actor.character}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Crew Section */}
            {movie.tmdb_details.crew && Array.isArray(movie.tmdb_details.crew) && movie.tmdb_details.crew.length > 0 && (
              <section>
                <h2 className="text-2xl font-bold mb-6">Key Crew</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {movie.tmdb_details.crew.slice(0, 8).map((person) => (
                    <div key={`${person.id}-${person.job}`} className="flex items-center gap-4 p-4 bg-muted/30 rounded-lg hover:bg-muted/50 transition-colors">
                      <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center flex-shrink-0 overflow-hidden">
                        {person.profile_path ? (
                          <img
                            src={`https://image.tmdb.org/t/p/w92${person.profile_path}`}
                            alt={person.name}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = '/placeholder.svg';
                            }}
                          />
                        ) : (
                          <Users className="w-8 h-8 text-muted-foreground" />
                        )}
                      </div>
                      <div>
                        <h3 className="font-medium">{person.name}</h3>
                        <p className="text-sm text-muted-foreground">{person.job}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Production Information */}
            {((movie.tmdb_details.production_companies && Array.isArray(movie.tmdb_details.production_companies) && movie.tmdb_details.production_companies.length > 0) || 
              (movie.tmdb_details.production_countries && Array.isArray(movie.tmdb_details.production_countries) && movie.tmdb_details.production_countries.length > 0)) && (
              <section>
                <h2 className="text-2xl font-bold mb-6">Production</h2>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {movie.tmdb_details.production_companies && Array.isArray(movie.tmdb_details.production_companies) && movie.tmdb_details.production_companies.length > 0 && (
                    <div className="group">
                      <div className="flex items-center gap-2 mb-4">
                        <div className="w-2 h-2 bg-primary rounded-full animate-pulse" />
                        <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors duration-300">
                          Production Companies
                        </h3>
                      </div>
                      <div className="space-y-3">
                        {movie.tmdb_details.production_companies.slice(0, 5).map((company: string, index: number) => (
                          <div 
                            key={index} 
                            className="group/item relative overflow-hidden bg-muted/30 hover:bg-muted/50 rounded-lg p-4 transition-all duration-300 hover:scale-[1.02] hover:shadow-md border border-border/50"
                            style={{ animationDelay: `${index * 100}ms` }}
                          >
                            <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-transparent opacity-0 group-hover/item:opacity-100 transition-opacity duration-300" />
                            <div className="relative z-10 flex items-center gap-3">
                              <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center group-hover/item:bg-primary/20 transition-colors duration-300">
                                <div className="w-3 h-3 bg-primary rounded-full" />
                              </div>
                              <span className="text-sm font-medium text-foreground group-hover/item:text-primary transition-colors duration-300">
                                {company}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {movie.tmdb_details.production_countries && Array.isArray(movie.tmdb_details.production_countries) && movie.tmdb_details.production_countries.length > 0 && (
                    <div className="group">
                      <div className="flex items-center gap-2 mb-4">
                        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                        <h3 className="font-semibold text-foreground group-hover:text-green-600 dark:group-hover:text-green-400 transition-colors duration-300">
                          Production Countries
                        </h3>
                      </div>
                      <div className="flex flex-wrap gap-3">
                        {movie.tmdb_details.production_countries.map((country: string, index: number) => (
                          <div
                            key={index}
                            className="group/badge relative overflow-hidden bg-muted/30 hover:bg-muted/50 border border-border/50 rounded-full px-4 py-2 transition-all duration-300 hover:scale-105 hover:shadow-md"
                            style={{ animationDelay: `${index * 150}ms` }}
                          >
                            <div className="absolute inset-0 bg-gradient-to-r from-green-500/5 to-transparent opacity-0 group-hover/badge:opacity-100 transition-opacity duration-300" />
                            <div className="relative z-10 flex items-center gap-2">
                              <div className="w-2 h-2 bg-green-500 rounded-full group-hover/badge:animate-pulse" />
                              <span className="text-sm font-medium text-foreground group-hover/badge:text-green-600 dark:group-hover/badge:text-green-400 transition-colors duration-300">
                                {country}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </section>
            )}
          </div>
        )}

        {/* Recommendations */}
        {recommendations.length > 0 && (
          <section>
            <MovieCarousel title="You Might Also Like" movies={recommendations} />
          </section>
        )}
      </div>
    </Layout>
  );
}