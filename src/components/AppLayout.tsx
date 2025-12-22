import { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface AppLayoutProps {
  children: ReactNode;
  className?: string;
  gradient?: boolean;
}

export function AppLayout({ children, className, gradient = true }: AppLayoutProps) {
  return (
    <div
      className={cn(
        'min-h-screen w-full',
        gradient && 'gradient-calm',
        className
      )}
    >
      <div className="container max-w-lg mx-auto px-4 py-6 min-h-screen">
        {children}
      </div>
    </div>
  );
}

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}

export function PageHeader({ title, subtitle, action }: PageHeaderProps) {
  return (
    <header className="flex items-start justify-between mb-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-foreground">{title}</h1>
        {subtitle && (
          <p className="text-muted-foreground mt-1">{subtitle}</p>
        )}
      </div>
      {action && <div>{action}</div>}
    </header>
  );
}
