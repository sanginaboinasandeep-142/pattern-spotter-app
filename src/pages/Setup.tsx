import { useState } from 'react';
import { ChevronLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { AppLayout, PageHeader } from '@/components/AppLayout';
import { cn } from '@/lib/utils';
import type { UserProfile, AgeRange, WorkType } from '@/types/app';

interface SetupProps {
  onBack: () => void;
  onComplete: (profile: UserProfile) => void;
}

const ageRanges: { value: AgeRange; label: string }[] = [
  { value: '18-25', label: '18-25' },
  { value: '26-35', label: '26-35' },
  { value: '36-45', label: '36-45' },
  { value: '45+', label: '45+' },
];

const workTypes: { value: WorkType; label: string }[] = [
  { value: 'student', label: 'Student' },
  { value: 'office', label: 'Office' },
  { value: 'freelancer', label: 'Freelancer' },
  { value: 'other', label: 'Other' },
];

export function Setup({ onBack, onComplete }: SetupProps) {
  const [name, setName] = useState('');
  const [ageRange, setAgeRange] = useState<AgeRange | null>(null);
  const [workType, setWorkType] = useState<WorkType | null>(null);
  const [sleepHours, setSleepHours] = useState('7');
  const [hasConsented, setHasConsented] = useState(false);

  const canProceed = ageRange && workType && hasConsented;

  const handleSubmit = () => {
    if (!canProceed) return;

    const profile: UserProfile = {
      name: name || undefined,
      ageRange,
      workType,
      typicalSleepHours: parseInt(sleepHours, 10),
      hasConsented,
      createdAt: new Date().toISOString(),
    };

    onComplete(profile);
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
        title="Quick Setup"
        subtitle="Tell us a bit about yourself to personalize your experience"
      />

      <div className="space-y-6 animate-slide-up">
        {/* Name */}
        <div className="space-y-2">
          <Label htmlFor="name">Name (optional)</Label>
          <Input
            id="name"
            placeholder="Enter your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="bg-card"
          />
        </div>

        {/* Age Range */}
        <div className="space-y-2">
          <Label>Age Range</Label>
          <div className="grid grid-cols-4 gap-2">
            {ageRanges.map(({ value, label }) => (
              <button
                key={value}
                onClick={() => setAgeRange(value)}
                className={cn(
                  'py-3 px-4 rounded-xl text-sm font-medium transition-smooth',
                  ageRange === value
                    ? 'bg-primary text-primary-foreground shadow-soft'
                    : 'bg-card text-card-foreground hover:bg-secondary'
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Work Type */}
        <div className="space-y-2">
          <Label>Work Type</Label>
          <div className="grid grid-cols-2 gap-2">
            {workTypes.map(({ value, label }) => (
              <button
                key={value}
                onClick={() => setWorkType(value)}
                className={cn(
                  'py-3 px-4 rounded-xl text-sm font-medium transition-smooth',
                  workType === value
                    ? 'bg-primary text-primary-foreground shadow-soft'
                    : 'bg-card text-card-foreground hover:bg-secondary'
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Sleep Hours */}
        <div className="space-y-2">
          <Label htmlFor="sleep">Typical Sleep Hours</Label>
          <div className="flex items-center gap-4">
            <Input
              id="sleep"
              type="number"
              min="4"
              max="12"
              value={sleepHours}
              onChange={(e) => setSleepHours(e.target.value)}
              className="bg-card w-24 text-center"
            />
            <span className="text-muted-foreground">hours per night</span>
          </div>
        </div>

        {/* Consent */}
        <div className="p-4 rounded-xl bg-card border border-border">
          <div className="flex items-start gap-3">
            <Checkbox
              id="consent"
              checked={hasConsented}
              onCheckedChange={(checked) => setHasConsented(checked as boolean)}
              className="mt-1"
            />
            <label htmlFor="consent" className="text-sm text-muted-foreground leading-relaxed cursor-pointer">
              I understand this app is for personal stress-awareness and self-reflection only. 
              It does not provide medical diagnoses or mental health advice. 
              My data stays on this device.
            </label>
          </div>
        </div>

        {/* Submit */}
        <Button
          variant="calm"
          size="lg"
          onClick={handleSubmit}
          disabled={!canProceed}
          className="w-full"
        >
          Continue
        </Button>
      </div>
    </AppLayout>
  );
}
