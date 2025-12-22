import { useState } from 'react';
import { ChevronDown, ChevronUp, X, SlidersHorizontal } from 'lucide-react';
import { cn } from '@/lib/utils';
import { SearchFilters, GENRES, LANGUAGE_MAP } from '@/types/movie';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';

interface FilterPanelProps {
  filters: SearchFilters;
  onFiltersChange: (filters: SearchFilters) => void;
  className?: string;
}

export function FilterPanel({ filters, onFiltersChange, className }: FilterPanelProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const updateFilter = <K extends keyof SearchFilters>(key: K, value: SearchFilters[K]) => {
    onFiltersChange({ ...filters, [key]: value });
  };

  const clearFilters = () => {
    onFiltersChange({
      query: filters.query,
      sortBy: 'popularity',
      sortOrder: 'desc',
    });
  };

  const hasActiveFilters = 
    (filters.genres?.length ?? 0) > 0 ||
    filters.yearFrom ||
    filters.yearTo ||
    filters.ratingMin ||
    filters.language;

  const currentYear = new Date().getFullYear();

  return (
    <div className={cn('space-y-4', className)}>
      {/* Desktop Filters */}
      <div className="hidden md:block">
        {/* Quick Filters Row */}
        <div className="flex flex-wrap items-center gap-3 pb-4">
          {/* Genre Multi-Select */}
          <div className="flex flex-wrap gap-2">
            {GENRES.slice(0, 8).map((genre) => (
              <button
                key={genre.id}
                onClick={() => {
                  const current = filters.genres || [];
                  const newGenres = current.includes(genre.id)
                    ? current.filter((id) => id !== genre.id)
                    : [...current, genre.id];
                  updateFilter('genres', newGenres.length ? newGenres : undefined);
                }}
                className={cn(
                  'px-3 py-1.5 rounded-full text-sm font-medium transition-colors',
                  filters.genres?.includes(genre.id)
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
                )}
              >
                {genre.name}
              </button>
            ))}
          </div>

          {/* More Filters Toggle */}
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsExpanded(!isExpanded)}
            className="ml-auto"
          >
            <SlidersHorizontal className="w-4 h-4 mr-2" />
            More Filters
            {isExpanded ? (
              <ChevronUp className="w-4 h-4 ml-2" />
            ) : (
              <ChevronDown className="w-4 h-4 ml-2" />
            )}
          </Button>

          {hasActiveFilters && (
            <Button variant="ghost" size="sm" onClick={clearFilters}>
              <X className="w-4 h-4 mr-1" />
              Clear
            </Button>
          )}
        </div>

        {/* Expanded Filters */}
        {isExpanded && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 p-4 bg-card rounded-lg border animate-fade-in">
            {/* Year Range */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Year Range</label>
              <div className="flex gap-2">
                <Select
                  value={filters.yearFrom?.toString() || ''}
                  onValueChange={(v) => updateFilter('yearFrom', v ? parseInt(v) : undefined)}
                >
                  <SelectTrigger className="h-9">
                    <SelectValue placeholder="From" />
                  </SelectTrigger>
                  <SelectContent>
                    {Array.from({ length: 46 }, (_, i) => currentYear - i).map((year) => (
                      <SelectItem key={year} value={year.toString()}>
                        {year}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select
                  value={filters.yearTo?.toString() || ''}
                  onValueChange={(v) => updateFilter('yearTo', v ? parseInt(v) : undefined)}
                >
                  <SelectTrigger className="h-9">
                    <SelectValue placeholder="To" />
                  </SelectTrigger>
                  <SelectContent>
                    {Array.from({ length: 46 }, (_, i) => currentYear - i).map((year) => (
                      <SelectItem key={year} value={year.toString()}>
                        {year}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Rating Min */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">
                Min Rating: {filters.ratingMin || 0}
              </label>
              <Slider
                value={[filters.ratingMin || 0]}
                onValueChange={([v]) => updateFilter('ratingMin', v || undefined)}
                min={0}
                max={10}
                step={0.5}
                className="py-2"
              />
            </div>

            {/* Language */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Language</label>
              <Select
                value={filters.language || ''}
                onValueChange={(v) => updateFilter('language', v || undefined)}
              >
                <SelectTrigger className="h-9">
                  <SelectValue placeholder="Any language" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Any language</SelectItem>
                  {Object.entries(LANGUAGE_MAP).map(([code, name]) => (
                    <SelectItem key={code} value={code}>
                      {name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Sort By */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Sort By</label>
              <Select
                value={`${filters.sortBy || 'popularity'}-${filters.sortOrder || 'desc'}`}
                onValueChange={(v) => {
                  const [sortBy, sortOrder] = v.split('-') as [SearchFilters['sortBy'], SearchFilters['sortOrder']];
                  onFiltersChange({ ...filters, sortBy, sortOrder });
                }}
              >
                <SelectTrigger className="h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="popularity-desc">Most Popular</SelectItem>
                  <SelectItem value="popularity-asc">Least Popular</SelectItem>
                  <SelectItem value="rating-desc">Highest Rated</SelectItem>
                  <SelectItem value="rating-asc">Lowest Rated</SelectItem>
                  <SelectItem value="year-desc">Newest First</SelectItem>
                  <SelectItem value="year-asc">Oldest First</SelectItem>
                  <SelectItem value="title-asc">A-Z</SelectItem>
                  <SelectItem value="title-desc">Z-A</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        )}
      </div>

      {/* Mobile Filters */}
      <div className="md:hidden">
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="outline" className="w-full">
              <SlidersHorizontal className="w-4 h-4 mr-2" />
              Filters
              {hasActiveFilters && (
                <span className="ml-2 px-2 py-0.5 bg-primary text-primary-foreground text-xs rounded-full">
                  {(filters.genres?.length || 0) +
                    (filters.yearFrom ? 1 : 0) +
                    (filters.yearTo ? 1 : 0) +
                    (filters.ratingMin ? 1 : 0) +
                    (filters.language ? 1 : 0)}
                </span>
              )}
            </Button>
          </SheetTrigger>
          <SheetContent side="bottom" className="h-[80vh]">
            <SheetHeader>
              <SheetTitle>Filters</SheetTitle>
            </SheetHeader>
            <div className="mt-6 space-y-6 overflow-y-auto">
              {/* Genres */}
              <div className="space-y-3">
                <label className="text-sm font-medium">Genres</label>
                <div className="flex flex-wrap gap-2">
                  {GENRES.map((genre) => (
                    <button
                      key={genre.id}
                      onClick={() => {
                        const current = filters.genres || [];
                        const newGenres = current.includes(genre.id)
                          ? current.filter((id) => id !== genre.id)
                          : [...current, genre.id];
                        updateFilter('genres', newGenres.length ? newGenres : undefined);
                      }}
                      className={cn(
                        'px-3 py-1.5 rounded-full text-sm font-medium transition-colors',
                        filters.genres?.includes(genre.id)
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-secondary text-secondary-foreground'
                      )}
                    >
                      {genre.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Year Range */}
              <div className="space-y-3">
                <label className="text-sm font-medium">Year Range</label>
                <div className="flex gap-2">
                  <Select
                    value={filters.yearFrom?.toString() || ''}
                    onValueChange={(v) => updateFilter('yearFrom', v ? parseInt(v) : undefined)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="From" />
                    </SelectTrigger>
                    <SelectContent>
                      {Array.from({ length: 46 }, (_, i) => currentYear - i).map((year) => (
                        <SelectItem key={year} value={year.toString()}>
                          {year}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select
                    value={filters.yearTo?.toString() || ''}
                    onValueChange={(v) => updateFilter('yearTo', v ? parseInt(v) : undefined)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="To" />
                    </SelectTrigger>
                    <SelectContent>
                      {Array.from({ length: 46 }, (_, i) => currentYear - i).map((year) => (
                        <SelectItem key={year} value={year.toString()}>
                          {year}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Rating */}
              <div className="space-y-3">
                <label className="text-sm font-medium">
                  Minimum Rating: {filters.ratingMin || 0}
                </label>
                <Slider
                  value={[filters.ratingMin || 0]}
                  onValueChange={([v]) => updateFilter('ratingMin', v || undefined)}
                  min={0}
                  max={10}
                  step={0.5}
                />
              </div>

              {/* Language */}
              <div className="space-y-3">
                <label className="text-sm font-medium">Language</label>
                <Select
                  value={filters.language || ''}
                  onValueChange={(v) => updateFilter('language', v || undefined)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Any language" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Any language</SelectItem>
                    {Object.entries(LANGUAGE_MAP).map(([code, name]) => (
                      <SelectItem key={code} value={code}>
                        {name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-4">
                <Button variant="outline" className="flex-1" onClick={clearFilters}>
                  Clear All
                </Button>
              </div>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </div>
  );
}
