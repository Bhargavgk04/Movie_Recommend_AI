import { Link } from 'react-router-dom';
import { Film, Github, Twitter } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-card border-t border-border mt-20">
      <div className="container mx-auto px-4 md:px-8 lg:px-12 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-1">
            <Link to="/" className="flex items-center gap-2 text-primary font-bold text-xl mb-4">
              <Film className="w-7 h-7" />
              <span>MovieFlix</span>
            </Link>
            <p className="text-sm text-muted-foreground">
              Discover and explore over 500,000 movies from 1996 to 2025. Powered by TMDB data.
            </p>
          </div>

          {/* Browse */}
          <div>
            <h3 className="font-semibold mb-4">Browse</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link to="/browse/genre/28" className="hover:text-primary transition-colors">
                  Action Movies
                </Link>
              </li>
              <li>
                <Link to="/browse/genre/35" className="hover:text-primary transition-colors">
                  Comedy Movies
                </Link>
              </li>
              <li>
                <Link to="/browse/genre/18" className="hover:text-primary transition-colors">
                  Drama Movies
                </Link>
              </li>
              <li>
                <Link to="/browse/genre/27" className="hover:text-primary transition-colors">
                  Horror Movies
                </Link>
              </li>
              <li>
                <Link to="/browse/genre/878" className="hover:text-primary transition-colors">
                  Sci-Fi Movies
                </Link>
              </li>
            </ul>
          </div>

          {/* Explore */}
          <div>
            <h3 className="font-semibold mb-4">Explore</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link to="/search" className="hover:text-primary transition-colors">
                  Advanced Search
                </Link>
              </li>
              <li>
                <Link to="/discover" className="hover:text-primary transition-colors">
                  Random Discovery
                </Link>
              </li>
              <li>
                <Link to="/favorites" className="hover:text-primary transition-colors">
                  My Favorites
                </Link>
              </li>
              <li>
                <Link to="/history" className="hover:text-primary transition-colors">
                  Watch History
                </Link>
              </li>
            </ul>
          </div>

          {/* Info */}
          <div>
            <h3 className="font-semibold mb-4">Information</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <a
                  href="https://www.themoviedb.org/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-primary transition-colors"
                >
                  TMDB Attribution
                </a>
              </li>
              <li>
                <span className="text-muted-foreground/60">
                  Data covers 1996-2025
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-border mt-8 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} MovieFlix. Movie data provided by TMDB.
          </p>
          <div className="flex items-center gap-4">
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted-foreground hover:text-foreground transition-colors"
              aria-label="GitHub"
            >
              <Github className="w-5 h-5" />
            </a>
            <a
              href="https://twitter.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted-foreground hover:text-foreground transition-colors"
              aria-label="Twitter"
            >
              <Twitter className="w-5 h-5" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
