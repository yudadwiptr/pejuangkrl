import { RandomEventId, RouteId, WeatherMode } from './config';

export interface DailyChallenge {
  dateKey: string; // YYYY-MM-DD (waktu lokal)
  route: RouteId;
  weather: WeatherMode;
  event: RandomEventId;
}

const DAILY_ROUTES: RouteId[] = ['bogor', 'bekasi', 'rangkas'];
const DAILY_WEATHERS: WeatherMode[] = ['normal', 'rain'];
const DAILY_EVENTS: RandomEventId[] = ['none', 'ac_mati', 'sinyal'];

export function getLocalDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getYesterdayDateKey(date = new Date()): string {
  const prev = new Date(date);
  prev.setDate(prev.getDate() - 1);
  return getLocalDateKey(prev);
}

function hashDateString(str: string): number {
  let hash = 2166136261;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/** Menghasilkan tantangan harian deterministik yang konsisten sepanjang hari */
export function getDailyChallenge(date = new Date()): DailyChallenge {
  const dateKey = getLocalDateKey(date);
  const seed = hashDateString(`krl-rush-daily-${dateKey}`);

  const route = DAILY_ROUTES[seed % DAILY_ROUTES.length];
  const weather = DAILY_WEATHERS[Math.floor(seed / 7) % DAILY_WEATHERS.length];
  const event = DAILY_EVENTS[Math.floor(seed / 19) % DAILY_EVENTS.length];

  return { dateKey, route, weather, event };
}
