export interface GameStats {
  gamesPlayed: number;
  gamesWon: number;
  currentStreak: number;
  bestStreak: number;
  bestScore: number;
  totalAttempts: number;
  techniquesLearned: string[];
  dailyHistory: Record<string, DailyResult>;
}

export interface DailyResult {
  challengeId: number;
  won: boolean;
  attempts: number;
  date: string;
}

const STATS_KEY = 'cymidi-stats';
const DAILY_KEY = 'cymidi-daily';

function getDefaultStats(): GameStats {
  return {
    gamesPlayed: 0,
    gamesWon: 0,
    currentStreak: 0,
    bestStreak: 0,
    bestScore: Infinity,
    totalAttempts: 0,
    techniquesLearned: [],
    dailyHistory: {},
  };
}

export function getStats(): GameStats {
  if (typeof window === 'undefined') return getDefaultStats();
  try {
    const raw = localStorage.getItem(STATS_KEY);
    if (!raw) return getDefaultStats();
    return JSON.parse(raw);
  } catch {
    return getDefaultStats();
  }
}

export function saveStats(stats: GameStats): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STATS_KEY, JSON.stringify(stats));
}

export function recordWin(challengeId: number, attempts: number, category: string): GameStats {
  const stats = getStats();
  const today = new Date().toISOString().split('T')[0];

  stats.gamesPlayed++;
  stats.gamesWon++;
  stats.totalAttempts += attempts;
  stats.currentStreak++;
  stats.bestStreak = Math.max(stats.bestStreak, stats.currentStreak);
  if (attempts < stats.bestScore || stats.bestScore === Infinity) {
    stats.bestScore = attempts;
  }
  if (!stats.techniquesLearned.includes(category)) {
    stats.techniquesLearned.push(category);
  }
  stats.dailyHistory[today] = { challengeId, won: true, attempts, date: today };

  saveStats(stats);
  return stats;
}

export interface DailyState {
  challengeId: number;
  messages: Array<{ role: 'user' | 'assistant'; content: string }>;
  attempts: number;
  solved: boolean;
  date: string;
}

export function getDailyState(): DailyState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(DAILY_KEY);
    if (!raw) return null;
    const state = JSON.parse(raw);
    const today = new Date().toISOString().split('T')[0];
    if (state.date !== today) return null;
    return state;
  } catch {
    return null;
  }
}

export function saveDailyState(state: DailyState): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(DAILY_KEY, JSON.stringify(state));
}
