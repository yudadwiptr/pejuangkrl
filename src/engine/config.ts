// Pengaturan difficulty, rute KRL, event acak, timer, dan daftar aset
export type WeatherMode = 'normal' | 'rain';
export type RouteId = 'bogor' | 'bekasi' | 'rangkas';
export type RankGrade = 'S' | 'A' | 'B' | 'C';
export type RandomEventId = 'none' | 'ac_mati' | 'sinyal';

export interface RouteConfig {
  id: RouteId;
  name: string;
  corridor: string;
  difficulty: 'Normal' | 'Padat' | 'Ngebut';
  sprintSpeedMultiplier: number;
  doorTimerSeconds: number;
  transitPushMultiplier: number;
}

export const ROUTES: Record<RouteId, RouteConfig> = {
  bogor: {
    id: 'bogor',
    name: 'Lin Bogor',
    corridor: 'Depok → Sudirman',
    difficulty: 'Normal',
    sprintSpeedMultiplier: 1.0,
    doorTimerSeconds: 6.0,
    transitPushMultiplier: 1.0,
  },
  bekasi: {
    id: 'bekasi',
    name: 'Lin Bekasi',
    corridor: 'Bekasi → Tanah Abang',
    difficulty: 'Padat',
    sprintSpeedMultiplier: 1.1,
    doorTimerSeconds: 5.5,
    transitPushMultiplier: 1.35,
  },
  rangkas: {
    id: 'rangkas',
    name: 'Lin Rangkasbitung',
    corridor: 'Serpong → Tanah Abang',
    difficulty: 'Ngebut',
    sprintSpeedMultiplier: 1.25,
    doorTimerSeconds: 4.8,
    transitPushMultiplier: 1.15,
  },
};

export const ROUTE_LIST: RouteConfig[] = [
  ROUTES.bogor,
  ROUTES.bekasi,
  ROUTES.rangkas,
];

export interface RandomEventConfig {
  id: RandomEventId;
  title: string;
  shortNote: string;
  icon: string;
}

export const RANDOM_EVENTS: Record<RandomEventId, RandomEventConfig> = {
  none: {
    id: 'none',
    title: 'Perjalanan Lancar',
    shortNote: 'Tidak ada gangguan operasional',
    icon: '✅',
  },
  ac_mati: {
    id: 'ac_mati',
    title: 'AC Gerbong Mati',
    shortNote: 'Stamina berkurang perlahan saat Transit Manggarai',
    icon: '🥵',
  },
  sinyal: {
    id: 'sinyal',
    title: 'Tertahan Sinyal Manggarai',
    shortNote: 'Jam kantor +4 menit di awal masuk pintu gerbong',
    icon: '🚦',
  },
};

export const GAME_CONFIG = {
  startTimeMinutes: 7 * 60 + 30, // 07:30
  deadlineMinutes: 8 * 60 + 30, // 08:30
  maxStamina: 100,
  assetsWave1: [
    '/assets/bg/bg_gate_stasiun.webp',
    '/assets/bg/bg_peron_pov.webp',
    '/assets/bg/bg_pintu_gerbong.webp',
    '/assets/bg/bg_interior_krl.webp',
    '/assets/sprites/hand_kmt_card.png',
    '/assets/sprites/hand_handgrip.png',
    '/assets/sprites/npc_komuter_1.png',
    '/assets/sprites/npc_komuter_2.png',
    '/assets/sprites/npc_komuter_3.png',
    '/assets/sprites/pintu_krl_kiri.png',
    '/assets/sprites/pintu_krl_kanan.png',
  ],
} as const;

export function formatMinutes(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}
