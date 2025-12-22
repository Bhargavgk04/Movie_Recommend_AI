import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Search, Heart, History, Brain, Menu, X, Film, Grid3X3 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { SearchBar } from '@/components/movies/SearchBar';
import { RegionSelector } from '@/components/RegionSelector';
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from '@/components/ui/sheet';

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/browse/genres', label: 'Genres' },
  { href: '/search', label: 'Search' },
  { href: '/movies', label: 'All Movies' },
  { href: '/ai-recommender', label: 'AI Recommender' },
  { href: '/favorites', label: 'Favorites' },
  { href: '/history', label: 'History' },
];

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();

  // Check if we're on the home page
  const isHomePage = location.pathname === '/';

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <>
      {/* Region Selector Bar - Only show on home page */}
      {isHomePage && (
        <div className="fixed top-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-md border-b">
          <div className="container mx-auto px-4 md:px-8 lg:px-12">
            <div className="flex items-center justify-center py-2">
              <RegionSelector />
            </div>
          </div>
        </div>
      )}

      {/* Main Navigation */}
      <header
        className={cn(
          'fixed left-0 right-0 z-40 transition-all duration-300',
          // Adjust top position based on whether region selector is shown
          isHomePage ? 'top-12' : 'top-0',
          isScrolled ? 'bg-background/95 backdrop-blur-md shadow-lg' : 'bg-gradient-to-b from-background/80 to-transparent'
        )}
      >
        <nav className="container mx-auto px-4 md:px-8 lg:px-12">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2 text-primary font-bold text-xl">
              <Film className="w-7 h-7" />
              <span className="hidden sm:inline">MovieFlix</span>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-6">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  to={link.href}
                  className={cn(
                    'text-sm font-medium transition-colors hover:text-primary',
                    location.pathname === link.href
                      ? 'text-primary'
                      : 'text-muted-foreground'
                  )}
                >
                  {link.label}
                </Link>
              ))}
            </div>

            {/* Desktop Search & Actions */}
            <div className="hidden md:flex items-center gap-3">
              <SearchBar className="w-64" />
              <Button variant="ghost" size="icon" asChild>
                <Link to="/favorites" aria-label="Favorites">
                  <Heart className="w-5 h-5" />
                </Link>
              </Button>
            </div>

            {/* Mobile Menu */}
            <div className="flex md:hidden items-center gap-2">
              <Button variant="ghost" size="icon" asChild>
                <Link to="/search" aria-label="Search">
                  <Search className="w-5 h-5" />
                </Link>
              </Button>
              <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" aria-label="Menu">
                    <Menu className="w-5 h-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="w-72">
                  <div className="flex flex-col gap-6 mt-8">
                    {NAV_LINKS.map((link) => (
                      <Link
                        key={link.href}
                        to={link.href}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className={cn(
                          'flex items-center gap-3 text-lg font-medium transition-colors',
                          location.pathname === link.href
                            ? 'text-primary'
                            : 'text-foreground hover:text-primary'
                        )}
                      >
                        {link.label === 'Favorites' && <Heart className="w-5 h-5" />}
                        {link.label === 'History' && <History className="w-5 h-5" />}
                        {link.label === 'AI Recommender' && <Brain className="w-5 h-5" />}
                        {link.label === 'Search' && <Search className="w-5 h-5" />}
                        {link.label === 'Home' && <Film className="w-5 h-5" />}
                        {link.label === 'All Movies' && <Film className="w-5 h-5" />}
                        {link.label === 'Genres' && <Grid3X3 className="w-5 h-5" />}
                        {link.label}
                      </Link>
                    ))}
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </nav>
      </header>
    </>
  );
}
