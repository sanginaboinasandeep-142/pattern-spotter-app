import { Settings, PenLine, BarChart3, ClipboardCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { AppLayout, PageHeader } from '@/components/AppLayout';
import { StressBadgeLarge } from '@/components/StressBadge';
import { TrendCard } from '@/components/TrendIndicator';
import type { UserProfile, StressLevel, TrendDirection } from '@/types/app';

interface DashboardProps {
  profile: UserProfile;
  stressLevel: StressLevel;
  trend: TrendDirection;
  onCheckIn: () => void;
  onJournal: () => void;
  onInsights: () => void;
  onSettings: () => void;
}

export function Dashboard({
  profile,
  stressLevel,
  trend,
  onCheckIn,
  onJournal,
  onInsights,
  onSettings,
}: DashboardProps) {
  const greeting = getGreeting();
  const displayName = profile.name || 'there';

  return (
    <AppLayout>
      <PageHeader
        title={`${greeting}, ${displayName}`}
        subtitle="How are you feeling today?"
        action={
          <button
            onClick={onSettings}
            className="p-2 rounded-xl bg-card hover:bg-secondary transition-smooth"
          >
            <Settings className="w-5 h-5 text-muted-foreground" />
          </button>
        }
      />

      <div className="space-y-6 animate-slide-up">
        {/* Stress Level Card */}
        <div className="flex flex-col items-center">
          <p className="text-sm text-muted-foreground mb-3">Today's Stress Likelihood</p>
          <StressBadgeLarge level={stressLevel} />
        </div>

        {/* Trend Card */}
        <TrendCard trend={trend} />

        {/* Action Buttons */}
        <div className="grid gap-3">
          <Button
            variant="calm"
            size="lg"
            onClick={onCheckIn}
            className="w-full justify-start gap-3"
          >
            <ClipboardCheck className="w-5 h-5" />
            Daily Check-In
          </Button>

          <Button
            variant="secondary"
            size="lg"
            onClick={onJournal}
            className="w-full justify-start gap-3"
          >
            <PenLine className="w-5 h-5" />
            Journal
          </Button>

          <Button
            variant="secondary"
            size="lg"
            onClick={onInsights}
            className="w-full justify-start gap-3"
          >
            <BarChart3 className="w-5 h-5" />
            Insights
          </Button>
        </div>

        {/* Quick Tip */}
        <div className="p-4 rounded-xl bg-card/50 border border-border">
          <p className="text-sm text-muted-foreground">
            <span className="font-medium text-foreground">Quick tip:</span>{' '}
            Regular check-ins help identify patterns. Try to check in at the same time each day.
          </p>
        </div>
      </div>
    </AppLayout>
  );
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}
