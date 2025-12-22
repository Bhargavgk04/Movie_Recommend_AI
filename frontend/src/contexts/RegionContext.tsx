import React, { createContext, useContext, useState, useEffect } from 'react';

export type Region = 'indian' | 'foreign' | 'all';

interface RegionContextType {
  region: Region;
  setRegion: (region: Region) => void;
}

const RegionContext = createContext<RegionContextType | undefined>(undefined);

export function RegionProvider({ children }: { children: React.ReactNode }) {
  const [region, setRegion] = useState<Region>(() => {
    // Get from localStorage or default to 'all'
    const saved = localStorage.getItem('movieRegion') as Region;
    return saved || 'all';
  });

  useEffect(() => {
    // Save to localStorage whenever region changes
    localStorage.setItem('movieRegion', region);
  }, [region]);

  return (
    <RegionContext.Provider value={{ region, setRegion }}>
      {children}
    </RegionContext.Provider>
  );
}

export function useRegion() {
  const context = useContext(RegionContext);
  if (context === undefined) {
    throw new Error('useRegion must be used within a RegionProvider');
  }
  return context;
}