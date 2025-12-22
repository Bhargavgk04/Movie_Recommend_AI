// Utility functions for handling genre_ids in different formats

export function parseGenreIds(genreIds: any): number[] {
  if (!genreIds) return [];
  
  try {
    // If it's already an array, return it
    if (Array.isArray(genreIds)) {
      return genreIds.filter(id => typeof id === 'number');
    }
    
    // If it's a string, try to parse it
    if (typeof genreIds === 'string') {
      const parsed = JSON.parse(genreIds);
      if (Array.isArray(parsed)) {
        return parsed.filter(id => typeof id === 'number');
      }
    }
    
    return [];
  } catch (error) {
    console.warn('Failed to parse genre_ids:', genreIds, error);
    return [];
  }
}

export function hasGenres(genreIds: any): boolean {
  const parsed = parseGenreIds(genreIds);
  return parsed.length > 0;
}