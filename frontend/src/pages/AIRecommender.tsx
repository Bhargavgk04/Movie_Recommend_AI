import { useState, useEffect, useRef } from "react";
import { Layout } from "@/components/layout/Layout";

interface SearchMovie {
  id: string;
  title: string;
  year: string;
  rating: string;
  overview: string;
  poster: string | null;
  displayText: string;
  canRecommend: boolean;
  source?: string;
}

interface CustomizationOptions {
  mood: string;
  era: string;
  contentRating: string;
  popularity: string;
  language: string;
  region: string;
  specialPreferences: string;
}

interface MovieData {
  id: string;
  title: string;
  year: string;
  rating: string;
  overview: string;
  poster: string | null;
  genres: string[];
}

interface RecommendationResult {
  rank: number;
  movie: MovieData;
  similarity: number;
  reasons: string[];
  analysisMethod: string;
}

interface TargetMovie {
  id: string;
  title: string;
  year: string;
  rating: string;
  overview: string;
  poster: string | null;
  source: string;
}

interface RecommendationMetadata {
  analysisTime: string;
  totalMoviesAnalyzed: number;
  recommendationsFound: number;
  aiModel: string;
  timestamp: string;
}

interface RecommendationResponse {
  targetMovie: TargetMovie;
  recommendations: RecommendationResult[];
  metadata: RecommendationMetadata;
}

interface ApiRecommendationItem {
  rank: number;
  movie: {
    id?: string;
    title: string;
    year?: number | string;
    rating?: string;
    overview: string;
    poster: string | null;
    genres?: string[];
  };
  similarity: number;
  reasons?: string[];
  analysisMethod?: string;
}

interface ApiResponse {
  success: boolean;
  targetMovie: {
    title: string;
    year?: number | string;
    rating?: string;
    overview: string;
    poster: string | null;
    source?: string;
  };
  recommendations: ApiRecommendationItem[];
  metadata?: {
    analysisTime?: number | string;
    totalRecommendations?: number;
    aiModel?: string;
    message?: string;
  };
}

const AIRecommender = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchMovie[]>([]);
  const [selectedMovie, setSelectedMovie] = useState<SearchMovie | null>(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [isLoadingRecommendations, setIsLoadingRecommendations] =
    useState(false);
  const [error, setError] = useState<string | null>(null);
  const [recommendations, setRecommendations] =
    useState<RecommendationResponse | null>(null);

  const [customization, setCustomization] = useState<CustomizationOptions>({
    mood: "",
    era: "",
    contentRating: "",
    popularity: "",
    language: "",
    region: "",
    specialPreferences: "",
  });

  const searchTimeoutRef = useRef<NodeJS.Timeout>();
  const searchContainerRef = useRef<HTMLDivElement>(null);

  const searchMovies = async (query: string) => {
    if (query.length < 2) {
      setSearchResults([]);
      setShowDropdown(false);
      return;
    }

    try {
      setIsSearching(true);
      setError(null);

      const response = await fetch(
        `http://localhost:5000/api/search-movies?q=${encodeURIComponent(
          query
        )}&limit=15`
      );

      if (!response.ok) {
        throw new Error(`Search failed (${response.status})`);
      }

      const data = await response.json();
      const movies = data.movies || [];
      setSearchResults(movies);
      setShowDropdown(movies.length > 0);
    } catch (err) {
      console.error("Search error:", err);
      setSearchResults([]);
      setShowDropdown(false);
    } finally {
      setIsSearching(false);
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(target)
      ) {
        setShowDropdown(false);
      }
    };

    if (showDropdown) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showDropdown]);

  useEffect(() => {
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    if (searchQuery.trim()) {
      searchTimeoutRef.current = setTimeout(() => {
        searchMovies(searchQuery.trim());
      }, 300);
    } else {
      setSearchResults([]);
      setShowDropdown(false);
    }

    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [searchQuery]);

  const selectMovie = (movie: SearchMovie) => {
    setSelectedMovie(movie);
    setSearchQuery(movie.displayText);
    setShowDropdown(false);
    setSearchResults([]);
    setError(null);
  };

  const clearSelection = () => {
    setSelectedMovie(null);
    setSearchQuery("");
    setSearchResults([]);
    setShowDropdown(false);
    setError(null);
  };

  const validateMovieForRecommendations = (
    movie: SearchMovie
  ): string | null => {
    // Check if movie has sufficient data for AI analysis
    if (!movie.overview || movie.overview.trim().length < 20) {
      return "This movie doesn't have enough plot details for AI analysis. Please try selecting another movie with more detailed information.";
    }

    if (movie.canRecommend === false) {
      return "This movie is not available for recommendations. Please try selecting another movie.";
    }

    return null;
  };

  const getRecommendations = async () => {
    if (!selectedMovie) {
      setError("Please search and select a movie first");
      return;
    }

    // Validate movie before making API call
    const validationError = validateMovieForRecommendations(selectedMovie);
    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setIsLoadingRecommendations(true);
      setError(null);
      setRecommendations(null);

      // Log customization for debugging
      console.log("Sending customization:", customization);

      const requestBody = {
        movieName: selectedMovie.title,
        movieId: selectedMovie.id,
        overview: selectedMovie.overview,
        year: selectedMovie.year,
        rating: selectedMovie.rating,
        limit: 12,
        customization: customization,
      };

      console.log("Full request body:", requestBody);

      const response = await fetch("http://localhost:5000/api/ai-recommender", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        let errorMessage = `Failed to get recommendations (${response.status})`;

        try {
          const errorData = await response.json();
          if (errorData.message) {
            errorMessage = errorData.message;
          } else if (errorData.error) {
            errorMessage = errorData.error;
          }
        } catch {
          // If response is not JSON, use default message
        }

        throw new Error(errorMessage);
      }

      const data: ApiResponse = await response.json();

      if (!data.success) {
        throw new Error(
          data.metadata?.message || "Failed to get recommendations"
        );
      }

      const convertedResponse: RecommendationResponse = {
        targetMovie: {
          id: selectedMovie.id,
          title: data.targetMovie.title,
          year: data.targetMovie.year?.toString() || "Unknown",
          rating: data.targetMovie.rating || "N/A",
          overview: data.targetMovie.overview,
          poster: data.targetMovie.poster,
          source: data.targetMovie.source || "Database",
        },
        recommendations: data.recommendations.map(
          (rec: ApiRecommendationItem, index: number) => ({
            rank: rec.rank,
            movie: {
              id: rec.movie.id || `movie-${index}-${Date.now()}`,
              title: rec.movie.title,
              year: rec.movie.year?.toString() || "Unknown",
              rating: rec.movie.rating || "N/A",
              overview: rec.movie.overview,
              poster: rec.movie.poster,
              genres: rec.movie.genres || [],
            },
            similarity: rec.similarity,
            reasons: rec.reasons || ["AI similarity analysis"],
            analysisMethod: rec.analysisMethod || "Personalized AI Analysis",
          })
        ),
        metadata: {
          analysisTime: data.metadata?.analysisTime?.toString() || "0ms",
          totalMoviesAnalyzed: data.metadata?.totalRecommendations || 0,
          recommendationsFound: data.recommendations?.length || 0,
          aiModel: data.metadata?.aiModel || "Personalized AI System",
          timestamp: new Date().toISOString(),
        },
      };

      setRecommendations(convertedResponse);
    } catch (err) {
      console.error("Recommendation error:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
      setRecommendations(null);
    } finally {
      setIsLoadingRecommendations(false);
    }
  };

  return (
    <Layout>
      <div className="min-h-screen bg-background">
        {/* Hero Section */}
        <section className="bg-gradient-to-br from-primary/10 via-background to-secondary/10 py-8">
          <div className="container mx-auto px-4">
            <div className="text-center max-w-4xl mx-auto">
              <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                AI Movie Recommender
              </h1>
              <p className="text-lg text-muted-foreground mb-6 leading-relaxed">
                Discover your next favorite movie with AI-powered
                recommendations
              </p>
            </div>
          </div>
        </section>

        {/* Search Section */}
        <section className="py-6 bg-card/50">
          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto">
              {!selectedMovie ? (
                <>
                  <div className="text-center mb-6">
                    <h2 className="text-xl font-semibold mb-2">
                      Find Your Movie
                    </h2>
                    <p className="text-muted-foreground text-sm">
                      Search for a movie you enjoyed to get started
                    </p>
                  </div>

                  {/* Search Input Container */}
                  <div ref={searchContainerRef} className="relative">
                    <div className="flex gap-3">
                      <div className="flex-1 relative">
                        <div className="relative">
                          <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            onFocus={() =>
                              searchResults.length > 0 && setShowDropdown(true)
                            }
                            placeholder="Type a movie title..."
                            className="w-full px-5 py-3 text-base bg-background border-2 border-border rounded-xl text-foreground placeholder-muted-foreground focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/20 transition-all duration-200"
                          />
                          {isSearching && (
                            <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
                              <div className="animate-spin rounded-full h-5 w-5 border-2 border-primary border-t-transparent"></div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Search Dropdown */}
                    {showDropdown && searchResults.length > 0 && (
                      <div className="absolute top-full left-0 right-0 mt-2 bg-background border-2 border-border rounded-xl shadow-2xl max-h-80 overflow-y-auto z-50">
                        {searchResults.map((movie) => (
                          <div
                            key={movie.id}
                            onClick={() => selectMovie(movie)}
                            className="flex items-center gap-4 p-3 hover:bg-muted cursor-pointer transition-colors border-b border-border last:border-b-0"
                          >
                            {movie.poster ? (
                              <img
                                src={movie.poster}
                                alt={movie.title}
                                className="w-12 h-18 object-cover rounded-lg flex-shrink-0"
                              />
                            ) : (
                              <div className="w-12 h-18 bg-muted rounded-lg flex items-center justify-center flex-shrink-0">
                                <span className="text-muted-foreground text-xs">
                                  No Image
                                </span>
                              </div>
                            )}
                            <div className="flex-1 min-w-0">
                              <h3 className="font-semibold text-foreground truncate">
                                {movie.title}
                              </h3>
                              <p className="text-sm text-muted-foreground">
                                {movie.year} • {movie.rating}
                              </p>
                              {/* Show data quality indicator */}
                              <div className="flex items-center gap-2 mt-1">
                                {movie.overview &&
                                movie.overview.length > 20 ? (
                                  <span className="text-xs bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300 px-2 py-0.5 rounded-full">
                                    ✓ Good for AI
                                  </span>
                                ) : (
                                  <span className="text-xs bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300 px-2 py-0.5 rounded-full">
                                    ⚠ Limited data
                                  </span>
                                )}
                                {movie.canRecommend === false && (
                                  <span className="text-xs bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300 px-2 py-0.5 rounded-full">
                                    ✗ Not available
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* No Results */}
                    {searchQuery.length >= 2 &&
                      !isSearching &&
                      searchResults.length === 0 && (
                        <div className="absolute top-full left-0 right-0 mt-2 bg-background border-2 border-border rounded-xl shadow-xl p-4 z-50">
                          <div className="text-center text-muted-foreground">
                            <p className="text-base mb-1">No movies found</p>
                            <p className="text-sm">
                              Try searching with a different title
                            </p>
                          </div>
                        </div>
                      )}
                  </div>
                </>
              ) : (
                <>
                  {/* Selected Movie Display */}
                  <div className="bg-background border-2 border-primary/20 rounded-xl p-5">
                    <div className="flex items-start gap-5">
                      {selectedMovie.poster ? (
                        <img
                          src={selectedMovie.poster}
                          alt={selectedMovie.title}
                          className="w-20 h-30 object-cover rounded-lg flex-shrink-0"
                        />
                      ) : (
                        <div className="w-20 h-30 bg-muted rounded-lg flex items-center justify-center flex-shrink-0">
                          <span className="text-muted-foreground text-xs">
                            No Image
                          </span>
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <h3 className="text-xl font-bold mb-1 truncate">
                          {selectedMovie.title}
                        </h3>
                        <p className="text-muted-foreground mb-2 text-sm">
                          {selectedMovie.year} • {selectedMovie.rating}
                        </p>
                        {selectedMovie.overview && (
                          <p className="text-muted-foreground text-sm leading-relaxed line-clamp-2">
                            {selectedMovie.overview}
                          </p>
                        )}

                        {/* Data quality warning */}
                        {(!selectedMovie.overview ||
                          selectedMovie.overview.length < 20) && (
                          <div className="mt-3 p-2 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
                            <p className="text-yellow-700 dark:text-yellow-300 text-xs flex items-center gap-1">
                              <span>⚠️</span>
                              This movie has limited plot information. AI
                              recommendations may be less accurate.
                            </p>
                          </div>
                        )}

                        {selectedMovie.canRecommend === false && (
                          <div className="mt-3 p-2 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                            <p className="text-red-700 dark:text-red-300 text-xs flex items-center gap-1">
                              <span>❌</span>
                              This movie is not available for AI
                              recommendations.
                            </p>
                          </div>
                        )}
                      </div>
                      <button
                        onClick={clearSelection}
                        className="px-4 py-2 bg-destructive hover:bg-destructive/90 text-destructive-foreground rounded-lg transition-colors font-medium text-sm flex-shrink-0"
                        title="Change movie"
                      >
                        Change
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </section>

        {/* Customization Section */}
        <section className="py-6">
          <div className="container mx-auto px-4">
            <div className="max-w-5xl mx-auto">
              <div className="text-center mb-6">
                <h2 className="text-xl font-semibold mb-2">
                  Customize Your Recommendations
                </h2>
                <p className="text-muted-foreground text-sm">
                  Fine-tune your preferences for better results
                </p>
              </div>

              <div className="bg-card rounded-xl border border-border p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-foreground">
                      Mood & Tone
                    </label>
                    <select
                      value={customization.mood}
                      onChange={(e) =>
                        setCustomization((prev) => ({
                          ...prev,
                          mood: e.target.value,
                        }))
                      }
                      className="w-full px-3 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-colors text-sm"
                    >
                      <option value="">Any mood</option>
                      <option value="uplifting">
                        Uplifting & Inspirational
                      </option>
                      <option value="intense">Intense & Thrilling</option>
                      <option value="thoughtful">Thoughtful & Deep</option>
                      <option value="light">Light & Entertaining</option>
                      <option value="dark">Dark & Serious</option>
                      <option value="romantic">Romantic & Heartwarming</option>
                      <option value="adventurous">
                        Adventurous & Exciting
                      </option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-foreground">
                      Time Period
                    </label>
                    <select
                      value={customization.era}
                      onChange={(e) =>
                        setCustomization((prev) => ({
                          ...prev,
                          era: e.target.value,
                        }))
                      }
                      className="w-full px-3 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-colors text-sm"
                    >
                      <option value="">Any era</option>
                      <option value="classic">
                        Classic Cinema (1930-1979)
                      </option>
                      <option value="golden">Golden Age (1980-1999)</option>
                      <option value="modern">Modern Era (2000-2009)</option>
                      <option value="contemporary">
                        Contemporary (2010-2019)
                      </option>
                      <option value="recent">Latest Releases (2020+)</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-foreground">
                      Content Rating
                    </label>
                    <select
                      value={customization.contentRating}
                      onChange={(e) =>
                        setCustomization((prev) => ({
                          ...prev,
                          contentRating: e.target.value,
                        }))
                      }
                      className="w-full px-3 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-colors text-sm"
                    >
                      <option value="">Any rating</option>
                      <option value="family">Family Friendly (G, PG)</option>
                      <option value="teen">Teen Appropriate (PG-13)</option>
                      <option value="mature">Mature Audiences (R)</option>
                      <option value="adult">Adult Content (NC-17)</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-foreground">
                      Discovery Style
                    </label>
                    <select
                      value={customization.popularity}
                      onChange={(e) =>
                        setCustomization((prev) => ({
                          ...prev,
                          popularity: e.target.value,
                        }))
                      }
                      className="w-full px-3 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-colors text-sm"
                    >
                      <option value="">Balanced Mix</option>
                      <option value="mainstream">Popular Blockbusters</option>
                      <option value="hidden">Hidden Gems & Indie Films</option>
                      <option value="critically_acclaimed">
                        Critically Acclaimed
                      </option>
                      <option value="cult_classics">Cult Classics</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-foreground">
                      Language
                    </label>
                    <select
                      value={customization.language}
                      onChange={(e) =>
                        setCustomization((prev) => ({
                          ...prev,
                          language: e.target.value,
                        }))
                      }
                      className="w-full px-3 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-colors text-sm"
                    >
                      <option value="">Any Language</option>
                      <option value="english">English</option>
                      <option value="spanish">Spanish</option>
                      <option value="french">French</option>
                      <option value="german">German</option>
                      <option value="italian">Italian</option>
                      <option value="japanese">Japanese</option>
                      <option value="korean">Korean</option>
                      <option value="chinese">Chinese (Mandarin)</option>
                      <option value="hindi">Hindi</option>
                      <option value="arabic">Arabic</option>
                      <option value="russian">Russian</option>
                      <option value="portuguese">Portuguese</option>
                      <option value="dutch">Dutch</option>
                      <option value="swedish">Swedish</option>
                      <option value="norwegian">Norwegian</option>
                      <option value="danish">Danish</option>
                      <option value="other">Other Languages</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-foreground">
                      Region
                    </label>
                    <select
                      value={customization.region}
                      onChange={(e) =>
                        setCustomization((prev) => ({
                          ...prev,
                          region: e.target.value,
                        }))
                      }
                      className="w-full px-3 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-colors text-sm"
                    >
                      <option value="">Any Region</option>
                      <option value="north_america">
                        North America (US/Canada)
                      </option>
                      <option value="europe">Europe</option>
                      <option value="asia">Asia</option>
                      <option value="latin_america">Latin America</option>
                      <option value="middle_east">Middle East</option>
                      <option value="africa">Africa</option>
                      <option value="oceania">Oceania (Australia/NZ)</option>
                      <option value="uk">United Kingdom</option>
                      <option value="france">France</option>
                      <option value="germany">Germany</option>
                      <option value="italy">Italy</option>
                      <option value="spain">Spain</option>
                      <option value="japan">Japan</option>
                      <option value="south_korea">South Korea</option>
                      <option value="china">China</option>
                      <option value="india">India</option>
                      <option value="bollywood">Bollywood</option>
                      <option value="nordic">Nordic Countries</option>
                      <option value="eastern_europe">Eastern Europe</option>
                    </select>
                  </div>
                </div>

                <div className="mt-6 space-y-2">
                  <label className="block text-sm font-semibold text-foreground">
                    Special Preferences
                  </label>
                  <input
                    type="text"
                    value={customization.specialPreferences}
                    onChange={(e) =>
                      setCustomization((prev) => ({
                        ...prev,
                        specialPreferences: e.target.value,
                      }))
                    }
                    placeholder="e.g., strong female leads, minimal violence, foreign films, specific directors"
                    className="w-full px-3 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-colors text-sm"
                  />
                  <p className="text-xs text-muted-foreground">
                    Describe any specific themes, elements, or preferences you'd
                    like to see
                  </p>
                </div>

                {/* Active Filters Display */}
                {(customization.mood ||
                  customization.era ||
                  customization.contentRating ||
                  customization.popularity ||
                  customization.language ||
                  customization.region ||
                  customization.specialPreferences) && (
                  <div className="mt-6 p-4 bg-primary/5 border border-primary/20 rounded-lg">
                    <h4 className="text-sm font-semibold mb-2 text-primary">
                      Active Filters:
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {customization.mood && (
                        <span className="bg-primary/10 text-primary text-xs px-2 py-1 rounded-full">
                          Mood: {customization.mood}
                        </span>
                      )}
                      {customization.era && (
                        <span className="bg-primary/10 text-primary text-xs px-2 py-1 rounded-full">
                          Era: {customization.era}
                        </span>
                      )}
                      {customization.contentRating && (
                        <span className="bg-primary/10 text-primary text-xs px-2 py-1 rounded-full">
                          Rating: {customization.contentRating}
                        </span>
                      )}
                      {customization.popularity && (
                        <span className="bg-primary/10 text-primary text-xs px-2 py-1 rounded-full">
                          Style: {customization.popularity}
                        </span>
                      )}
                      {customization.language && (
                        <span className="bg-primary/10 text-primary text-xs px-2 py-1 rounded-full">
                          Language: {customization.language}
                        </span>
                      )}
                      {customization.region && (
                        <span className="bg-primary/10 text-primary text-xs px-2 py-1 rounded-full">
                          Region: {customization.region}
                        </span>
                      )}
                      {customization.specialPreferences && (
                        <span className="bg-primary/10 text-primary text-xs px-2 py-1 rounded-full">
                          Special:{" "}
                          {customization.specialPreferences.substring(0, 20)}...
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Action Section */}
        <section className="py-6 bg-card/50">
          <div className="container mx-auto px-4">
            <div className="text-center">
              {!selectedMovie ? (
                <div className="text-muted-foreground">
                  <p className="text-sm mb-2">
                    👆 Search and select a movie above to get started
                  </p>
                </div>
              ) : (
                <>
                  <button
                    onClick={getRecommendations}
                    disabled={!selectedMovie || isLoadingRecommendations}
                    className="px-8 py-3 bg-primary hover:bg-primary/90 disabled:bg-muted disabled:text-muted-foreground text-primary-foreground font-semibold rounded-xl transition-all duration-200 disabled:cursor-not-allowed hover:scale-105 active:scale-95 disabled:hover:scale-100"
                  >
                    {isLoadingRecommendations ? (
                      <div className="flex items-center gap-2">
                        <div className="animate-spin rounded-full h-5 w-5 border-2 border-current border-t-transparent"></div>
                        <span>Analyzing with AI...</span>
                      </div>
                    ) : (
                      <span className="flex items-center gap-2">
                        <span>Get AI Recommendations</span>
                        <span className="text-lg">✨</span>
                      </span>
                    )}
                  </button>

                  {/* Additional guidance for movies with limited data */}
                  {selectedMovie &&
                    (!selectedMovie.overview ||
                      selectedMovie.overview.length < 20) && (
                      <div className="mt-4 max-w-md mx-auto">
                        <p className="text-xs text-muted-foreground">
                          💡 Tip: For better recommendations, try selecting a
                          movie with more detailed plot information
                        </p>
                      </div>
                    )}
                </>
              )}
            </div>
          </div>
        </section>

        {/* Error Section */}
        {error && (
          <section className="py-4">
            <div className="container mx-auto px-4">
              <div className="max-w-2xl mx-auto">
                <div className="bg-destructive/10 border-2 border-destructive/20 text-destructive px-4 py-3 rounded-xl">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">⚠️</span>
                    <span className="font-medium text-sm">{error}</span>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Recommendations Section */}
        {recommendations && (
          <section className="py-8">
            <div className="container mx-auto px-4">
              <div className="max-w-7xl mx-auto">
                {/* Target Movie Header */}
                <div className="text-center mb-8">
                  <h2 className="text-2xl font-bold mb-2">
                    Recommendations for "{recommendations.targetMovie.title}"
                  </h2>
                  <p className="text-muted-foreground">
                    Found {recommendations.recommendations.length} personalized
                    recommendations
                  </p>
                </div>

                {/* Recommendations Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {recommendations.recommendations.map((rec) => (
                    <div
                      key={rec.movie.id}
                      className="bg-card border border-border rounded-xl overflow-hidden hover:shadow-xl hover:scale-105 transition-all duration-300 group"
                    >
                      {rec.movie.poster ? (
                        <div className="relative overflow-hidden">
                          <img
                            src={rec.movie.poster}
                            alt={rec.movie.title}
                            className="w-full h-64 object-cover group-hover:scale-110 transition-transform duration-500"
                          />
                          <div className="absolute top-3 left-3">
                            <span className="bg-primary text-primary-foreground text-xs font-bold px-2 py-1 rounded-full">
                              #{rec.rank}
                            </span>
                          </div>
                          <div className="absolute top-3 right-3">
                            <span className="bg-green-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                              {Math.round(rec.similarity * 100)}% match
                            </span>
                          </div>
                        </div>
                      ) : (
                        <div className="w-full h-64 bg-muted flex items-center justify-center">
                          <span className="text-muted-foreground">
                            No Image
                          </span>
                        </div>
                      )}

                      <div className="p-4">
                        <h3 className="font-bold text-lg mb-1 line-clamp-2 group-hover:text-primary transition-colors">
                          {rec.movie.title}
                        </h3>
                        <p className="text-muted-foreground text-sm mb-3">
                          {rec.movie.year} • {rec.movie.rating}
                        </p>

                        {rec.movie.genres && rec.movie.genres.length > 0 && (
                          <div className="flex flex-wrap gap-1 mb-3">
                            {rec.movie.genres
                              .slice(0, 3)
                              .map((genre, index) => (
                                <span
                                  key={index}
                                  className="bg-secondary text-secondary-foreground text-xs px-2 py-1 rounded-full"
                                >
                                  {genre}
                                </span>
                              ))}
                          </div>
                        )}

                        {rec.movie.overview && (
                          <p className="text-muted-foreground text-xs mb-3 line-clamp-2">
                            {rec.movie.overview}
                          </p>
                        )}

                        <div className="border-t border-border pt-3">
                          <p className="text-xs font-semibold mb-2 flex items-center gap-1">
                            <span>💡</span>
                            Why this matches:
                          </p>
                          <ul className="text-xs text-muted-foreground space-y-1">
                            {rec.reasons.slice(0, 2).map((reason, index) => (
                              <li
                                key={index}
                                className="flex items-start gap-1"
                              >
                                <span className="text-primary mt-0.5 text-xs">
                                  •
                                </span>
                                <span className="line-clamp-1">{reason}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}
      </div>
    </Layout>
  );
};

export default AIRecommender;
