import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import type { StressLevel, TrendDirection } from '@/types/app';

export interface Profile {
  id: string;
  user_id: string;
  name: string | null;
  age_range: string;
  work_type: string;
  typical_sleep_hours: number;
  has_consented: boolean;
  created_at: string;
  updated_at: string;
}

export interface CheckInRecord {
  id: string;
  user_id: string;
  date: string;
  sleep_quality: number;
  energy_level: number;
  workload_pressure: number;
  emotional_states: string[];
  physical_symptoms: string[];
  reflection: string | null;
  stress_score: number;
  stress_level: string;
  created_at: string;
}

export interface JournalRecord {
  id: string;
  user_id: string;
  date: string;
  content: string;
  ai_summary: string | null;
  themes: string[] | null;
  created_at: string;
  updated_at: string;
}

export function useDatabase() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [checkIns, setCheckIns] = useState<CheckInRecord[]>([]);
  const [journalEntries, setJournalEntries] = useState<JournalRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch all data on mount
  const fetchData = useCallback(async () => {
    if (!user) {
      setProfile(null);
      setCheckIns([]);
      setJournalEntries([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);

    try {
      // Fetch profile
      const { data: profileData } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      setProfile(profileData);

      // Fetch check-ins
      const { data: checkInsData } = await supabase
        .from('check_ins')
        .select('*')
        .eq('user_id', user.id)
        .order('date', { ascending: true });

      setCheckIns(checkInsData || []);

      // Fetch journal entries
      const { data: journalData } = await supabase
        .from('journal_entries')
        .select('*')
        .eq('user_id', user.id)
        .order('date', { ascending: true });

      setJournalEntries(journalData || []);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Save profile
  const saveProfile = async (data: {
    name?: string;
    age_range: string;
    work_type: string;
    typical_sleep_hours: number;
    has_consented: boolean;
  }) => {
    if (!user) return null;

    const { data: newProfile, error } = await supabase
      .from('profiles')
      .insert({
        user_id: user.id,
        name: data.name || null,
        age_range: data.age_range,
        work_type: data.work_type,
        typical_sleep_hours: data.typical_sleep_hours,
        has_consented: data.has_consented,
      })
      .select()
      .single();

    if (error) {
      console.error('Error saving profile:', error);
      return null;
    }

    setProfile(newProfile);
    return newProfile;
  };

  // Add check-in
  const addCheckIn = async (data: {
    sleep_quality: number;
    energy_level: number;
    workload_pressure: number;
    emotional_states: string[];
    physical_symptoms: string[];
    reflection?: string;
  }) => {
    if (!user) return null;

    // Calculate stress score
    const stressScore = calculateStressScore(data, checkIns);
    const stressLevel = getStressLevel(stressScore);

    const { data: newCheckIn, error } = await supabase
      .from('check_ins')
      .insert({
        user_id: user.id,
        date: new Date().toISOString(),
        sleep_quality: data.sleep_quality,
        energy_level: data.energy_level,
        workload_pressure: data.workload_pressure,
        emotional_states: data.emotional_states,
        physical_symptoms: data.physical_symptoms,
        reflection: data.reflection || null,
        stress_score: stressScore,
        stress_level: stressLevel,
      })
      .select()
      .single();

    if (error) {
      console.error('Error adding check-in:', error);
      return null;
    }

    setCheckIns(prev => [...prev, newCheckIn]);
    return newCheckIn;
  };

  // Add journal entry
  const addJournalEntry = async (content: string) => {
    if (!user) return null;

    const { data: newEntry, error } = await supabase
      .from('journal_entries')
      .insert({
        user_id: user.id,
        date: new Date().toISOString(),
        content,
      })
      .select()
      .single();

    if (error) {
      console.error('Error adding journal entry:', error);
      return null;
    }

    setJournalEntries(prev => [...prev, newEntry]);
    return newEntry;
  };

  // Update journal entry with AI summary
  const updateJournalEntry = async (id: string, updates: { ai_summary?: string; themes?: string[] }) => {
    const { data: updated, error } = await supabase
      .from('journal_entries')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Error updating journal entry:', error);
      return null;
    }

    setJournalEntries(prev => prev.map(e => (e.id === id ? updated : e)));
    return updated;
  };

  // Get current stress level
  const getCurrentStressLevel = (): StressLevel => {
    if (checkIns.length === 0) return 'low';
    const latest = checkIns[checkIns.length - 1];
    return latest.stress_level as StressLevel;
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

    const lastAvg = lastWeek.reduce((sum, c) => sum + c.stress_score, 0) / lastWeek.length;
    const prevAvg = previousWeek.reduce((sum, c) => sum + c.stress_score, 0) / previousWeek.length;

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
      ? last7Days.reduce((sum, c) => sum + c.stress_score, 0) / last7Days.length
      : 0;

    // Find top drivers
    const drivers: Record<string, number> = {};
    last7Days.forEach(c => {
      if (c.sleep_quality <= 2) drivers['Poor Sleep'] = (drivers['Poor Sleep'] || 0) + 1;
      if (c.energy_level <= 2) drivers['Low Energy'] = (drivers['Low Energy'] || 0) + 1;
      if (c.workload_pressure >= 4) drivers['High Workload'] = (drivers['High Workload'] || 0) + 1;
      c.emotional_states.forEach(e => {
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
      return dayCheckIn?.stress_score || 0;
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
  const clearAllData = async () => {
    if (!user) return;

    await supabase.from('check_ins').delete().eq('user_id', user.id);
    await supabase.from('journal_entries').delete().eq('user_id', user.id);
    await supabase.from('profiles').delete().eq('user_id', user.id);

    setProfile(null);
    setCheckIns([]);
    setJournalEntries([]);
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
    refetch: fetchData,
  };
}

// Helper functions
function calculateStressScore(
  checkIn: {
    sleep_quality: number;
    energy_level: number;
    workload_pressure: number;
    emotional_states: string[];
    physical_symptoms: string[];
  },
  allCheckIns: CheckInRecord[]
): number {
  let score = 0;

  // Base score components
  if (checkIn.sleep_quality <= 2) score += 2;
  if (checkIn.energy_level <= 2) score += 2;
  if (checkIn.workload_pressure >= 4) score += 2;

  // Emotional indicators
  checkIn.emotional_states.forEach(state => {
    if (state === 'irritable') score += 2;
    if (state === 'anxious') score += 3;
    if (state === 'overwhelmed') score += 3;
  });

  // Physical symptoms
  checkIn.physical_symptoms.forEach(symptom => {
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

  return Math.min(score, 15);
}

function getStressLevel(score: number): StressLevel {
  if (score <= 4) return 'low';
  if (score <= 8) return 'moderate';
  return 'high';
}

function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}
