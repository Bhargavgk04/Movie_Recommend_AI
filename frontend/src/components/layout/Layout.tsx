import { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { PageTransition } from '@/components/ui/page-transition';

interface LayoutProps {
  children: ReactNode;
  hideNavbar?: boolean;
  hideFooter?: boolean;
}

export function Layout({ children, hideNavbar = false, hideFooter = false }: LayoutProps) {
  const location = useLocation();
  const isHomePage = location.pathname === '/';
  
  // Home page has region selector (48px) + navbar (64px) = 112px
  // Other pages only have navbar (64px) = 64px
  const topPadding = !hideNavbar ? (isHomePage ? 'pt-28' : 'pt-16') : '';
  
  return (
    <div className="min-h-screen flex flex-col">
      {!hideNavbar && <Navbar />}
      <PageTransition>
        <main className={`flex-1 ${topPadding}`}>{children}</main>
      </PageTransition>
      {!hideFooter && <Footer />}
    </div>
  );
}
