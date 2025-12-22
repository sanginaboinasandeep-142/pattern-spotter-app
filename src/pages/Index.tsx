import { useState, useEffect } from 'react';
import { useAppState } from '@/hooks/useAppState';
import { Welcome } from './Welcome';
import { Setup } from './Setup';
import { Dashboard } from './Dashboard';
import { CheckIn } from './CheckIn';
import { Results } from './Results';
import { Journal } from './Journal';
import { Insights } from './Insights';
import { SettingsPage } from './SettingsPage';
import type { CheckIn as CheckInType } from '@/types/app';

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
  const {
    profile,
    checkIns,
    journalEntries,
    isLoading,
    saveProfile,
    addCheckIn,
    addJournalEntry,
    getCurrentStressLevel,
    getStressTrend,
    getInsights,
    clearAllData,
  } = useAppState();

  const [screen, setScreen] = useState<Screen>('welcome');
  const [lastCheckIn, setLastCheckIn] = useState<CheckInType | null>(null);

  // Determine initial screen based on profile
  useEffect(() => {
    if (!isLoading) {
      if (profile) {
        setScreen('dashboard');
      } else {
        setScreen('welcome');
      }
    }
  }, [isLoading, profile]);

  // Handle check-in submission
  const handleCheckInSubmit = (data: Omit<CheckInType, 'id' | 'stressScore' | 'stressLevel'>) => {
    const newCheckIn = addCheckIn(data);
    setLastCheckIn(newCheckIn);
    setScreen('results');
  };

  // Handle data clear
  const handleClearData = () => {
    clearAllData();
    setScreen('welcome');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen gradient-calm flex items-center justify-center">
        <div className="w-12 h-12 rounded-full gradient-accent animate-breathe" />
      </div>
    );
  }

  switch (screen) {
    case 'welcome':
      return <Welcome onGetStarted={() => setScreen('setup')} />;

    case 'setup':
      return (
        <Setup
          onBack={() => setScreen('welcome')}
          onComplete={(newProfile) => {
            saveProfile(newProfile);
            setScreen('dashboard');
          }}
        />
      );

    case 'dashboard':
      return (
        <Dashboard
          profile={profile!}
          stressLevel={getCurrentStressLevel()}
          trend={getStressTrend()}
          onCheckIn={() => setScreen('checkin')}
          onJournal={() => setScreen('journal')}
          onInsights={() => setScreen('insights')}
          onSettings={() => setScreen('settings')}
        />
      );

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
          checkIn={lastCheckIn}
          trend={getStressTrend()}
          onBack={() => setScreen('dashboard')}
          onInsights={() => setScreen('insights')}
          onJournal={() => setScreen('journal')}
        />
      ) : (
        <Dashboard
          profile={profile!}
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
          entries={journalEntries}
          onBack={() => setScreen('dashboard')}
          onAddEntry={addJournalEntry}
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
