import { cn } from '@/lib/utils';
import type { StressLevel } from '@/types/app';

interface StressBadgeProps {
  level: StressLevel;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  animated?: boolean;
}

const levelConfig = {
  low: {
    label: 'Low',
    bgClass: 'bg-stress-low',
    textClass: 'text-stress-low',
    description: 'Your stress patterns appear balanced',
  },
  moderate: {
    label: 'Moderate',
    bgClass: 'bg-stress-moderate',
    textClass: 'text-stress-moderate',
    description: 'Some stress indicators are elevated',
  },
  high: {
    label: 'High',
    bgClass: 'bg-stress-high',
    textClass: 'text-stress-high',
    description: 'Consider taking time for self-care',
  },
};

const sizeConfig = {
  sm: 'w-3 h-3',
  md: 'w-4 h-4',
  lg: 'w-6 h-6',
};

export function StressBadge({ level, size = 'md', showLabel = true, animated = true }: StressBadgeProps) {
  const config = levelConfig[level];

  return (
    <div className="flex items-center gap-2">
      <div className="relative">
        <span
          className={cn(
            'block rounded-full',
            config.bgClass,
            sizeConfig[size],
            animated && 'animate-breathe'
          )}
        />
        {animated && (
          <span
            className={cn(
              'absolute inset-0 rounded-full opacity-30',
              config.bgClass,
              'animate-ping'
            )}
          />
        )}
      </div>
      {showLabel && (
        <span className={cn('font-medium', config.textClass)}>
          {config.label}
        </span>
      )}
    </div>
  );
}

export function StressBadgeLarge({ level }: { level: StressLevel }) {
  const config = levelConfig[level];

  return (
    <div className="flex flex-col items-center gap-3 p-6 rounded-2xl bg-card shadow-card animate-scale-in">
      <div className="relative">
        <span
          className={cn(
            'block w-16 h-16 rounded-full animate-breathe',
            config.bgClass
          )}
        />
        <span
          className={cn(
            'absolute inset-0 w-16 h-16 rounded-full opacity-20',
            config.bgClass,
            'animate-ping'
          )}
        />
      </div>
      <div className="text-center">
        <h3 className={cn('text-2xl font-bold', config.textClass)}>
          {config.label}
        </h3>
        <p className="text-sm text-muted-foreground mt-1">
          {config.description}
        </p>
      </div>
    </div>
  );
}
