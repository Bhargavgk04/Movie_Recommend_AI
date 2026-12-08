import React from 'react';
import { cn } from '@/lib/utils';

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

interface RecommendationFiltersProps {
  customization: CustomizationOptions;
  onCustomizationChange: (customization: CustomizationOptions) => void;
  className?: string;
}

const filterOptions = {
  moods: [
    { value: '', label: 'Any mood' },
    { value: 'uplifting', label: 'Uplifting & Inspirational' },
    { value: 'intense', label: 'Intense & Thrilling' },
    { value: 'thoughtful', label: 'Thoughtful & Deep' },
    { value: 'light', label: 'Light & Entertaining' },
    { value: 'dark', label: 'Dark & Serious' },
    { value: 'romantic', label: 'Romantic & Heartwarming' },
    { value: 'adventurous', label: 'Adventurous & Exciting' }
  ],

  eras: [
    { value: '', label: 'Any era' },
    { value: 'classic', label: 'Classic Cinema (1930-1979)' },
    { value: 'golden', label: 'Golden Age (1980-1999)' },
    { value: 'modern', label: 'Modern Era (2000-2009)' },
    { value: 'contemporary', label: 'Contemporary (2010-2019)' },
    { value: 'recent', label: 'Latest Releases (2020+)' }
  ],

  contentRatings: [
    { value: '', label: 'Any rating' },
    { value: 'family', label: 'Family Friendly (G, PG)' },
    { value: 'teen', label: 'Teen Appropriate (PG-13)' },
    { value: 'mature', label: 'Mature Audiences (R)' },
    { value: 'adult', label: 'Adult Content (NC-17)' }
  ],

  discoveryStyles: [
    { value: '', label: 'Balanced Mix' },
    { value: 'mainstream', label: 'Popular Blockbusters' },
    { value: 'hidden', label: 'Hidden Gems & Indie Films' },
    { value: 'critically_acclaimed', label: 'Critically Acclaimed' },
    { value: 'cult_classics', label: 'Cult Classics' }
  ],

  languages: [
    { value: '', label: 'Any Language' },
    { value: 'english', label: 'English' },
    { value: 'spanish', label: 'Spanish' },
    { value: 'french', label: 'French' },
    { value: 'german', label: 'German' },
    { value: 'italian', label: 'Italian' },
    { value: 'japanese', label: 'Japanese' },
    { value: 'korean', label: 'Korean' },
    { value: 'chinese', label: 'Chinese (Mandarin)' },
    { value: 'hindi', label: 'Hindi' },
    { value: 'arabic', label: 'Arabic' },
    { value: 'russian', label: 'Russian' },
    { value: 'portuguese', label: 'Portuguese' },
    { value: 'dutch', label: 'Dutch' },
    { value: 'swedish', label: 'Swedish' },
    { value: 'norwegian', label: 'Norwegian' },
    { value: 'danish', label: 'Danish' },
    { value: 'other', label: 'Other Languages' }
  ],

  regions: [
    { value: '', label: 'Any Region' },
    { value: 'north_america', label: 'North America (US/Canada)' },
    { value: 'europe', label: 'Europe' },
    { value: 'asia', label: 'Asia' },
    { value: 'latin_america', label: 'Latin America' },
    { value: 'middle_east', label: 'Middle East' },
    { value: 'africa', label: 'Africa' },
    { value: 'oceania', label: 'Oceania (Australia/NZ)' },
    { value: 'uk', label: 'United Kingdom' },
    { value: 'france', label: 'France' },
    { value: 'germany', label: 'Germany' },
    { value: 'italy', label: 'Italy' },
    { value: 'spain', label: 'Spain' },
    { value: 'japan', label: 'Japan' },
    { value: 'south_korea', label: 'South Korea' },
    { value: 'china', label: 'China' },
    { value: 'india', label: 'India' },
    { value: 'bollywood', label: 'Bollywood' },
    { value: 'nordic', label: 'Nordic Countries' },
    { value: 'eastern_europe', label: 'Eastern Europe' }
  ],

  remakeStrategies: [
    { value: 'all', label: 'Include All (Remakes & Originals)' },
    { value: 'no_remakes', label: 'Exclude Remakes (Originals Only)' },
    { value: 'prioritize_original', label: 'Prioritize Original (Deep Lineage)' }
  ]
};

export function RecommendationFilters({
  customization,
  onCustomizationChange,
  className
}: RecommendationFiltersProps) {

  const updateCustomization = (key: keyof CustomizationOptions, value: string) => {
    onCustomizationChange({
      ...customization,
      [key]: value
    });
  };

  const clearAllFilters = () => {
    onCustomizationChange({
      mood: '',
      era: '',
      contentRating: '',
      popularity: '',
      language: '',
      region: '',
      specialPreferences: '',
      talent: '',
      remakeStrategy: 'all'
    });
  };

  const hasActiveFilters = Object.values(customization).some(value => value !== '');

  return (
    <div className={cn('space-y-6', className)}>
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Customize Your Recommendations</h3>
        {hasActiveFilters && (
          <button
            onClick={clearAllFilters}
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            Clear All Filters
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Mood & Tone */}
        <div className="space-y-2">
          <label className="block text-sm font-semibold text-foreground">
            Mood & Tone
          </label>
          <select
            value={customization.mood}
            onChange={(e) => updateCustomization('mood', e.target.value)}
            className="w-full px-3 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-colors text-sm"
          >
            {filterOptions.moods.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {/* Time Period */}
        <div className="space-y-2">
          <label className="block text-sm font-semibold text-foreground">
            Time Period
          </label>
          <select
            value={customization.era}
            onChange={(e) => updateCustomization('era', e.target.value)}
            className="w-full px-3 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-colors text-sm"
          >
            {filterOptions.eras.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {/* Content Rating */}
        <div className="space-y-2">
          <label className="block text-sm font-semibold text-foreground">
            Content Rating
          </label>
          <select
            value={customization.contentRating}
            onChange={(e) => updateCustomization('contentRating', e.target.value)}
            className="w-full px-3 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-colors text-sm"
          >
            {filterOptions.contentRatings.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {/* Discovery Style */}
        <div className="space-y-2">
          <label className="block text-sm font-semibold text-foreground">
            Discovery Style
          </label>
          <select
            value={customization.popularity}
            onChange={(e) => updateCustomization('popularity', e.target.value)}
            className="w-full px-3 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-colors text-sm"
          >
            {filterOptions.discoveryStyles.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {/* Language */}
        <div className="space-y-2">
          <label className="block text-sm font-semibold text-foreground">
            Language
          </label>
          <select
            value={customization.language}
            onChange={(e) => updateCustomization('language', e.target.value)}
            className="w-full px-3 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-colors text-sm"
          >
            {filterOptions.languages.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {/* Region */}
        <div className="space-y-2">
          <label className="block text-sm font-semibold text-foreground">
            Region
          </label>
          <select
            value={customization.region}
            onChange={(e) => updateCustomization('region', e.target.value)}
            className="w-full px-3 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-colors text-sm"
          >
            {filterOptions.regions.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {/* Talent (Actor/Director) */}
        <div className="space-y-2">
          <label className="block text-sm font-semibold text-foreground">
            Actors / Directors
          </label>
          <input
            type="text"
            value={customization.talent}
            onChange={(e) => updateCustomization('talent', e.target.value)}
            placeholder="e.g. Nolan, DiCaprio"
            className="w-full px-3 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-colors text-sm"
          />
        </div>

        {/* Remake Strategy */}
        <div className="space-y-2">
          <label className="block text-sm font-semibold text-foreground">
            Remake Preference
          </label>
          <select
            value={customization.remakeStrategy}
            onChange={(e) => updateCustomization('remakeStrategy', e.target.value as any)}
            className="w-full px-3 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-colors text-sm"
          >
            {filterOptions.remakeStrategies.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Special Preferences */}
      <div className="space-y-2">
        <label className="block text-sm font-semibold text-foreground">
          Special Preferences
        </label>
        <textarea
          value={customization.specialPreferences}
          onChange={(e) => updateCustomization('specialPreferences', e.target.value)}
          placeholder="Enter keywords separated by commas (e.g., space, aliens, robots) or use + for AND logic (space+aliens)"
          className="w-full px-3 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-colors text-sm resize-none"
          rows={2}
        />
        <p className="text-xs text-muted-foreground">
          Use commas for OR logic (any keyword) or + for AND logic (all keywords must match)
        </p>
      </div>

      {/* Active Filters Summary */}
      {hasActiveFilters && (
        <div className="p-3 bg-muted/50 rounded-lg">
          <p className="text-sm font-medium mb-2">Active Filters:</p>
          <div className="flex flex-wrap gap-2">
            {customization.mood && (
              <span className="px-2 py-1 bg-primary/10 text-primary text-xs rounded-full">
                Mood: {filterOptions.moods.find(m => m.value === customization.mood)?.label}
              </span>
            )}
            {customization.era && (
              <span className="px-2 py-1 bg-primary/10 text-primary text-xs rounded-full">
                Era: {filterOptions.eras.find(e => e.value === customization.era)?.label}
              </span>
            )}
            {customization.contentRating && (
              <span className="px-2 py-1 bg-primary/10 text-primary text-xs rounded-full">
                Rating: {filterOptions.contentRatings.find(r => r.value === customization.contentRating)?.label}
              </span>
            )}
            {customization.popularity && (
              <span className="px-2 py-1 bg-primary/10 text-primary text-xs rounded-full">
                Style: {filterOptions.discoveryStyles.find(p => p.value === customization.popularity)?.label}
              </span>
            )}
            {customization.language && (
              <span className="px-2 py-1 bg-primary/10 text-primary text-xs rounded-full">
                Language: {filterOptions.languages.find(l => l.value === customization.language)?.label}
              </span>
            )}
            {customization.region && (
              <span className="px-2 py-1 bg-primary/10 text-primary text-xs rounded-full">
                Region: {filterOptions.regions.find(r => r.value === customization.region)?.label}
              </span>
            )}
            {customization.talent && (
              <span className="px-2 py-1 bg-primary/10 text-primary text-xs rounded-full">
                Talent: {customization.talent}
              </span>
            )}
            {customization.remakeStrategy !== 'all' && (
              <span className="px-2 py-1 bg-primary/10 text-primary text-xs rounded-full">
                Remakes: {filterOptions.remakeStrategies.find(s => s.value === customization.remakeStrategy)?.label}
              </span>
            )}
            {customization.specialPreferences && (
              <span className="px-2 py-1 bg-primary/10 text-primary text-xs rounded-full">
                Keywords: {customization.specialPreferences.substring(0, 20)}
                {customization.specialPreferences.length > 20 ? '...' : ''}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default RecommendationFilters;