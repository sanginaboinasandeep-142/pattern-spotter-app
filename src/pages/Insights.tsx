import { ChevronLeft, TrendingUp, Target, Calendar, Zap } from 'lucide-react';
import { AppLayout, PageHeader } from '@/components/AppLayout';
import { TrendIndicator } from '@/components/TrendIndicator';
import { cn } from '@/lib/utils';
import type { StressInsight } from '@/types/app';

interface InsightsProps {
  insights: StressInsight;
  onBack: () => void;
}

const dayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function Insights({ insights, onBack }: InsightsProps) {
  const maxScore = Math.max(...insights.weeklyScores, 10);

  return (
    <AppLayout>
      <button
        onClick={onBack}
        className="flex items-center gap-1 text-muted-foreground hover:text-foreground transition-smooth mb-4"
      >
        <ChevronLeft className="w-5 h-5" />
        Back
      </button>

      <PageHeader title="Insights & Patterns" subtitle="Understanding your stress trends over time" />

      <div className="space-y-6 animate-slide-up">
        {/* Weekly Trend Chart */}
        <div className="p-4 rounded-xl bg-card shadow-card">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" />
              <h3 className="font-semibold text-foreground">Weekly Stress Pattern</h3>
            </div>
            <TrendIndicator trend={insights.trend} size="sm" />
          </div>

          {/* Bar Chart */}
          <div className="flex items-end justify-between gap-2 h-32 mb-2">
            {insights.weeklyScores.map((score, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-1">
                <div
                  className={cn(
                    'w-full rounded-t-lg transition-all duration-500',
                    score === 0 && 'bg-muted',
                    score > 0 && score <= 4 && 'bg-stress-low',
                    score > 4 && score <= 8 && 'bg-stress-moderate',
                    score > 8 && 'bg-stress-high'
                  )}
                  style={{
                    height: score > 0 ? `${(score / maxScore) * 100}%` : '4px',
                    minHeight: '4px',
                  }}
                />
              </div>
            ))}
          </div>
          <div className="flex justify-between">
            {dayLabels.map((day) => (
              <span key={day} className="text-xs text-muted-foreground flex-1 text-center">
                {day}
              </span>
            ))}
          </div>

          {/* Legend */}
          <div className="flex items-center justify-center gap-4 mt-4 pt-4 border-t border-border">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-stress-low" />
              <span className="text-xs text-muted-foreground">Low</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-stress-moderate" />
              <span className="text-xs text-muted-foreground">Moderate</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-stress-high" />
              <span className="text-xs text-muted-foreground">High</span>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-3">
          {/* Average Score */}
          <div className="p-4 rounded-xl bg-card shadow-card">
            <div className="flex items-center gap-2 mb-2">
              <Target className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Average</span>
            </div>
            <p className="text-2xl font-bold text-foreground">
              {insights.averageScore.toFixed(1)}
            </p>
            <p className="text-xs text-muted-foreground">out of 15</p>
          </div>

          {/* Consistency */}
          <div className="p-4 rounded-xl bg-card shadow-card">
            <div className="flex items-center gap-2 mb-2">
              <Calendar className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Consistency</span>
            </div>
            <p className="text-2xl font-bold text-foreground">
              {Math.round(insights.checkInConsistency)}%
            </p>
            <p className="text-xs text-muted-foreground">check-in rate</p>
          </div>
        </div>

        {/* Top Drivers */}
        {insights.topDrivers.length > 0 && (
          <div className="p-4 rounded-xl bg-card shadow-card">
            <div className="flex items-center gap-2 mb-3">
              <Zap className="w-5 h-5 text-accent" />
              <h3 className="font-semibold text-foreground">Top Stress Drivers</h3>
            </div>
            <div className="space-y-2">
              {insights.topDrivers.map((driver, i) => (
                <div
                  key={driver}
                  className="flex items-center gap-3 p-2 rounded-lg bg-secondary/50"
                >
                  <span className="w-6 h-6 rounded-full bg-accent/20 text-accent flex items-center justify-center text-sm font-medium">
                    {i + 1}
                  </span>
                  <span className="text-sm text-foreground">{driver}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Improvement Signals */}
        <div className="p-4 rounded-xl bg-secondary/30 border border-border">
          <h3 className="font-semibold text-foreground mb-2">Pattern Insights</h3>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {insights.trend === 'improving' &&
              'Your stress patterns show improvement this week. Keep up the positive habits that are working for you.'}
            {insights.trend === 'stable' &&
              'Your stress patterns have remained consistent. Regular check-ins help maintain this awareness.'}
            {insights.trend === 'rising' &&
              'Your stress patterns have increased this week. Consider reviewing your top drivers and what changes might help.'}
          </p>
        </div>

        {/* Disclaimer */}
        <p className="text-xs text-muted-foreground text-center">
          These insights are based on your self-reported data and are meant for personal reflection
          only.
        </p>
      </div>
    </AppLayout>
  );
}
