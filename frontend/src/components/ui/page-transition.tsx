import { ReactNode, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';

interface PageTransitionProps {
  children: ReactNode;
  className?: string;
}

export function PageTransition({ children, className }: PageTransitionProps) {
  const location = useLocation();
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    // Quick fade out/in on route change
    setIsVisible(false);
    const timer = setTimeout(() => setIsVisible(true), 100);
    return () => clearTimeout(timer);
  }, [location.pathname]);

  return (
    <div
      className={cn(
        'transition-opacity duration-200 ease-out',
        isVisible ? 'opacity-100' : 'opacity-0',
        className
      )}
    >
      {children}
    </div>
  );
}

interface FadeInProps {
  children: ReactNode;
  show?: boolean;
  delay?: number;
  className?: string;
}

export function FadeIn({ children, show = true, delay = 0, className }: FadeInProps) {
  return (
    <div
      className={cn(
        'transition-opacity duration-300 ease-out',
        show ? 'opacity-100' : 'opacity-0',
        className
      )}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

interface SlideUpProps {
  children: ReactNode;
  show?: boolean;
  delay?: number;
  className?: string;
}

export function SlideUp({ children, show = true, delay = 0, className }: SlideUpProps) {
  return (
    <div
      className={cn(
        'transition-all duration-300 ease-out',
        show 
          ? 'opacity-100 translate-y-0' 
          : 'opacity-0 translate-y-2',
        className
      )}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}