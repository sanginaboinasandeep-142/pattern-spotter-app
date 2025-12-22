import { useState } from 'react';
import { ChevronLeft, Trash2, Shield, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { AppLayout, PageHeader } from '@/components/AppLayout';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

interface SettingsPageProps {
  onBack: () => void;
  onClearData: () => void;
}

export function SettingsPage({ onBack, onClearData }: SettingsPageProps) {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = () => {
    setIsDeleting(true);
    setTimeout(() => {
      onClearData();
    }, 500);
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

      <PageHeader title="Settings" subtitle="Manage your data and preferences" />

      <div className="space-y-6 animate-slide-up">
        {/* Privacy Section */}
        <div className="p-4 rounded-xl bg-card shadow-card">
          <div className="flex items-center gap-3 mb-3">
            <Shield className="w-5 h-5 text-primary" />
            <h3 className="font-semibold text-foreground">Privacy & Data</h3>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed mb-4">
            All your data is stored locally on this device. Nothing is sent to external servers.
            You have full control over your information.
          </p>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-stress-low" />
              Check-ins stored locally
            </li>
            <li className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-stress-low" />
              Journal entries stored locally
            </li>
            <li className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-stress-low" />
              No account required
            </li>
          </ul>
        </div>

        {/* Disclaimer */}
        <div className="p-4 rounded-xl bg-secondary/50 border border-border">
          <h3 className="font-semibold text-foreground mb-2">Important Notice</h3>
          <p className="text-sm text-muted-foreground leading-relaxed">
            This app is designed for self-reflection and stress awareness only. It does not provide
            medical or mental health diagnoses, treatment recommendations, or clinical advice.
          </p>
          <p className="text-sm text-muted-foreground leading-relaxed mt-2">
            If you're experiencing significant distress, please reach out to a healthcare
            professional or mental health service in your area.
          </p>
        </div>

        {/* Emergency Resources */}
        <div className="p-4 rounded-xl bg-card shadow-card">
          <h3 className="font-semibold text-foreground mb-3">Support Resources</h3>
          <p className="text-sm text-muted-foreground mb-3">
            If you need support, consider reaching out to:
          </p>
          <ul className="space-y-2 text-sm">
            <li className="flex items-center gap-2 text-primary">
              <ExternalLink className="w-4 h-4" />
              A trusted friend or family member
            </li>
            <li className="flex items-center gap-2 text-primary">
              <ExternalLink className="w-4 h-4" />
              Your primary care physician
            </li>
            <li className="flex items-center gap-2 text-primary">
              <ExternalLink className="w-4 h-4" />
              Local mental health services
            </li>
          </ul>
        </div>

        {/* Delete Data */}
        <div className="p-4 rounded-xl bg-destructive/5 border border-destructive/20">
          <div className="flex items-center gap-3 mb-3">
            <Trash2 className="w-5 h-5 text-destructive" />
            <h3 className="font-semibold text-destructive">Delete All Data</h3>
          </div>
          <p className="text-sm text-muted-foreground mb-4">
            This will permanently delete all your check-ins, journal entries, and settings. This
            action cannot be undone.
          </p>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" className="w-full">
                Delete All My Data
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                <AlertDialogDescription>
                  This will permanently delete all your data including check-ins, journal entries,
                  and profile settings. This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleDelete}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                >
                  {isDeleting ? 'Deleting...' : 'Yes, delete everything'}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>

        {/* App Version */}
        <p className="text-center text-xs text-muted-foreground">
          Stress Patterns v1.0.0 • For self-reflection only
        </p>
      </div>
    </AppLayout>
  );
}
