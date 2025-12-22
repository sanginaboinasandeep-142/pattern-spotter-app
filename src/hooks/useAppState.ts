import { useState, useEffect } from 'react';
import type { UserProfile, CheckIn, JournalEntry, StressLevel, TrendDirection } from '@/types/app';

const STORAGE_KEYS = {
  profile: 'stress-app-profile',
  checkIns: 'stress-app-checkins',
  journal: 'stress-app-journal',
};

export function useAppState() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [checkIns, setCheckIns] = useState<CheckIn[]>([]);
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load from localStorage on mount
  useEffect(() => {
    const storedProfile = localStorage.getItem(STORAGE_KEYS.profile);
    const storedCheckIns = localStorage.getItem(STORAGE_KEYS.checkIns);
    const storedJournal = localStorage.getItem(STORAGE_KEYS.journal);

    if (storedProfile) setProfile(JSON.parse(storedProfile));
    if (storedCheckIns) setCheckIns(JSON.parse(storedCheckIns));
    if (storedJournal) setJournalEntries(JSON.parse(storedJournal));
    
    setIsLoading(false);
  }, []);

  // Save profile
  const saveProfile = (newProfile: UserProfile) => {
    setProfile(newProfile);
    localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(newProfile));
  };

  // Add check-in
  const addCheckIn = (checkIn: Omit<CheckIn, 'id' | 'stressScore' | 'stressLevel'>) => {
    const stressScore = calculateStressScore(checkIn, checkIns);
    const stressLevel = getStressLevel(stressScore);
    
    const newCheckIn: CheckIn = {
      ...checkIn,
      id: crypto.randomUUID(),
      stressScore,
      stressLevel,
    };

    const updated = [...checkIns, newCheckIn];
    setCheckIns(updated);
    localStorage.setItem(STORAGE_KEYS.checkIns, JSON.stringify(updated));
    return newCheckIn;
  };

  // Add journal entry
  const addJournalEntry = (content: string) => {
    const newEntry: JournalEntry = {
      id: crypto.randomUUID(),
      date: new Date().toISOString(),
      content,
    };

    const updated = [...journalEntries, newEntry];
    setJournalEntries(updated);
    localStorage.setItem(STORAGE_KEYS.journal, JSON.stringify(updated));
    return newEntry;
  };

  // Update journal entry with AI summary
  const updateJournalEntry = (id: string, updates: Partial<JournalEntry>) => {
    const updated = journalEntries.map(entry => 
      entry.id === id ? { ...entry, ...updates } : entry
    );
    setJournalEntries(updated);
    localStorage.setItem(STORAGE_KEYS.journal, JSON.stringify(updated));
  };

  // Get current stress level
  const getCurrentStressLevel = (): StressLevel => {
    if (checkIns.length === 0) return 'low';
    const latest = checkIns[checkIns.length - 1];
    return latest.stressLevel;
  };

  // Get stress trend
  const getStressTrend = (): TrendDirection => {
    if (checkIns.length < 2) return 'stable';

    const now = new Date();
    const lastWeek = checkIns.filter(c => {
      const date = new Date(c.date);
      const diff = (now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24);
      return diff <= 7;
    });

    const previousWeek = checkIns.filter(c => {
      const date = new Date(c.date);
      const diff = (now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24);
      return diff > 7 && diff <= 14;
    });

    if (lastWeek.length === 0 || previousWeek.length === 0) return 'stable';

    const lastAvg = lastWeek.reduce((sum, c) => sum + c.stressScore, 0) / lastWeek.length;
    const prevAvg = previousWeek.reduce((sum, c) => sum + c.stressScore, 0) / previousWeek.length;

    const change = ((lastAvg - prevAvg) / prevAvg) * 100;

    if (change >= 20) return 'rising';
    if (change <= -20) return 'improving';
    return 'stable';
  };

  // Get insights
  const getInsights = () => {
    const now = new Date();
    const last7Days = checkIns.filter(c => {
      const date = new Date(c.date);
      const diff = (now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24);
      return diff <= 7;
    });

    const averageScore = last7Days.length > 0
      ? last7Days.reduce((sum, c) => sum + c.stressScore, 0) / last7Days.length
      : 0;

    // Find top drivers
    const drivers: Record<string, number> = {};
    last7Days.forEach(c => {
      if (c.sleepQuality <= 2) drivers['Poor Sleep'] = (drivers['Poor Sleep'] || 0) + 1;
      if (c.energyLevel <= 2) drivers['Low Energy'] = (drivers['Low Energy'] || 0) + 1;
      if (c.workloadPressure >= 4) drivers['High Workload'] = (drivers['High Workload'] || 0) + 1;
      c.emotionalStates.forEach(e => {
        if (e !== 'calm') drivers[capitalize(e)] = (drivers[capitalize(e)] || 0) + 1;
      });
    });

    const topDrivers = Object.entries(drivers)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([name]) => name);

    // Weekly scores for chart
    const weeklyScores = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - i));
      const dayStr = date.toDateString();
      const dayCheckIn = checkIns.find(c => new Date(c.date).toDateString() === dayStr);
      return dayCheckIn?.stressScore || 0;
    });

    return {
      averageScore,
      trend: getStressTrend(),
      topDrivers,
      checkInConsistency: (last7Days.length / 7) * 100,
      weeklyScores,
    };
  };

  // Clear all data
  const clearAllData = () => {
    setProfile(null);
    setCheckIns([]);
    setJournalEntries([]);
    Object.values(STORAGE_KEYS).forEach(key => localStorage.removeItem(key));
  };

  return {
    profile,
    checkIns,
    journalEntries,
    isLoading,
    saveProfile,
    addCheckIn,
    addJournalEntry,
    updateJournalEntry,
    getCurrentStressLevel,
    getStressTrend,
    getInsights,
    clearAllData,
  };
}

// Helper functions
function calculateStressScore(
  checkIn: Omit<CheckIn, 'id' | 'stressScore' | 'stressLevel'>,
  allCheckIns: CheckIn[]
): number {
  let score = 0;

  // Base score components
  if (checkIn.sleepQuality <= 2) score += 2;
  if (checkIn.energyLevel <= 2) score += 2;
  if (checkIn.workloadPressure >= 4) score += 2;

  // Emotional indicators
  checkIn.emotionalStates.forEach(state => {
    if (state === 'irritable') score += 2;
    if (state === 'anxious') score += 3;
    if (state === 'overwhelmed') score += 3;
  });

  // Physical symptoms
  checkIn.physicalSymptoms.forEach(symptom => {
    if (symptom !== 'none') score += 2;
  });

  // Behavioral modifiers
  const now = new Date();
  const last7Days = allCheckIns.filter(c => {
    const date = new Date(c.date);
    const diff = (now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24);
    return diff <= 7;
  });

  const missedDays = 7 - last7Days.length;
  if (missedDays >= 4) score += 2;
  else if (missedDays >= 2) score += 1;

  return Math.min(score, 15); // Cap at 15
}

function getStressLevel(score: number): StressLevel {
  if (score <= 4) return 'low';
  if (score <= 8) return 'moderate';
  return 'high';
}

function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}
