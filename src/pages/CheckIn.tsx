import { useState } from 'react';
import { ChevronLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { AppLayout, PageHeader } from '@/components/AppLayout';
import { cn } from '@/lib/utils';
import type { CheckIn as CheckInType, EmotionalState, PhysicalSymptom } from '@/types/app';

interface CheckInProps {
  onBack: () => void;
  onSubmit: (data: Omit<CheckInType, 'id' | 'stressScore' | 'stressLevel'>) => void;
}

const sleepOptions = [
  { value: 1, label: 'Very Poor' },
  { value: 2, label: 'Poor' },
  { value: 3, label: 'Okay' },
  { value: 4, label: 'Good' },
  { value: 5, label: 'Very Good' },
];

const energyOptions = [
  { value: 1, label: 'Very Low' },
  { value: 2, label: 'Low' },
  { value: 3, label: 'Moderate' },
  { value: 4, label: 'High' },
  { value: 5, label: 'Very High' },
];

const workloadOptions = [
  { value: 1, label: 'None' },
  { value: 2, label: 'Light' },
  { value: 3, label: 'Moderate' },
  { value: 4, label: 'Heavy' },
  { value: 5, label: 'Extreme' },
];

const emotionalOptions: { value: EmotionalState; label: string }[] = [
  { value: 'calm', label: 'Calm' },
  { value: 'irritable', label: 'Irritable' },
  { value: 'anxious', label: 'Anxious' },
  { value: 'overwhelmed', label: 'Overwhelmed' },
];

const physicalOptions: { value: PhysicalSymptom; label: string }[] = [
  { value: 'none', label: 'None' },
  { value: 'headache', label: 'Headache' },
  { value: 'fatigue', label: 'Fatigue' },
  { value: 'restlessness', label: 'Restlessness' },
];

export function CheckIn({ onBack, onSubmit }: CheckInProps) {
  const [sleepQuality, setSleepQuality] = useState(3);
  const [energyLevel, setEnergyLevel] = useState(3);
  const [workloadPressure, setWorkloadPressure] = useState(3);
  const [emotionalStates, setEmotionalStates] = useState<EmotionalState[]>(['calm']);
  const [physicalSymptoms, setPhysicalSymptoms] = useState<PhysicalSymptom[]>(['none']);
  const [reflection, setReflection] = useState('');

  const toggleEmotional = (state: EmotionalState) => {
    setEmotionalStates((prev) =>
      prev.includes(state) ? prev.filter((s) => s !== state) : [...prev, state]
    );
  };

  const togglePhysical = (symptom: PhysicalSymptom) => {
    if (symptom === 'none') {
      setPhysicalSymptoms(['none']);
    } else {
      setPhysicalSymptoms((prev) => {
        const filtered = prev.filter((s) => s !== 'none');
        return filtered.includes(symptom)
          ? filtered.filter((s) => s !== symptom)
          : [...filtered, symptom];
      });
    }
  };

  const handleSubmit = () => {
    onSubmit({
      date: new Date().toISOString(),
      sleepQuality,
      energyLevel,
      workloadPressure,
      emotionalStates: emotionalStates.length > 0 ? emotionalStates : ['calm'],
      physicalSymptoms: physicalSymptoms.length > 0 ? physicalSymptoms : ['none'],
      reflection: reflection.trim() || undefined,
    });
  };

  return (
    <AppLayout>
      <button
        onClick={onBack}
        className="flex items-center gap-1 text-muted-foreground hover:text-foreground transition-smooth mb-4"
      >
        <ChevronLeft className="w-5 h-5" />
        Back
      </button>

      <PageHeader
        title="Daily Check-In"
        subtitle="Take a moment to reflect on how you're feeling"
      />

      <div className="space-y-6 animate-slide-up pb-6">
        {/* Sleep Quality */}
        <div className="space-y-3">
          <Label>Sleep quality last night</Label>
          <div className="flex flex-wrap gap-2">
            {sleepOptions.map(({ value, label }) => (
              <button
                key={value}
                onClick={() => setSleepQuality(value)}
                className={cn(
                  'px-4 py-2 rounded-xl text-sm font-medium transition-smooth',
                  sleepQuality === value
                    ? 'bg-primary text-primary-foreground shadow-soft'
                    : 'bg-card text-card-foreground hover:bg-secondary'
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Energy Level */}
        <div className="space-y-3">
          <Label>Energy level today</Label>
          <div className="flex flex-wrap gap-2">
            {energyOptions.map(({ value, label }) => (
              <button
                key={value}
                onClick={() => setEnergyLevel(value)}
                className={cn(
                  'px-4 py-2 rounded-xl text-sm font-medium transition-smooth',
                  energyLevel === value
                    ? 'bg-primary text-primary-foreground shadow-soft'
                    : 'bg-card text-card-foreground hover:bg-secondary'
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Workload Pressure */}
        <div className="space-y-3">
          <Label>Workload pressure</Label>
          <div className="flex flex-wrap gap-2">
            {workloadOptions.map(({ value, label }) => (
              <button
                key={value}
                onClick={() => setWorkloadPressure(value)}
                className={cn(
                  'px-4 py-2 rounded-xl text-sm font-medium transition-smooth',
                  workloadPressure === value
                    ? 'bg-primary text-primary-foreground shadow-soft'
                    : 'bg-card text-card-foreground hover:bg-secondary'
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Emotional State */}
        <div className="space-y-3">
          <Label>Emotional state (select all that apply)</Label>
          <div className="flex flex-wrap gap-2">
            {emotionalOptions.map(({ value, label }) => (
              <button
                key={value}
                onClick={() => toggleEmotional(value)}
                className={cn(
                  'px-4 py-2 rounded-xl text-sm font-medium transition-smooth',
                  emotionalStates.includes(value)
                    ? 'bg-primary text-primary-foreground shadow-soft'
                    : 'bg-card text-card-foreground hover:bg-secondary'
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Physical Symptoms */}
        <div className="space-y-3">
          <Label>Physical symptoms (select all that apply)</Label>
          <div className="flex flex-wrap gap-2">
            {physicalOptions.map(({ value, label }) => (
              <button
                key={value}
                onClick={() => togglePhysical(value)}
                className={cn(
                  'px-4 py-2 rounded-xl text-sm font-medium transition-smooth',
                  physicalSymptoms.includes(value)
                    ? 'bg-primary text-primary-foreground shadow-soft'
                    : 'bg-card text-card-foreground hover:bg-secondary'
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Reflection */}
        <div className="space-y-3">
          <Label htmlFor="reflection">Optional reflection</Label>
          <Textarea
            id="reflection"
            placeholder="Anything on your mind today? (1-2 lines)"
            value={reflection}
            onChange={(e) => setReflection(e.target.value)}
            className="bg-card min-h-[80px] resize-none"
            maxLength={200}
          />
        </div>

        {/* Submit */}
        <Button variant="calm" size="lg" onClick={handleSubmit} className="w-full">
          Submit Check-In
        </Button>
      </div>
    </AppLayout>
  );
}
