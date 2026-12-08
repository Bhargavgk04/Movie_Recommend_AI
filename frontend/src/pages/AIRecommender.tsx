import { useState, useEffect, useRef } from "react";
import { Layout } from "@/components/layout/Layout";
import { grokClient } from "@/services/grokClient";
import { Sparkles, Brain, Search, Info, RotateCcw, Globe, Cpu, Zap, Layers } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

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
  talent: string;
  remakeStrategy: 'all' | 'no_remakes' | 'prioritize_original';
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
  socialDiscourse?: string;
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
  const [isThinking, setIsThinking] = useState(false);
  const [thinkingStep, setThinkingStep] = useState<string>("");
  const [searchInsights, setSearchInsights] = useState<string[]>([]);
  const [searchSources, setSearchSources] = useState<string[]>([]);

  const [customization, setCustomization] = useState<CustomizationOptions>({
    mood: "",
    era: "",
    contentRating: "",
    popularity: "",
    language: "",
    region: "",
    specialPreferences: "",
    talent: "",
    remakeStrategy: "all",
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

      const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      const searchUrl = `${baseUrl}/movies/suggestions?q=${encodeURIComponent(query)}&limit=15`;

      const response = await fetch(searchUrl, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        }
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Search failed (${response.status}): ${errorText}`);
      }

      const data = await response.json();

      let movies = [];
      if (data.success && Array.isArray(data.data)) {
        movies = data.data.map((movie: any) => ({
          id: movie._id,
          title: movie.movie_name,
          year: movie.year?.toString() || 'Unknown',
          rating: movie.rating > 0 ? `⭐ ${movie.rating.toFixed(1)}` : 'Not Rated',
          overview: movie.overview || '',
          poster: movie.poster_url,
          displayText: `${movie.movie_name} (${movie.year || 'Unknown'})`,
          canRecommend: movie.overview && movie.overview.length > 20,
          source: movie._id.startsWith('tmdb_') ? 'TMDB' : 'Database'
        }));
      }

      setSearchResults(movies);
      setShowDropdown(movies.length > 0);

    } catch (err) {
      console.error("❌ Search error:", err);
      setError(err instanceof Error ? err.message : "An unexpected error occurred.");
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

    if (error && searchQuery.trim()) {
      setError(null);
    }

    if (searchQuery.trim() && !selectedMovie) {
      searchTimeoutRef.current = setTimeout(() => {
        searchMovies(searchQuery.trim());
      }, 300);
    } else if (!searchQuery.trim()) {
      setSearchResults([]);
      setShowDropdown(false);
      setError(null);
    }

    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [searchQuery, error]);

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

    const validationError = validateMovieForRecommendations(selectedMovie);
    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setIsLoadingRecommendations(true);
      setIsThinking(true);
      setError(null);
      setRecommendations(null);

      setThinkingStep("Scanning global cinematic archives & latest trivia...");
      const searchData = await grokClient.simulateInternetSearch(selectedMovie.title);
      setSearchInsights(searchData.insights);
      setSearchSources(searchData.sources);
      await new Promise(r => setTimeout(r, 1000));

      setThinkingStep("Deconstructing Cinematic DNA & Narrative Tropes...");
      const dna = await grokClient.analyzeMovieDNA(selectedMovie.title, selectedMovie.overview);

      setThinkingStep("Retrieving deep thematic candidates from TMDB...");
      const requestBody = {
        movieName: selectedMovie.title,
        movieId: selectedMovie.id,
        overview: selectedMovie.overview,
        year: selectedMovie.year,
        rating: selectedMovie.rating,
        limit: 30,
        customization: {
          ...customization,
          specialPreferences: [customization.specialPreferences, ...dna.thematicMarkers].filter(Boolean).join(", ")
        },
      };

      const response = await fetch("http://localhost:5000/api/ai-recommender", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Backend search failed (${response.status})`);
      }
      const data: ApiResponse = await response.json();

      if (!data.success || !data.recommendations.length) {
        throw new Error("No candidates found for this Plot DNA. Try a different movie.");
      }

      setThinkingStep("AI Reasoning & Competitive Plot Ranking...");
      const rawCandidates = data.recommendations.map(r => ({
        id: r.movie.id,
        title: r.movie.title,
        year: r.movie.year,
        rating: r.movie.rating,
        overview: r.movie.overview,
        poster: r.movie.poster,
        genres: r.movie.genres,
        originalItem: r
      }));

      let topPicks = await grokClient.rankCandidates(selectedMovie.title, dna, rawCandidates, customization);

      // Fallback if AI ranking fails or returns no results
      if (!topPicks || topPicks.length === 0) {
        console.warn("AI ranking returned no results, falling back to algorithmic order");
        topPicks = rawCandidates.slice(0, 5);
      }

      setThinkingStep("Refining selections with Grok Narrative Deep-Dive...");

      // Parallelize enrichment for speed
      const refinedRecommendations = await Promise.all(topPicks.map(async (movie, i) => {
        const [reason, discourse] = await Promise.all([
          grokClient.getReason(movie.title),
          grokClient.getPlotSimilarityDiscussion(selectedMovie.title, movie.title)
        ]);

        return {
          rank: i + 1,
          movie: {
            id: movie.id || `rec-${i}`,
            title: movie.title,
            year: movie.year?.toString() || "Unknown",
            rating: movie.rating || "N/A",
            overview: movie.overview,
            poster: movie.poster,
            genres: movie.genres || []
          },
          similarity: 0.95 - (i * 0.02),
          reasons: [reason, ...(movie.originalItem?.reasons || [])].slice(0, 3),
          socialDiscourse: discourse,
          analysisMethod: "Grok Reasoning-First"
        };
      }));

      const finalResponse: RecommendationResponse = {
        targetMovie: {
          id: selectedMovie.id,
          title: selectedMovie.title,
          year: selectedMovie.year,
          rating: selectedMovie.rating,
          overview: selectedMovie.overview,
          poster: selectedMovie.poster,
          source: selectedMovie.source || "TMDB"
        },
        recommendations: refinedRecommendations,
        metadata: {
          analysisTime: "Deep Scan",
          totalMoviesAnalyzed: data.recommendations.length,
          recommendationsFound: refinedRecommendations.length,
          aiModel: "Grok x-ai/grok-4-1-fast",
          timestamp: new Date().toISOString()
        }
      };

      setRecommendations(finalResponse);

      setIsThinking(false);
      setThinkingStep("");
    } catch (err) {
      console.error("Recommendation error:", err);
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setRecommendations(null);
      setIsThinking(false);
      setThinkingStep("");
    } finally {
      setIsLoadingRecommendations(false);
    }
  };

  return (
    <Layout>
      <div className="min-h-screen bg-background text-foreground font-sans selection:bg-primary/20 selection:text-white pb-32 relative overflow-hidden bg-mesh-dark">
        <div className="aether-grain" />

        {/* Billboard Section */}
        {!selectedMovie ? (
          <section className="relative w-full min-h-[95vh] flex items-center overflow-visible py-24">
            <div className="container mx-auto px-10 relative z-30">
              <div className="grid lg:grid-cols-2 gap-32 items-center">
                <motion.div
                  initial={{ opacity: 0, x: -50 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                  className="text-left"
                >
                  <div className="flex items-center gap-4 mb-10">
                    <div className="h-[1px] w-12 bg-primary" />
                    <span className="text-[10px] font-black tracking-[0.5em] uppercase text-primary text-atomic">Aether Engine 1.0</span>
                  </div>

                  <h1 className="text-[clamp(4rem,10vw,11rem)] leading-[0.85] mb-8 tracking-tighter">
                    Cinema<br />
                    <span className="text-primary text-atomic">Redefined</span>
                  </h1>

                  <p className="max-w-md text-xl text-muted-foreground mb-12 font-medium leading-relaxed border-l border-white/10 pl-8">
                    Stop scrolling. Start discovering. Our neural engine maps the deep thematic intersections of cinema to find your next obsession.
                  </p>

                  <div className="flex gap-6">
                    <div className="w-12 h-12 rounded-full border border-white/10 flex items-center justify-center animate-bounce">
                      <div className="w-1 h-1 bg-white rounded-full" />
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-[0.3em] self-center opacity-40">Scroll to explore manual override</span>
                  </div>
                </motion.div>

                <div className="relative">
                  <div ref={searchContainerRef} className="relative z-50">
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.3 }}
                      className="group"
                    >
                      <div className="flex items-center gap-4 mb-4">
                        <Search className="w-5 h-5 text-primary" />
                        <span className="text-[10px] font-black uppercase tracking-[0.3em] text-white/40">Command Console</span>
                      </div>

                      <div className="relative">
                        <input
                          type="text"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          onFocus={() => searchResults.length > 0 && setShowDropdown(true)}
                          placeholder="INPUT MOVIE TITLE..."
                          className="command-input"
                        />
                        {isSearching && (
                          <div className="absolute right-6 top-1/2 -translate-y-1/2">
                            <RotateCcw className="w-6 h-6 text-primary animate-spin" />
                          </div>
                        )}
                      </div>

                      <AnimatePresence>
                        {showDropdown && searchResults.length > 0 && (
                          <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.98 }}
                            className="absolute top-full left-0 right-0 mt-4 aether-dropdown p-4"
                          >
                            <div className="flex items-center justify-between mb-4 px-2">
                              <span className="text-[9px] font-black text-primary uppercase tracking-[0.3em]">Historical Archive</span>
                              <span className="text-[9px] text-white/30 uppercase">{searchResults.length} Matches</span>
                            </div>
                            <div className="grid gap-2">
                              {searchResults.map((movie) => (
                                <button
                                  key={movie.id}
                                  onClick={() => selectMovie(movie)}
                                  className="flex items-center gap-6 p-4 hover:bg-white/5 transition-all text-left group/item border border-transparent hover:border-white/5"
                                >
                                  <span className="text-[10px] font-black text-white/20 group-hover/item:text-primary transition-colors">0{searchResults.indexOf(movie) + 1}</span>
                                  <div className="flex-1">
                                    <h3 className="text-lg font-bold uppercase tracking-tight group-hover/item:text-atomic transition-all">{movie.title}</h3>
                                    <p className="text-[10px] text-white/40 font-bold uppercase tracking-widest">{movie.year} // {movie.rating}</p>
                                  </div>
                                  <Zap className="w-4 h-4 text-primary opacity-0 group-hover/item:opacity-100 transition-opacity" />
                                </button>
                              ))}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  </div>

                  {/* Decorative Elements */}
                  <div className="absolute -top-20 -right-20 w-64 h-64 bg-primary/10 blur-[120px] rounded-full -z-10" />
                  <div className="absolute -bottom-40 -left-60 text-[12rem] font-display opacity-[0.01] pointer-events-none select-none uppercase leading-none whitespace-nowrap">
                    Aether<br />Engine
                  </div>
                </div>
              </div>
            </div>
          </section>
        ) : (
          <section className="relative w-full pt-40 pb-20">
            <div className="container mx-auto px-10 relative z-30">
              <div className="flex flex-col lg:flex-row gap-20 items-start max-w-7xl mx-auto">
                <motion.div
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="w-full lg:w-1/3 aspect-[2/3] obsidian-card shadow-2xl overflow-hidden"
                >
                  {selectedMovie.poster ? (
                    <img src={selectedMovie.poster} alt={selectedMovie.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full bg-secondary flex items-center justify-center"><Info className="w-16 h-16 text-white/10" /></div>
                  )}
                  <div className="absolute bottom-0 left-0 right-0 p-8 bg-gradient-to-t from-black to-transparent">
                    <span className="px-3 py-1 bg-primary text-[9px] font-black uppercase tracking-widest text-white mb-2 inline-block">Seed Movie</span>
                    <h3 className="text-3xl font-display text-white truncate">{selectedMovie.title}</h3>
                  </div>
                </motion.div>

                <div className="flex-1 lg:pt-10">
                  <div className="flex items-center gap-6 mb-12">
                    <button
                      onClick={clearSelection}
                      className="text-[10px] font-black text-primary hover:bg-white hover:text-black px-4 py-2 border border-primary transition-all uppercase tracking-[0.3em] flex items-center gap-2"
                    >
                      <RotateCcw className="w-3 h-3" />
                      Eject Media
                    </button>
                    <div className="h-[1px] flex-1 bg-white/5" />
                  </div>

                  <h1 className="text-7xl md:text-[8rem] font-display leading-[0.8] mb-10 tracking-tighter uppercase text-white">
                    {selectedMovie.title}
                  </h1>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
                    {[
                      { l: "Timeline", v: selectedMovie.year },
                      { l: "Safety Rank", v: selectedMovie.rating },
                      { l: "Source Node", v: selectedMovie.source },
                      { l: "Similarity Core", v: "1.000" }
                    ].map(stat => (
                      <div key={stat.l}>
                        <p className="text-[9px] font-black uppercase tracking-[0.4em] text-white/40 mb-1">{stat.l}</p>
                        <p className="text-lg font-bold uppercase tracking-tight text-white">{stat.v}</p>
                      </div>
                    ))}
                  </div>

                  <p className="text-xl text-white/60 leading-relaxed font-medium">
                    {selectedMovie.overview}
                  </p>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Professional Step Bar */}
        <div className="sticky top-0 z-40 bg-background/95 border-y border-white/5 py-6 shadow-2xl overflow-visible">
          <div className="container mx-auto px-10 flex justify-between items-center max-w-5xl">
            {[
              { id: 1, label: "Acquisition", complete: !!selectedMovie, active: !selectedMovie },
              { id: 2, label: "Calibration", complete: !!recommendations, active: !!selectedMovie && !recommendations && !isThinking },
              { id: 3, label: "Extraction", complete: false, active: isThinking || !!recommendations }
            ].map((step) => (
              <div key={step.id} className="flex items-center gap-6">
                <div className={`w-8 h-8 flex items-center justify-center text-[10px] font-black transition-all duration-500 border ${step.active ? "bg-primary border-primary text-white shadow-lg" : step.complete ? "border-primary/40 text-primary" : "border-white/10 text-white/20"}`}>
                  0{step.id}
                </div>
                <div className="flex flex-col">
                  <span className={`text-[9px] uppercase tracking-[0.4em] font-black transition-colors ${step.active ? "text-white" : "text-white/20"}`}>{step.label}</span>
                </div>
                {step.id < 3 && <div className="hidden md:block w-32 h-[1px] bg-white/5 mx-4" />}
              </div>
            ))}
          </div>
        </div>

        <main className="container mx-auto px-10 mt-32 relative z-30">
          {selectedMovie && !recommendations && !isThinking && (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-6xl mx-auto"
            >
              <div className="bg-secondary p-12 md:p-20 border border-white/5 relative">
                <div className="flex flex-col xl:flex-row items-center justify-between gap-12 mb-20">
                  <div className="flex items-center gap-8">
                    <div className="w-16 h-16 flex items-center justify-center bg-white/5 border border-white/10">
                      <Cpu className="w-8 h-8 text-primary" />
                    </div>
                    <div>
                      <h2 className="text-4xl font-display tracking-wider">Calibration Matrix</h2>
                      <p className="text-[10px] text-white/30 font-black uppercase tracking-[0.4em] mt-1">Configure neural extraction weights</p>
                    </div>
                  </div>
                  <button
                    onClick={getRecommendations}
                    disabled={isLoadingRecommendations}
                    className="btn-aether-primary px-16"
                  >
                    <span>Begin Extraction</span>
                    <Zap className="ml-4 w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-12 gap-y-16">
                  {[
                    { label: "Atmosphere", key: "mood", options: ["uplifting", "intense", "thoughtful", "light", "dark", "romantic", "adventurous"] },
                    { label: "Period", key: "era", options: ["classic", "golden", "modern", "contemporary", "recent"] },
                    { label: "Audience", key: "contentRating", options: ["family", "teen", "mature", "adult"] },
                    { label: "Market Density", key: "popularity", options: ["mainstream", "hidden", "critically_acclaimed", "cult_classics"] },
                    { label: "Language Node", key: "language", options: ["english", "spanish", "french", "german", "japanese", "korean", "hindi"] },
                    { label: "Regional Context", key: "region", options: ["north_america", "europe", "asia", "latin_america", "middle_east", "africa", "india"] },
                  ].map((field) => (
                    <div key={field.key} className="space-y-6">
                      <label className="block text-[9px] font-black uppercase tracking-[0.5em] text-white/40">{field.label}</label>
                      <div className="relative">
                        <select
                          value={(customization as any)[field.key]}
                          onChange={(e) => setCustomization(prev => ({ ...prev, [field.key]: e.target.value }))}
                          className="w-full bg-transparent border-b border-white/10 py-4 focus:border-primary transition-all focus:outline-none appearance-none cursor-pointer text-sm font-bold uppercase tracking-widest text-white"
                        >
                          <option value="" className="bg-secondary text-white/40 italic">UNSPECIFIED</option>
                          {field.options.map(opt => <option key={opt} value={opt} className="bg-secondary text-white uppercase">{opt.replace('_', ' ')}</option>)}
                        </select>
                        <Layers className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 text-white/20 pointer-events-none" />
                      </div>
                    </div>
                  ))}

                  <div className="space-y-6">
                    <label className="block text-[9px] font-black uppercase tracking-[0.5em] text-white/40">Thematic Seed</label>
                    <input
                      type="text"
                      value={customization.specialPreferences}
                      onChange={(e) => setCustomization(prev => ({ ...prev, specialPreferences: e.target.value }))}
                      placeholder="ENTER DIRECTIVES..."
                      className="w-full bg-transparent border-b border-white/10 py-4 focus:border-primary transition-all focus:outline-none text-sm font-bold uppercase tracking-widest text-white placeholder:text-white/10"
                    />
                  </div>

                  <div className="space-y-6">
                    <label className="block text-[9px] font-black uppercase tracking-[0.5em] text-white/40">Talent Module</label>
                    <input
                      type="text"
                      value={customization.talent}
                      onChange={(e) => setCustomization(prev => ({ ...prev, talent: e.target.value }))}
                      placeholder="ENTER IDENTIFIERS..."
                      className="w-full bg-transparent border-b border-white/10 py-4 focus:border-primary transition-all focus:outline-none text-sm font-bold uppercase tracking-widest text-white placeholder:text-white/10"
                    />
                  </div>

                  <div className="space-y-6">
                    <label className="block text-[9px] font-black uppercase tracking-[0.5em] text-white/40">Media Policy</label>
                    <div className="relative">
                      <select
                        value={customization.remakeStrategy}
                        onChange={(e) => setCustomization(prev => ({ ...prev, remakeStrategy: e.target.value as any }))}
                        className="w-full bg-transparent border-b border-white/10 py-4 focus:border-primary transition-all focus:outline-none appearance-none cursor-pointer text-sm font-bold uppercase tracking-widest text-white"
                      >
                        <option value="all" className="bg-secondary uppercase">All Media</option>
                        <option value="no_remakes" className="bg-secondary uppercase">No Duplicates</option>
                        <option value="prioritize_original" className="bg-secondary uppercase">Prioritize Originals</option>
                      </select>
                      <Layers className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 text-white/20 pointer-events-none" />
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          <AnimatePresence>
            {isThinking && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[100] flex items-center justify-center bg-background p-10"
              >
                <div className="aether-grain" />
                <div className="max-w-5xl w-full relative">
                  <div className="flex flex-col md:flex-row items-center justify-between gap-12 mb-20 border-b border-white/5 pb-12">
                    <div className="text-left">
                      <span className="text-primary font-black uppercase tracking-[0.5em] text-[10px] mb-4 block">System Status // Extracting</span>
                      <h2 className="text-7xl md:text-9xl font-display uppercase tracking-tighter text-white leading-[0.8]">Neural<br />Processing</h2>
                    </div>
                    <div className="flex flex-col items-end">
                      <Brain className="w-16 h-16 text-primary mb-4 animate-pulse" />
                      <div className="h-2 w-48 bg-white/5 overflow-hidden">
                        <motion.div
                          initial={{ x: "-100%" }}
                          animate={{ x: "100%" }}
                          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                          className="w-full h-full bg-primary"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                    <div className="space-y-8">
                      <p className="text-3xl font-bold tracking-tight text-white/80 leading-tight">"{thinkingStep}"</p>
                      <div className="flex flex-wrap gap-4">
                        {searchSources.map(s => <span key={s} className="px-3 py-1 bg-white/5 border border-white/10 text-[9px] font-black uppercase tracking-widest text-white/40">{s} Node</span>)}
                      </div>
                    </div>
                    <div className="space-y-6">
                      {searchInsights.map((insight, i) => (
                        <motion.div
                          key={i}
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.1 }}
                          className="p-6 bg-secondary border-l-2 border-primary/50"
                        >
                          <p className="text-sm font-medium text-white/70 leading-relaxed italic">"{insight}"</p>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {recommendations && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-56"
            >
              <div className="max-w-full">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-20 border-b border-white/5 pb-10">
                  <div className="text-left">
                    <span className="text-primary font-black uppercase tracking-[0.5em] text-[10px] mb-4 block">Extraction Complete // Tier 1 Matches</span>
                    <h2 className="text-8xl md:text-[10rem] font-display uppercase tracking-tighter leading-[0.8] text-white">The Results</h2>
                  </div>
                  <div className="flex flex-col items-end">
                    <span className="text-xs font-black uppercase tracking-[0.3em] text-white/30 mb-2">System Confidence</span>
                    <span className="text-6xl md:text-9xl font-display text-atomic text-primary leading-none">99<span className="text-white/10">%</span></span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-8">
                  {recommendations.recommendations.map((rec, idx) => (
                    <motion.div
                      key={rec.movie.id}
                      initial={{ opacity: 0, y: 30 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.1, duration: 0.6 }}
                      className="group"
                    >
                      <div className="obsidian-card aspect-[2/3] mb-6 group-hover:scale-[1.02] transition-all cursor-pointer">
                        {rec.movie.poster ? (
                          <img src={rec.movie.poster} alt={rec.movie.title} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-secondary"><Info className="w-10 h-10 text-white/5" /></div>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-60" />
                        <div className="absolute top-4 left-4">
                          <span className="px-2 py-1 bg-primary text-[8px] font-black text-white uppercase tracking-widest">{Math.round(rec.similarity * 100)}% MATCH</span>
                        </div>
                      </div>
                      <div className="space-y-1">
                        <h4 className="font-display text-2xl uppercase tracking-wider group-hover:text-primary transition-colors text-white truncate">{rec.movie.title}</h4>
                        <p className="text-[10px] text-white/30 font-black uppercase tracking-[0.2em]">{rec.movie.year} // {rec.movie.rating}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Editorial Analysis Section */}
              <div className="relative">
                <div className="text-left mb-32 border-l-4 border-primary pl-10">
                  <span className="text-primary font-black uppercase tracking-[0.5em] text-[10px] mb-4 block">Thematic Analysis Nodes</span>
                  <h3 className="text-7xl md:text-9xl font-display uppercase tracking-tighter text-white leading-[0.8]">Narrative<br /><span className="text-atomic text-primary italic">Deep Dive</span></h3>
                </div>

                <div className="grid grid-cols-1 gap-40">
                  {recommendations.recommendations.map((rec, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0 }}
                      whileInView={{ opacity: 1 }}
                      viewport={{ once: true, margin: "-100px" }}
                      className="grid lg:grid-cols-12 gap-16 items-start"
                    >
                      <div className="lg:col-span-5 relative group">
                        <div className="absolute -inset-4 bg-primary/10 blur-[100px] opacity-0 group-hover:opacity-100 transition-opacity" />
                        <div className="relative aspect-[3/4] bg-secondary overflow-hidden shadow-[0_50px_100px_rgba(0,0,0,0.8)]">
                          {rec.movie.poster ? (
                            <img src={rec.movie.poster} alt={rec.movie.title} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center"><Info className="w-16 h-16 text-white/5" /></div>
                          )}
                        </div>
                        <div className="absolute -top-6 -right-6 w-20 h-20 bg-primary flex items-center justify-center font-display text-4xl text-white shadow-2xl">0{i + 1}</div>
                      </div>

                      <div className="lg:col-span-7 space-y-10 pt-4">
                        <div className="space-y-2">
                          <div className="flex items-center gap-4 mb-4">
                            <span className="text-[10px] font-black uppercase tracking-[0.4em] text-primary">{rec.analysisMethod}</span>
                            <div className="h-[1px] flex-1 bg-white/5" />
                          </div>
                          <h4 className="text-6xl md:text-8xl font-display uppercase tracking-tight text-white leading-none">{rec.movie.title}</h4>
                          <p className="text-xs font-black text-white/20 uppercase tracking-[0.3em]">{rec.movie.genres.join(" // ")}</p>
                        </div>

                        <div className="space-y-12">
                          {rec.reasons?.map((reason, j) => (
                            <div key={j} className="relative">
                              <p className="text-2xl md:text-3xl text-white/80 font-bold leading-[1.3] italic border-l border-white/10 pl-10">
                                "{reason}"
                              </p>
                            </div>
                          ))}

                          {rec.socialDiscourse && (
                            <div className="bg-primary/5 border-l-2 border-primary p-8 mt-10">
                              <span className="text-[10px] font-black uppercase tracking-[0.3em] text-primary mb-4 block">Cinematic Discourse</span>
                              <p className="text-sm md:text-base text-white/60 leading-relaxed font-medium">
                                {rec.socialDiscourse}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {selectedMovie && !recommendations && !isThinking && (
            <div className="mt-32 border-t border-white/5 pt-20 flex justify-center">
              <button
                onClick={getRecommendations}
                className="btn-aether-primary px-20 py-8 text-lg tracking-[0.5em] shadow-[0_40px_100px_rgba(255,62,62,0.2)]"
              >
                Energize Selection
              </button>
            </div>
          )}
        </main>

        {/* Footer Identifier */}
        <footer className="container mx-auto px-10 py-32 border-t border-white/5 mt-56 opacity-20">
          <div className="flex justify-between items-center">
            <span className="font-display text-4xl tracking-widest">MovieFlix</span>
            <span className="text-[10px] font-black uppercase tracking-[0.5em]">System Node // Global Cinematic Database</span>
          </div>
        </footer>

        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ y: 100, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 100, opacity: 0 }}
              className="fixed bottom-10 left-10 right-10 z-[200] max-w-xl mx-auto"
            >
              <div className="bg-destructive text-white p-8 flex items-center gap-8 shadow-2xl">
                <div className="p-4 bg-white/10">
                  <RotateCcw className="w-8 h-8" />
                </div>
                <div className="flex-1">
                  <p className="text-[10px] font-black uppercase tracking-[0.5em] mb-2 opacity-60">System Fault Detected</p>
                  <p className="text-lg font-bold uppercase tracking-tight leading-tight">{error}</p>
                </div>
                <button onClick={() => setError(null)} className="p-2 hover:bg-white/10 transition-colors uppercase font-black text-[10px] tracking-widest">Acknowledge</button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Layout>
  );
};

export default AIRecommender;
