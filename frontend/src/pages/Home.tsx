import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Sparkles } from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { HeroBanner, HeroBannerSkeleton } from "@/components/movies/HeroBanner";
import { MovieCarousel } from "@/components/movies/MovieCarousel";
import { GenreChips } from "@/components/movies/GenreChips";
import { SiteStats } from "@/components/movies/SiteStats";
import { Button } from "@/components/ui/button";
import { FadeIn, SlideUp } from "@/components/ui/page-transition";
import { Movie } from "@/types/movie";
import { useRegion } from "@/contexts/RegionContext";
import { movieApi } from "@/services/movieApi";
import { grokClient } from "@/services/grokClient";
import {
  useTrendingMovies,
  usePopularMovies,
  useMoviesByGenre,
  useRecentMovies,
  useUpcomingMovies,
} from "@/hooks/useMovies";

export default function Home() {
  const [featuredMovie, setFeaturedMovie] = useState<Movie | null>(null);
  const [featuredReason, setFeaturedReason] = useState<string>('');
  const [previousRegion, setPreviousRegion] = useState<string>('');
  const [showContent, setShowContent] = useState(true);
  const [stats, setStats] = useState<{
    topRatedMovie: { title: string; rating: number; year: number } | null;
  } | null>(null);
  const { region } = useRegion();

  // Fetch Grok reason for the featured movie
  useEffect(() => {
    const fetchReason = async () => {
      if (featuredMovie?.movie_name) {
        try {
          const reason = await grokClient.getReason(featuredMovie.movie_name);
          setFeaturedReason(reason);
        } catch (err) {
          console.warn('Failed to fetch Grok reason:', err);
        }
      }
    };
    fetchReason();
  }, [featuredMovie]);

  // Memoize region change detection for performance
  const isRegionChanging = useMemo(() => {
    return previousRegion !== '' && previousRegion !== region;
  }, [previousRegion, region]);

  // Fetch stats for featured movie
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await movieApi.getStats();
        setStats(data);
      } catch (err) {
        console.warn('Failed to fetch stats:', err);
      }
    };
    fetchStats();
  }, []);

  // Track region changes with optimized animation
  useEffect(() => {
    if (isRegionChanging) {
      setShowContent(false);
      setFeaturedMovie(null);
      setFeaturedReason('');

      // Use requestAnimationFrame for smooth transitions
      const animationFrame = requestAnimationFrame(() => {
        const timer = setTimeout(() => {
          setShowContent(true);
        }, 200);
        return () => clearTimeout(timer);
      });

      return () => cancelAnimationFrame(animationFrame);
    }
    setPreviousRegion(region);
  }, [region, previousRegion, isRegionChanging]);

  // Fetch data from API based on region
  const {
    movies: trendingMovies,
    loading: trendingLoading,
    error: trendingError,
  } = useTrendingMovies(20, region);

  // Fetch popular movies (different from trending)
  const {
    movies: popularMovies,
    loading: popularLoading,
    error: popularError,
  } = usePopularMovies(15, region);

  // Fetch now playing and upcoming
  const {
    movies: recentMovies,
    loading: recentLoading,
  } = useRecentMovies(15, region);

  const {
    movies: upcomingMovies,
    loading: upcomingLoading,
  } = useUpcomingMovies(15, region);

  // Additional trending and upcoming for 'All' region
  const {
    movies: indianTrending,
    loading: indianTrendingLoading,
  } = useTrendingMovies(15, 'indian');

  const {
    movies: foreignTrending,
    loading: foreignTrendingLoading,
  } = useTrendingMovies(15, 'foreign');

  const {
    movies: indianUpcoming,
    loading: indianUpcomingLoading,
  } = useUpcomingMovies(15, 'indian');

  const {
    movies: foreignUpcoming,
    loading: foreignUpcomingLoading,
  } = useUpcomingMovies(15, 'foreign');

  // Try genre-specific queries with the most popular TMDB genres
  const {
    movies: documentaryMovies,
    loading: docLoading,
    error: docError,
  } = useMoviesByGenre(99, { limit: 15, region }); // Documentary
  const {
    movies: comedyMovies,
    loading: comedyLoading,
    error: comedyError,
  } = useMoviesByGenre(35, { limit: 15, region }); // Comedy
  const {
    movies: dramaMovies,
    loading: dramaLoading,
    error: dramaError,
  } = useMoviesByGenre(18, { limit: 15, region }); // Drama
  const {
    movies: actionMovies,
    loading: actionLoading,
    error: actionError,
  } = useMoviesByGenre(28, { limit: 15, region }); // Action

  // Set featured movie from trending based on region
  useEffect(() => {
    if (trendingMovies.length > 0) {
      // Always update featured movie when trending movies change (including region changes)
      setFeaturedMovie(trendingMovies[0]);
    }
  }, [trendingMovies, region]);

  const hasAnyError =
    trendingError ||
    popularError ||
    docError ||
    comedyError ||
    dramaError ||
    actionError;
  const isLoading =
    trendingLoading ||
    popularLoading ||
    docLoading ||
    comedyLoading ||
    dramaLoading ||
    actionLoading;

  // Get region-specific titles
  const getRegionTitle = (baseTitle: string) => {
    if (region === 'indian') return `${baseTitle} - Indian Cinema`;
    if (region === 'foreign') return `${baseTitle} - Foreign Cinema`;
    return baseTitle;
  };

  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative">
        {(isLoading && !featuredMovie) || (trendingLoading && !featuredMovie) ? (
          <HeroBannerSkeleton />
        ) : featuredMovie ? (
          <HeroBanner movie={featuredMovie} reason={featuredReason} />
        ) : (
          <HeroBannerSkeleton />
        )}
      </section>

      {/* Main Content */}
      <FadeIn show={showContent}>
        <div className="relative z-10 -mt-32 space-y-12 pb-8">
          {/* Region-specific welcome message */}
          {region !== 'all' && (
            <section className="px-4 md:px-8 lg:px-12">

            </section>
          )}

          {/* Genre Quick Access */}
          <SlideUp show={showContent} delay={50}>
            <section className="px-4 md:px-8 lg:px-12">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl md:text-2xl font-bold">Browse by Genre</h2>
                <Link
                  to="/browse/genres"
                  className="text-sm text-muted-foreground hover:text-primary transition-colors flex items-center gap-1"
                >
                  View all <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
              <GenreChips linkMode size="md" limit={8} showIcons={true} />
            </section>
          </SlideUp>

          {/* API Connection Status */}
          {hasAnyError && (
            <SlideUp show={showContent} delay={100}>
              <section className="px-4 md:px-8 lg:px-12">
                <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
                  <p className="text-sm text-yellow-800 dark:text-yellow-200">
                    ⚠️ Unable to connect to the movie database. Please ensure the
                    backend server is running on port 5000.
                  </p>
                </div>
              </section>
            </SlideUp>
          )}


          {/* Movie Carousels */}
          {!hasAnyError && (
            <div className="space-y-8">
              <FadeIn show={showContent} delay={100}>
                <MovieCarousel
                  title={getRegionTitle("Trending Now")}
                  movies={trendingMovies}
                  isLoading={trendingLoading}
                  seeAllLink="/search?sortBy=popularity"
                />
              </FadeIn>

              {/* Show refined trending for Indian and Foreign when in 'All' view */}
              {region === 'all' && (
                <>
                  <FadeIn show={showContent} delay={120}>
                    <MovieCarousel
                      title="Hot Topics - Indian Cinema"
                      movies={indianTrending}
                      isLoading={indianTrendingLoading}
                      seeAllLink="/search?region=indian&sortBy=popularity"
                    />
                  </FadeIn>
                  <FadeIn show={showContent} delay={140}>
                    <MovieCarousel
                      title="Hot Topics - Foreign Cinema"
                      movies={foreignTrending}
                      isLoading={foreignTrendingLoading}
                      seeAllLink="/search?region=foreign&sortBy=popularity"
                    />
                  </FadeIn>
                </>
              )}

              <FadeIn show={showContent} delay={160}>
                <MovieCarousel
                  title={getRegionTitle("Upcoming Releases")}
                  movies={upcomingMovies}
                  isLoading={upcomingLoading}
                  seeAllLink="/browse?sortBy=release_date"
                />
              </FadeIn>

              {/* Show refined upcoming for Indian and Foreign when in 'All' view */}
              {region === 'all' && (
                <>
                  <FadeIn show={showContent} delay={170}>
                    <MovieCarousel
                      title="Coming Soon - Indian Cinema"
                      movies={indianUpcoming}
                      isLoading={indianUpcomingLoading}
                      seeAllLink="/search?region=indian&sortBy=release_date"
                    />
                  </FadeIn>
                  <FadeIn show={showContent} delay={175}>
                    <MovieCarousel
                      title="Coming Soon - Foreign Cinema"
                      movies={foreignUpcoming}
                      isLoading={foreignUpcomingLoading}
                      seeAllLink="/search?region=foreign&sortBy=release_date"
                    />
                  </FadeIn>
                </>
              )}

              <FadeIn show={showContent} delay={180}>
                <MovieCarousel
                  title={getRegionTitle("New Releases")}
                  movies={recentMovies}
                  isLoading={recentLoading}
                  seeAllLink="/browse?sortBy=release_date"
                />
              </FadeIn>

              <FadeIn show={showContent} delay={200}>
                <MovieCarousel
                  title={getRegionTitle("Most Popular")}
                  movies={popularMovies}
                  isLoading={popularLoading}
                  seeAllLink="/movies?sortBy=popularity"
                />
              </FadeIn>

              <FadeIn show={showContent} delay={300}>
                <MovieCarousel
                  title={getRegionTitle("Drama")}
                  movies={dramaMovies}
                  isLoading={dramaLoading}
                  seeAllLink="/browse/genre/18"
                />
              </FadeIn>

              <FadeIn show={showContent} delay={400}>
                <MovieCarousel
                  title={getRegionTitle("Documentaries")}
                  movies={documentaryMovies}
                  isLoading={docLoading}
                  seeAllLink="/browse/genre/99"
                />
              </FadeIn>

              <FadeIn show={showContent} delay={500}>
                <MovieCarousel
                  title={getRegionTitle("Comedy")}
                  movies={comedyMovies}
                  isLoading={comedyLoading}
                  seeAllLink="/browse/genre/35"
                />
              </FadeIn>

              <FadeIn show={showContent} delay={600}>
                <MovieCarousel
                  title={getRegionTitle("Action")}
                  movies={actionMovies}
                  isLoading={actionLoading}
                  seeAllLink="/browse/genre/28"
                />
              </FadeIn>
            </div>
          )}

          {/* AI Recommender Section */}
          <SlideUp show={showContent} delay={700}>
            <section className="px-4 md:px-8 lg:px-12">
              <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary/20 via-primary/10 to-transparent p-8 md:p-12">
                <div className="relative z-10 max-w-xl">
                  <div className="flex items-center gap-2 text-primary mb-4">
                    <Sparkles className="w-5 h-5" />
                    <span className="text-sm font-medium uppercase tracking-wider">
                      AI-Powered Recommendations
                    </span>
                  </div>
                  <h2 className="text-2xl md:text-3xl font-bold mb-3">
                    Find Similar Movies
                  </h2>
                  <p className="text-muted-foreground mb-6">
                    Use our AI to discover movies with similar plots, themes, and storytelling.
                    Search for a movie you love and get intelligent recommendations based on {region === 'all' ? 'our vast database' :
                      region === 'indian' ? 'Indian cinema' : 'foreign cinema'}.
                  </p>
                  <Button asChild size="lg">
                    <Link to="/ai-recommender">
                      <Sparkles className="w-4 h-4 mr-2" />
                      Try AI Recommender
                    </Link>
                  </Button>
                </div>
                {/* Decorative elements */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl" />
                <div className="absolute bottom-0 right-20 w-48 h-48 bg-primary/5 rounded-full blur-2xl" />
              </div>
            </section>
          </SlideUp>

          {/* Site Statistics */}
          {!hasAnyError && (
            <SlideUp show={showContent} delay={800}>
              <section>
                <SiteStats />
              </section>
            </SlideUp>
          )}
        </div>
      </FadeIn>
    </Layout>
  );
}
