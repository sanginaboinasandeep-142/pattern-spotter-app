export type StressLevel = 'low' | 'moderate' | 'high';

export type TrendDirection = 'rising' | 'stable' | 'improving';

export type AgeRange = '18-25' | '26-35' | '36-45' | '45+';

export type WorkType = 'student' | 'office' | 'freelancer' | 'other';

export type EmotionalState = 'calm' | 'irritable' | 'anxious' | 'overwhelmed';

export type PhysicalSymptom = 'none' | 'headache' | 'fatigue' | 'restlessness';

export interface UserProfile {
  name?: string;
  ageRange: AgeRange;
  workType: WorkType;
  typicalSleepHours: number;
  hasConsented: boolean;
  createdAt: string;
}

export interface CheckIn {
  id: string;
  date: string;
  sleepQuality: number; // 1-5
  energyLevel: number; // 1-5
  workloadPressure: number; // 1-5
  emotionalStates: EmotionalState[];
  physicalSymptoms: PhysicalSymptom[];
  reflection?: string;
  stressScore: number;
  stressLevel: StressLevel;
}

export interface JournalEntry {
  id: string;
  date: string;
  content: string;
  aiSummary?: string;
  themes?: string[];
}

export interface StressInsight {
  averageScore: number;
  trend: TrendDirection;
  topDrivers: string[];
  checkInConsistency: number;
  weeklyScores: number[];
}
