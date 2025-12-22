import { useState } from 'react';
import { ChevronLeft, Send, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { AppLayout, PageHeader } from '@/components/AppLayout';
import { cn } from '@/lib/utils';

interface JournalEntry {
  id: string;
  date: string;
  content: string;
  aiSummary?: string;
  themes?: string[];
}

interface JournalProps {
  entries: JournalEntry[];
  onBack: () => void;
  onAddEntry: (content: string) => Promise<any>;
}

export function Journal({ entries, onBack, onAddEntry }: JournalProps) {
  const [content, setContent] = useState('');
  const [recentEntry, setRecentEntry] = useState<JournalEntry | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!content.trim() || isSubmitting) return;
    
    setIsSubmitting(true);
    const entry = await onAddEntry(content.trim());
    
    if (entry) {
      const newEntry: JournalEntry = {
        id: entry.id,
        date: entry.date,
        content: entry.content,
      };
      setRecentEntry(newEntry);
      setContent('');

      // Simulate AI summary (in production, this would call an AI service)
      setTimeout(() => {
        setRecentEntry((prev) =>
          prev
            ? {
                ...prev,
                aiSummary: generateMockSummary(prev.content),
                themes: extractThemes(prev.content),
              }
            : null
        );
      }, 1500);
    }
    
    setIsSubmitting(false);
  };

  return (
    <AppLayout>
      <button
        onClick={onBack}
        className="flex items-center gap-1 text-muted-foreground hover:text-foreground transition-all duration-300 mb-4"
      >
        <ChevronLeft className="w-5 h-5" />
        Back
      </button>

      <PageHeader
        title="Reflection Journal"
        subtitle="Write about anything on your mind. This space is for reflection, not diagnosis."
      />

      <div className="space-y-6 animate-slide-up">
        {/* Writing Area */}
        <div className="space-y-3">
          <Textarea
            placeholder="What's on your mind today? Express yourself freely..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="bg-card min-h-[150px] resize-none text-base leading-relaxed"
          />
          <Button
            variant="calm"
            size="lg"
            onClick={handleSubmit}
            disabled={!content.trim() || isSubmitting}
            className="w-full gap-2"
          >
            <Send className="w-4 h-4" />
            {isSubmitting ? 'Saving...' : 'Save Entry'}
          </Button>
        </div>

        {/* Recent Entry with AI Summary */}
        {recentEntry && (
          <div className="p-4 rounded-xl bg-card shadow-card space-y-4 animate-scale-in">
            <div>
              <p className="text-xs text-muted-foreground mb-2">
                {new Date(recentEntry.date).toLocaleDateString('en-US', {
                  weekday: 'long',
                  month: 'short',
                  day: 'numeric',
                })}
              </p>
              <p className="text-sm text-foreground leading-relaxed">{recentEntry.content}</p>
            </div>

            {recentEntry.aiSummary && (
              <div className="p-3 rounded-lg bg-secondary/50 border border-border">
                <div className="flex items-center gap-2 mb-2">
                  <Sparkles className="w-4 h-4 text-primary" />
                  <span className="text-xs font-medium text-primary">Reflection Insight</span>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {recentEntry.aiSummary}
                </p>
                {recentEntry.themes && recentEntry.themes.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {recentEntry.themes.map((theme) => (
                      <span
                        key={theme}
                        className="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-medium"
                      >
                        {theme}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Previous Entries */}
        {entries.length > 0 && (
          <div className="space-y-3">
            <h3 className="font-semibold text-foreground">Previous Entries</h3>
            {entries
              .slice()
              .reverse()
              .slice(0, 5)
              .map((entry) => (
                <div
                  key={entry.id}
                  className={cn(
                    'p-4 rounded-xl bg-card/50 border border-border',
                    recentEntry?.id === entry.id && 'hidden'
                  )}
                >
                  <p className="text-xs text-muted-foreground mb-2">
                    {new Date(entry.date).toLocaleDateString('en-US', {
                      weekday: 'short',
                      month: 'short',
                      day: 'numeric',
                    })}
                  </p>
                  <p className="text-sm text-foreground line-clamp-2">{entry.content}</p>
                </div>
              ))}
          </div>
        )}

        {/* Safe Mode Notice */}
        <div className="p-4 rounded-xl bg-secondary/30 border border-border">
          <p className="text-xs text-muted-foreground leading-relaxed">
            <span className="font-medium text-foreground">Safe space:</span> Your writing is
            analyzed to identify themes and patterns. The AI will never diagnose, label
            conditions, or give medical advice.
          </p>
        </div>
      </div>
    </AppLayout>
  );
}

// Mock functions for demo - in production, these would use AI
function generateMockSummary(content: string): string {
  const lower = content.toLowerCase();

  if (lower.includes('tired') || lower.includes('exhausted') || lower.includes('sleep')) {
    return 'Your writing suggests recurring feelings of fatigue. You may want to reflect on what might be contributing to your energy levels.';
  }

  if (lower.includes('work') || lower.includes('deadline') || lower.includes('busy')) {
    return 'Your writing suggests work-related pressure. Consider what boundaries might help you manage these demands.';
  }

  if (lower.includes('anxious') || lower.includes('worried') || lower.includes('stress')) {
    return 'Your writing suggests feelings of anxiety or worry. Reflecting on specific triggers might help you understand these patterns better.';
  }

  return 'Thank you for taking time to reflect. Regular journaling can help you recognize patterns in your thoughts and feelings over time.';
}

function extractThemes(content: string): string[] {
  const themes: string[] = [];
  const lower = content.toLowerCase();

  if (lower.includes('work') || lower.includes('job') || lower.includes('deadline'))
    themes.push('Work');
  if (lower.includes('tired') || lower.includes('exhausted') || lower.includes('sleep'))
    themes.push('Fatigue');
  if (lower.includes('family') || lower.includes('friends') || lower.includes('relationship'))
    themes.push('Relationships');
  if (lower.includes('anxious') || lower.includes('worried') || lower.includes('nervous'))
    themes.push('Anxiety');
  if (lower.includes('happy') || lower.includes('good') || lower.includes('great'))
    themes.push('Positive');

  return themes.slice(0, 3);
}
