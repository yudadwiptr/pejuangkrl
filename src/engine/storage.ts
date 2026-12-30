import { RandomEventId, RankGrade, RouteId, WeatherMode } from './config';
import { getLocalDateKey, getYesterdayDateKey } from './daily';

export interface RouteRecord {
  bestScore: number;
  bestRank: RankGrade;
}

export type HighScoreMap = Partial<Record<RouteId, RouteRecord>>;

export type AchievementId =
  | 'anti_telat'
  | 'pawang_hujan'
  | 'tahan_banting'
  | 'penguasa_jabodetabek';

export interface AchievementMeta {
  id: AchievementId;
  name: string;
  description: string;
  icon: string;
}

export const ACHIEVEMENTS: AchievementMeta[] = [
  {
    id: 'anti_telat',
    name: 'Pejuang Anti Telat',
    description: 'Dapat Rank S pertama kali',
    icon: '⚡',
  },
  {
    id: 'pawang_hujan',
    name: 'Pawang Hujan',
    description: 'Menang dengan Rank A atau S pada mode Hujan Deras',
    icon: '☔',
  },
  {
    id: 'tahan_banting',
    name: 'Tahan Banting',
    description: 'Selesaikan perjalanan saat event AC Gerbong Mati aktif',
    icon: '🔥',
  },
  {
    id: 'penguasa_jabodetabek',
    name: 'Penguasa Jabodetabek',
    description: 'Selesaikan perjalanan di ketiga rute (Bogor, Bekasi, Rangkasbitung)',
    icon: '🗺️',
  },
];

const STORAGE_KEY = 'krl_rush_high_scores_v1';
const ACHIEVEMENTS_KEY = 'krl_rush_achievements_v1';
const COMPLETED_ROUTES_KEY = 'krl_rush_completed_routes_v1';
const DAILY_STREAK_KEY = 'krl_rush_daily_v1';

export interface DailyStatus {
  streak: number;
  completedToday: boolean;
  lastCompletedDate: string | null;
}

const RANK_ORDER: Record<RankGrade, number> = {
  S: 4,
  A: 3,
  B: 2,
  C: 1,
};

export function getHighScores(): HighScoreMap {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as HighScoreMap;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function getRouteHighScore(route: RouteId): RouteRecord | null {
  const all = getHighScores();
  return all[route] ?? null;
}

export function saveRouteHighScore(
  route: RouteId,
  score: number,
  rank: RankGrade
): { isNewHighScore: boolean; record: RouteRecord } {
  const all = getHighScores();
  const prev = all[route];

  const isNewHighScore = !prev || score > prev.bestScore;
  const bestScore = prev ? Math.max(prev.bestScore, score) : score;
  const bestRank =
    prev && RANK_ORDER[prev.bestRank] > RANK_ORDER[rank]
      ? prev.bestRank
      : rank;

  const record: RouteRecord = { bestScore, bestRank };
  all[route] = record;

  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
    } catch {
      // Abaikan jika storage penuh / mode privat
    }
  }

  return { isNewHighScore, record };
}

export function getUnlockedAchievements(): AchievementId[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(ACHIEVEMENTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as AchievementId[]) : [];
  } catch {
    return [];
  }
}

function getCompletedRoutes(): RouteId[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(COMPLETED_ROUTES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as RouteId[]) : [];
  } catch {
    return [];
  }
}

export function evaluateAndSaveAchievements(params: {
  rank: RankGrade;
  weather: WeatherMode;
  event: RandomEventId;
  route: RouteId;
}): { unlocked: AchievementId[]; newlyUnlocked: AchievementId[] } {
  const existing = new Set<AchievementId>(getUnlockedAchievements());
  const completedRoutes = new Set<RouteId>(getCompletedRoutes());
  completedRoutes.add(params.route);

  const newlyUnlocked: AchievementId[] = [];

  const tryUnlock = (id: AchievementId, condition: boolean) => {
    if (condition && !existing.has(id)) {
      existing.add(id);
      newlyUnlocked.push(id);
    }
  };

  tryUnlock('anti_telat', params.rank === 'S');
  tryUnlock(
    'pawang_hujan',
    params.weather === 'rain' && (params.rank === 'A' || params.rank === 'S')
  );
  tryUnlock('tahan_banting', params.event === 'ac_mati');
  tryUnlock(
    'penguasa_jabodetabek',
    completedRoutes.has('bogor') &&
      completedRoutes.has('bekasi') &&
      completedRoutes.has('rangkas')
  );

  const unlocked = Array.from(existing);

  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(ACHIEVEMENTS_KEY, JSON.stringify(unlocked));
      window.localStorage.setItem(
        COMPLETED_ROUTES_KEY,
        JSON.stringify(Array.from(completedRoutes))
      );
    } catch {
      // Abaikan jika storage tidak tersedia
    }
  }

  return { unlocked, newlyUnlocked };
}

export function getDailyStatus(): DailyStatus {
  const todayKey = getLocalDateKey();
  const yesterdayKey = getYesterdayDateKey();

  if (typeof window === 'undefined') {
    return { streak: 0, completedToday: false, lastCompletedDate: null };
  }

  try {
    const raw = window.localStorage.getItem(DAILY_STREAK_KEY);
    if (!raw) {
      return { streak: 0, completedToday: false, lastCompletedDate: null };
    }
    const parsed = JSON.parse(raw) as {
      streak?: number;
      lastCompletedDate?: string | null;
    };
    const last = parsed.lastCompletedDate ?? null;
    const rawStreak = typeof parsed.streak === 'number' ? parsed.streak : 0;

    if (last === todayKey) {
      return { streak: rawStreak, completedToday: true, lastCompletedDate: last };
    }
    if (last === yesterdayKey) {
      return { streak: rawStreak, completedToday: false, lastCompletedDate: last };
    }
    return { streak: 0, completedToday: false, lastCompletedDate: last };
  } catch {
    return { streak: 0, completedToday: false, lastCompletedDate: null };
  }
}

export function markDailyCompleted(): DailyStatus {
  const todayKey = getLocalDateKey();
  const yesterdayKey = getYesterdayDateKey();
  const current = getDailyStatus();

  if (current.completedToday) {
    return current;
  }

  const nextStreak =
    current.lastCompletedDate === yesterdayKey ? current.streak + 1 : 1;

  const updated: DailyStatus = {
    streak: nextStreak,
    completedToday: true,
    lastCompletedDate: todayKey,
  };

  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(
        DAILY_STREAK_KEY,
        JSON.stringify({
          streak: nextStreak,
          lastCompletedDate: todayKey,
        })
      );
    } catch {
      // Abaikan jika storage tidak tersedia
    }
  }

  return updated;
}
