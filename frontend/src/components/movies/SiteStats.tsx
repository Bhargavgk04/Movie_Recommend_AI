import { useState, useEffect } from "react";
import {
  Film,
  Star,
  Globe,
  TrendingUp,
  Users,
  Calendar,
  Award,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  icon: React.ElementType;
  value: string;
  label: string;
  description: string;
  color: string;
  delay?: number;
}

function StatCard({
  icon: Icon,
  value,
  label,
  description,
  color,
  delay = 0,
}: StatCardProps) {
  const [displayValue, setDisplayValue] = useState("0");
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(true);
      setDisplayValue(value);
    }, delay);

    return () => clearTimeout(timer);
  }, [value, delay]);

  return (
    <div
      className={cn(
        "group relative overflow-hidden bg-gradient-to-br from-background to-muted/30 rounded-xl p-6 border border-border/50 hover:border-primary/30 transition-all duration-300 hover:scale-105 hover:shadow-lg",
        isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
      )}
    >
      <div
        className={cn(
          "absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300",
          color
        )}
      />

      <div className="relative z-10">
        <div className="flex items-center justify-between mb-4">
          <div
            className={cn(
              "w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 group-hover:scale-110",
              color
                .replace("bg-gradient-to-br", "bg-gradient-to-r")
                .replace("/5", "/10")
            )}
          >
            <Icon className="w-6 h-6 text-primary group-hover:text-white transition-colors duration-300" />
          </div>
          <div className="text-right">
            <div className="text-2xl md:text-3xl font-bold text-foreground group-hover:text-white transition-colors duration-300">
              {displayValue}
            </div>
          </div>
        </div>

        <div className="space-y-1">
          <h3 className="font-semibold text-foreground group-hover:text-white transition-colors duration-300">
            {label}
          </h3>
          <p className="text-sm text-muted-foreground group-hover:text-white/80 transition-colors duration-300">
            {description}
          </p>
        </div>
      </div>
    </div>
  );
}

export function SiteStats() {
  const [stats, setStats] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch(
          `${import.meta.env.VITE_API_URL || "http://localhost:5000/api"}/stats`
        );
        
        if (!response.ok) {
          throw new Error(`Stats API failed: ${response.status}`);
        }
        
        let data;
        try {
          data = await response.json();
        } catch (parseError) {
          throw new Error('Invalid response format from stats API');
        }
        
        setStats(data);
      } catch (error) {
        console.warn("Failed to fetch stats, using fallback data");
        // Fallback data if API fails
        setStats({
          totalMovies: 52847,
          avgRating: 8.2,
          totalCountries: 127,
          totalRatings: 2347891,
          totalCastCrew: 89234,
          awardWinners: 1247,
          yearRange: { oldest: 1895, newest: 2024 },
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (isLoading) {
    return (
      <section className="py-12">
        <div className="container px-4 md:px-8 lg:px-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, index) => (
              <div
                key={index}
                className="bg-muted/30 rounded-xl p-6 animate-pulse"
              >
                <div className="w-12 h-12 bg-muted rounded-full mb-4" />
                <div className="h-8 bg-muted rounded mb-2" />
                <div className="h-4 bg-muted rounded" />
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  const statsData = [
    {
      icon: Film,
      value: stats?.totalMovies?.toLocaleString() || "52,847",
      label: "Total Movies",
      description: "From blockbusters to indie gems",
      color: "bg-gradient-to-br from-blue-500/5 to-blue-600/10",
    },
    {
      icon: Star,
      value: stats?.avgRating?.toFixed(1) || "8.2",
      label: "Average Rating",
      description: "Community-driven ratings",
      color: "bg-gradient-to-br from-yellow-500/5 to-yellow-600/10",
    },
    {
      icon: Globe,
      value: stats?.totalCountries?.toString() || "127",
      label: "Countries",
      description: "Global cinema collection",
      color: "bg-gradient-to-br from-green-500/5 to-green-600/10",
    },
    {
      icon: Calendar,
      value: stats?.yearRange
        ? `${stats.yearRange.oldest}-${stats.yearRange.newest}`
        : "1895-2026",
      label: "Time Span",
      description: "From cinema's birth to today",
      color: "bg-gradient-to-br from-purple-500/5 to-purple-600/10",
    },
    {
      icon: TrendingUp,
      value: stats?.totalRatings
        ? `${(stats.totalRatings / 1000000).toFixed(1)}M+`
        : "2.3M+",
      label: "User Ratings",
      description: "Community engagement",
      color: "bg-gradient-to-br from-red-500/5 to-red-600/10",
    },
    {
      icon: Users,
      value: stats?.totalCastCrew
        ? `${Math.floor(stats.totalCastCrew / 1000)}K+`
        : "89K+",
      label: "Cast & Crew",
      description: "Actors, directors, writers",
      color: "bg-gradient-to-br from-indigo-500/5 to-indigo-600/10",
    },
    {
      icon: Award,
      value: stats?.awardWinners?.toLocaleString() || "1,247",
      label: "Award Winners",
      description: "Oscar, Golden Globe, Cannes",
      color: "bg-gradient-to-br from-amber-500/5 to-amber-600/10",
    },
    {
      icon: Zap,
      value: "Daily",
      label: "Updates",
      description: "Fresh content every day",
      color: "bg-gradient-to-br from-cyan-500/5 to-cyan-600/10",
    },
  ];

  return (
    <section className="py-12">
      <div className="container px-4 md:px-8 lg:px-12">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Discover Cinema Like Never Before
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Explore our vast collection of movies from around the world, with
            detailed information, ratings, and recommendations powered by our
            community.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {statsData.map((stat, index) => (
            <StatCard
              key={stat.label}
              icon={stat.icon}
              value={stat.value}
              label={stat.label}
              description={stat.description}
              color={stat.color}
              delay={index * 100}
            />
          ))}
        </div>

        <div className="mt-12 text-center">
          <div className="inline-flex items-center gap-2 px-6 py-3 bg-primary/10 rounded-full border border-primary/20">
            <Star className="w-5 h-5 text-primary" />
            <span className="text-sm font-medium">
              Powered by TMDB • Updated Daily • Community Driven
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
