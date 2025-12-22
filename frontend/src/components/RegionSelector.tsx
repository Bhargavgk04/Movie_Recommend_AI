import { useRegion, Region } from '@/contexts/RegionContext';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Globe, MapPin } from 'lucide-react';

export function RegionSelector({ className }: { className?: string }) {
  const { region, setRegion } = useRegion();

  const regions = [
    { 
      value: 'all' as Region, 
      label: 'All Movies', 
      icon: Globe,
      description: 'Movies from all regions'
    },
    { 
      value: 'indian' as Region, 
      label: 'Indian Cinema', 
      icon: MapPin,
      description: 'Bollywood & Regional Indian movies'
    },
    { 
      value: 'foreign' as Region, 
      label: 'Foreign Cinema', 
      icon: Globe,
      description: 'International movies (non-English, non-Indian)'
    },
  ];

  const handleRegionChange = (newRegion: Region) => {
    // Use requestAnimationFrame for smooth transition
    requestAnimationFrame(() => {
      setRegion(newRegion);
    });
  };

  return (
    <div className={cn('flex items-center gap-2', className)}>
      {regions.map((regionOption) => {
        const Icon = regionOption.icon;
        const isActive = region === regionOption.value;
        
        return (
          <Button
            key={regionOption.value}
            variant={isActive ? 'default' : 'outline'}
            size="sm"
            onClick={() => handleRegionChange(regionOption.value)}
            className={cn(
              'flex items-center gap-2 transition-all duration-300 ease-out transform',
              isActive 
                ? 'bg-primary text-primary-foreground shadow-md scale-105' 
                : 'hover:bg-muted hover:scale-102 active:scale-95'
            )}
          >
            <Icon className={cn(
              'w-4 h-4 transition-transform duration-200',
              isActive && 'scale-110'
            )} />
            <span className="hidden sm:inline">{regionOption.label}</span>
            <span className="sm:hidden">
              {regionOption.value === 'all' ? 'All' : 
               regionOption.value === 'indian' ? 'Indian' : 'Foreign'}
            </span>
          </Button>
        );
      })}
    </div>
  );
}