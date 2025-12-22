import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useDatabase, CheckInRecord } from '@/hooks/useDatabase';
import { Welcome } from './Welcome';
import { Setup } from './Setup';
import { Dashboard } from './Dashboard';
import { CheckIn } from './CheckIn';
import { Results } from './Results';
import { Journal } from './Journal';
import { Insights } from './Insights';
import { SettingsPage } from './SettingsPage';

type Screen =
  | 'welcome'
  | 'setup'
  | 'dashboard'
  | 'checkin'
  | 'results'
  | 'journal'
  | 'insights'
  | 'settings';

const Index = () => {
  const { user, loading: authLoading, signOut } = useAuth();
  const navigate = useNavigate();
  const {
    profile,
    checkIns,
    journalEntries,
    isLoading: dataLoading,
    saveProfile,
    addCheckIn,
    addJournalEntry,
    updateJournalEntry,
    getCurrentStressLevel,
    getStressTrend,
    getInsights,
    clearAllData,
  } = useDatabase();

  const [screen, setScreen] = useState<Screen>('welcome');
  const [lastCheckIn, setLastCheckIn] = useState<CheckInRecord | null>(null);

  // Redirect to auth if not logged in
  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
    }
  }, [authLoading, user, navigate]);

  // Determine initial screen based on profile
  useEffect(() => {
    if (!dataLoading && user) {
      if (profile) {
        setScreen('dashboard');
      } else {
        setScreen('setup');
      }
    }
  }, [dataLoading, user, profile]);

  // Handle profile creation
  const handleSetupComplete = async (data: {
    name?: string;
    ageRange: string;
    workType: string;
    typicalSleepHours: number;
    hasConsented: boolean;
  }) => {
    const newProfile = await saveProfile({
      name: data.name,
      age_range: data.ageRange,
      work_type: data.workType,
      typical_sleep_hours: data.typicalSleepHours,
      has_consented: data.hasConsented,
    });

    if (newProfile) {
      setScreen('dashboard');
    }
  };

  // Handle check-in submission
  const handleCheckInSubmit = async (data: {
    date: string;
    sleepQuality: number;
    energyLevel: number;
    workloadPressure: number;
    emotionalStates: string[];
    physicalSymptoms: string[];
    reflection?: string;
  }) => {
    const newCheckIn = await addCheckIn({
      sleep_quality: data.sleepQuality,
      energy_level: data.energyLevel,
      workload_pressure: data.workloadPressure,
      emotional_states: data.emotionalStates,
      physical_symptoms: data.physicalSymptoms,
      reflection: data.reflection,
    });

    if (newCheckIn) {
      setLastCheckIn(newCheckIn);
      setScreen('results');
    }
  };

  // Handle journal entry
  const handleAddJournalEntry = async (content: string) => {
    const entry = await addJournalEntry(content);
    return entry;
  };

  // Handle data clear and sign out
  const handleClearData = async () => {
    await clearAllData();
    await signOut();
    navigate('/auth');
  };

  if (authLoading || dataLoading) {
    return (
      <div className="min-h-screen gradient-calm flex items-center justify-center">
        <div className="w-12 h-12 rounded-full gradient-accent animate-breathe" />
      </div>
    );
  }

  if (!user) {
    return null; // Will redirect to auth
  }

  // Map database journal entries to component format
  const mappedJournalEntries = journalEntries.map(e => ({
    id: e.id,
    date: e.date,
    content: e.content,
    aiSummary: e.ai_summary || undefined,
    themes: e.themes || undefined,
  }));

  // Map profile for dashboard
  const mappedProfile = profile
    ? {
        name: profile.name || undefined,
        ageRange: profile.age_range as any,
        workType: profile.work_type as any,
        typicalSleepHours: profile.typical_sleep_hours,
        hasConsented: profile.has_consented,
        createdAt: profile.created_at,
      }
    : null;

  switch (screen) {
    case 'setup':
      return (
        <Setup
          onBack={() => {
            signOut();
            navigate('/auth');
          }}
          onComplete={handleSetupComplete}
        />
      );

    case 'dashboard':
      return mappedProfile ? (
        <Dashboard
          profile={mappedProfile}
          stressLevel={getCurrentStressLevel()}
          trend={getStressTrend()}
          onCheckIn={() => setScreen('checkin')}
          onJournal={() => setScreen('journal')}
          onInsights={() => setScreen('insights')}
          onSettings={() => setScreen('settings')}
        />
      ) : null;

    case 'checkin':
      return (
        <CheckIn
          onBack={() => setScreen('dashboard')}
          onSubmit={handleCheckInSubmit}
        />
      );

    case 'results':
      return lastCheckIn ? (
        <Results
          checkIn={{
            id: lastCheckIn.id,
            date: lastCheckIn.date,
            sleepQuality: lastCheckIn.sleep_quality,
            energyLevel: lastCheckIn.energy_level,
            workloadPressure: lastCheckIn.workload_pressure,
            emotionalStates: lastCheckIn.emotional_states as any,
            physicalSymptoms: lastCheckIn.physical_symptoms as any,
            reflection: lastCheckIn.reflection || undefined,
            stressScore: lastCheckIn.stress_score,
            stressLevel: lastCheckIn.stress_level as any,
          }}
          trend={getStressTrend()}
          onBack={() => setScreen('dashboard')}
          onInsights={() => setScreen('insights')}
          onJournal={() => setScreen('journal')}
        />
      ) : (
        <Dashboard
          profile={mappedProfile!}
          stressLevel={getCurrentStressLevel()}
          trend={getStressTrend()}
          onCheckIn={() => setScreen('checkin')}
          onJournal={() => setScreen('journal')}
          onInsights={() => setScreen('insights')}
          onSettings={() => setScreen('settings')}
        />
      );

    case 'journal':
      return (
        <Journal
          entries={mappedJournalEntries}
          onBack={() => setScreen('dashboard')}
          onAddEntry={handleAddJournalEntry}
        />
      );

    case 'insights':
      return (
        <Insights
          insights={getInsights()}
          onBack={() => setScreen('dashboard')}
        />
      );

    case 'settings':
      return (
        <SettingsPage
          onBack={() => setScreen('dashboard')}
          onClearData={handleClearData}
        />
      );

    default:
      return null;
  }
};

export default Index;
