import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { TrendDirection } from '@/types/app';

interface TrendIndicatorProps {
  trend: TrendDirection;
  showLabel?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

const trendConfig = {
  rising: {
    label: 'Rising',
    Icon: TrendingUp,
    colorClass: 'text-stress-high',
    bgClass: 'bg-stress-high/10',
    description: 'Stress patterns are increasing',
  },
  stable: {
    label: 'Stable',
    Icon: Minus,
    colorClass: 'text-muted-foreground',
    bgClass: 'bg-muted',
    description: 'Patterns are holding steady',
  },
  improving: {
    label: 'Improving',
    Icon: TrendingDown,
    colorClass: 'text-stress-low',
    bgClass: 'bg-stress-low/10',
    description: 'Great progress on stress management',
  },
};

const sizeConfig = {
  sm: 'text-sm gap-1',
  md: 'text-base gap-2',
  lg: 'text-lg gap-2',
};

const iconSizeConfig = {
  sm: 'w-4 h-4',
  md: 'w-5 h-5',
  lg: 'w-6 h-6',
};

export function TrendIndicator({ trend, showLabel = true, size = 'md' }: TrendIndicatorProps) {
  const config = trendConfig[trend];
  const { Icon } = config;

  return (
    <div
      className={cn(
        'inline-flex items-center px-3 py-1.5 rounded-full font-medium transition-smooth',
        config.bgClass,
        config.colorClass,
        sizeConfig[size]
      )}
    >
      <Icon className={iconSizeConfig[size]} />
      {showLabel && <span>{config.label}</span>}
    </div>
  );
}

export function TrendCard({ trend }: { trend: TrendDirection }) {
  const config = trendConfig[trend];
  const { Icon } = config;

  return (
    <div className="p-4 rounded-xl bg-card shadow-card">
      <div className="flex items-center gap-3">
        <div className={cn('p-2 rounded-lg', config.bgClass)}>
          <Icon className={cn('w-5 h-5', config.colorClass)} />
        </div>
        <div>
          <p className="text-sm text-muted-foreground">Weekly Trend</p>
          <p className={cn('font-semibold', config.colorClass)}>{config.label}</p>
        </div>
      </div>
      <p className="text-sm text-muted-foreground mt-2">{config.description}</p>
    </div>
  );
}
