import { Leaf } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { AppLayout } from '@/components/AppLayout';

interface WelcomeProps {
  onGetStarted: () => void;
}

export function Welcome({ onGetStarted }: WelcomeProps) {
  return (
    <AppLayout className="flex items-center justify-center">
      <div className="flex flex-col items-center text-center px-4 animate-fade-in">
        {/* Logo */}
        <div className="relative mb-8">
          <div className="w-24 h-24 rounded-full gradient-accent flex items-center justify-center shadow-glow animate-breathe">
            <Leaf className="w-12 h-12 text-primary-foreground" />
          </div>
        </div>

        {/* App Name */}
        <h1 className="text-3xl font-bold text-foreground mb-3">
          Stress Patterns
        </h1>

        {/* Value Statement */}
        <p className="text-lg text-muted-foreground max-w-sm mb-8 leading-relaxed">
          Understand your stress patterns before they overwhelm you.
        </p>

        {/* Features Preview */}
        <div className="flex flex-wrap justify-center gap-3 mb-8">
          {['Daily Check-ins', 'Pattern Insights', 'Reflection Journal'].map((feature) => (
            <span
              key={feature}
              className="px-3 py-1.5 rounded-full bg-secondary text-secondary-foreground text-sm font-medium"
            >
              {feature}
            </span>
          ))}
        </div>

        {/* CTA Button */}
        <Button
          variant="calm"
          size="lg"
          onClick={onGetStarted}
          className="w-full max-w-xs mb-6"
        >
          Get Started
        </Button>

        {/* Disclaimer */}
        <div className="max-w-sm p-4 rounded-xl bg-card/50 border border-border">
          <p className="text-xs text-muted-foreground leading-relaxed">
            This app is for self-reflection only and does not provide medical 
            or mental health diagnoses. It helps you recognize patterns through 
            self-reported data.
          </p>
        </div>
      </div>
    </AppLayout>
  );
}
