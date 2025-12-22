import { ChevronLeft, BarChart3, PenLine, Wind } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { AppLayout, PageHeader } from '@/components/AppLayout';
import { StressBadgeLarge } from '@/components/StressBadge';
import { TrendIndicator } from '@/components/TrendIndicator';
import type { CheckIn, TrendDirection } from '@/types/app';

interface ResultsProps {
  checkIn: CheckIn;
  trend: TrendDirection;
  onBack: () => void;
  onInsights: () => void;
  onJournal: () => void;
}

export function Results({ checkIn, trend, onBack, onInsights, onJournal }: ResultsProps) {
  const influences = getInfluences(checkIn);

  return (
    <AppLayout>
      <button
        onClick={onBack}
        className="flex items-center gap-1 text-muted-foreground hover:text-foreground transition-smooth mb-4"
      >
        <ChevronLeft className="w-5 h-5" />
        Back to Dashboard
      </button>

      <PageHeader title="Check-In Complete" subtitle="Here's what your responses suggest" />

      <div className="space-y-6 animate-slide-up">
        {/* Stress Level */}
        <div className="flex flex-col items-center">
          <StressBadgeLarge level={checkIn.stressLevel} />
        </div>

        {/* Influences */}
        {influences.length > 0 && (
          <div className="p-4 rounded-xl bg-card shadow-card">
            <h3 className="font-semibold text-foreground mb-2">What influenced this:</h3>
            <ul className="space-y-1">
              {influences.map((influence, i) => (
                <li key={i} className="text-sm text-muted-foreground flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                  {influence}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Trend */}
        <div className="p-4 rounded-xl bg-card shadow-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Compared to last week</p>
              <p className="font-semibold text-foreground mt-1">
                {trend === 'rising' && 'Stress patterns are increasing'}
                {trend === 'stable' && 'Patterns are holding steady'}
                {trend === 'improving' && 'Great progress!'}
              </p>
            </div>
            <TrendIndicator trend={trend} showLabel={false} size="lg" />
          </div>
        </div>

        {/* Feedback Message */}
        <div className="p-4 rounded-xl bg-secondary/50 border border-border">
          <p className="text-sm text-muted-foreground leading-relaxed">
            {checkIn.stressLevel === 'low' &&
              'Your recent check-in suggests balanced stress patterns. Keep up the good work with your self-care routines.'}
            {checkIn.stressLevel === 'moderate' &&
              'Your recent check-in suggests some elevated stress patterns. Consider taking short breaks and practicing mindfulness.'}
            {checkIn.stressLevel === 'high' &&
              'Your recent check-in suggests elevated stress patterns, mainly influenced by the factors above. Consider reaching out to someone you trust or taking time for self-care.'}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="grid gap-3">
          <Button
            variant="secondary"
            size="lg"
            onClick={onInsights}
            className="w-full justify-start gap-3"
          >
            <BarChart3 className="w-5 h-5" />
            View Insights
          </Button>

          <Button
            variant="secondary"
            size="lg"
            onClick={onJournal}
            className="w-full justify-start gap-3"
          >
            <PenLine className="w-5 h-5" />
            Go to Journal
          </Button>

          <Button
            variant="outline"
            size="lg"
            onClick={() => {}}
            className="w-full justify-start gap-3"
          >
            <Wind className="w-5 h-5" />
            Try a Grounding Exercise
          </Button>
        </div>
      </div>
    </AppLayout>
  );
}

function getInfluences(checkIn: CheckIn): string[] {
  const influences: string[] = [];

  if (checkIn.sleepQuality <= 2) influences.push('Reduced sleep quality');
  if (checkIn.energyLevel <= 2) influences.push('Low energy levels');
  if (checkIn.workloadPressure >= 4) influences.push('High workload pressure');

  checkIn.emotionalStates.forEach((state) => {
    if (state === 'irritable') influences.push('Feeling irritable');
    if (state === 'anxious') influences.push('Anxiety');
    if (state === 'overwhelmed') influences.push('Feeling overwhelmed');
  });

  checkIn.physicalSymptoms.forEach((symptom) => {
    if (symptom === 'headache') influences.push('Headache');
    if (symptom === 'fatigue') influences.push('Physical fatigue');
    if (symptom === 'restlessness') influences.push('Restlessness');
  });

  return influences;
}
