import React from 'react';
import {
  RANDOM_EVENTS,
  ROUTES,
  ROUTE_LIST,
  RouteId,
  WeatherMode,
} from '../engine/config';
import { DailyChallenge } from '../engine/daily';
import {
  ACHIEVEMENTS,
  AchievementId,
  DailyStatus,
  HighScoreMap,
} from '../engine/storage';

interface MenuScreenProps {
  route: RouteId;
  onSelectRoute: (route: RouteId) => void;
  weather: WeatherMode;
  onSelectWeather: (mode: WeatherMode) => void;
  highScores: HighScoreMap;
  unlockedAchievements: AchievementId[];
  dailyChallenge: DailyChallenge;
  dailyStatus: DailyStatus;
  onStart: () => void;
  onStartDaily: () => void;
  onToggleFullscreen: () => void;
}

const DIFFICULTY_BADGE: Record<'Normal' | 'Padat' | 'Ngebut', string> = {
  Normal: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40',
  Padat: 'bg-amber-500/20 text-amber-300 border-amber-400/40',
  Ngebut: 'bg-red-500/20 text-red-300 border-red-400/40',
};

export const MenuScreen: React.FC<MenuScreenProps> = ({
  route,
  onSelectRoute,
  weather,
  onSelectWeather,
  highScores,
  unlockedAchievements,
  dailyChallenge,
  dailyStatus,
  onStart,
  onStartDaily,
  onToggleFullscreen,
}) => {
  const dailyRoute = ROUTES[dailyChallenge.route];
  const dailyEvent = RANDOM_EVENTS[dailyChallenge.event];

  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-hidden bg-slate-950 text-white p-4">
      <img
        src="/assets/bg/bg_peron_pov.webp"
        alt=""
        onError={(e) => {
          e.currentTarget.style.display = 'none';
        }}
        className="absolute inset-0 w-full h-full object-cover opacity-30 scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/75 to-slate-950/60" />

      {/* Tombol Fullscreen pojok kanan atas */}
      <button
        onClick={onToggleFullscreen}
        className="absolute top-4 right-5 z-20 px-3 py-2 rounded-xl bg-slate-900/80 border border-slate-700/70 hover:bg-slate-800 text-xs font-semibold text-slate-200 flex items-center gap-1.5 backdrop-blur-sm transition cursor-pointer"
        title="Layar Penuh (Fullscreen)"
      >
        <span className="text-base leading-none">⛶</span>
        <span className="hidden sm:inline">Fullscreen</span>
      </button>

      <div className="relative z-10 max-w-3xl w-full p-5 md:p-6 rounded-3xl bg-slate-900/88 border border-slate-700/70 backdrop-blur-md text-center shadow-2xl">
        <div className="inline-flex items-center gap-2 px-3 py-0.5 rounded-full bg-red-600/20 border border-red-500/40 text-red-400 text-[11px] font-semibold tracking-wider uppercase mb-2">
          2.5D First-Person POV • Widescreen Edition
        </div>
        <h1 className="text-4xl md:text-5xl font-black tracking-tight text-white mb-1">
          KRL <span className="text-red-500">RUSH</span>
        </h1>
        <p className="text-slate-300 text-xs md:text-sm max-w-xl mx-auto mb-4">
          Tap-in, sprint ke peron, cari celah gerbong, dan bertahan di Transit Manggarai sebelum jam 08:30!
        </p>

        {/* Kartu Tantangan Harian (Daily Commute) */}
        <div className="mb-4 p-3 rounded-2xl bg-gradient-to-r from-indigo-950/80 via-slate-900/90 to-amber-950/60 border border-indigo-400/40 flex flex-col sm:flex-row items-center justify-between gap-3 text-left">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-300">
                🗓️ Tantangan Harian ({dailyChallenge.dateKey})
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-400/20 border border-amber-400/50 text-amber-200">
                🔥 Streak: {dailyStatus.streak} Hari
              </span>
              {dailyStatus.completedToday && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-emerald-300">
                  ✅ Selesai Hari Ini
                </span>
              )}
            </div>
            <p className="text-xs text-slate-200 mt-1">
              <strong>{dailyRoute.name}</strong> •{' '}
              {dailyChallenge.weather === 'rain' ? '🌧️ Hujan Deras' : '☀️ Normal'} •{' '}
              {dailyEvent.icon} {dailyEvent.title}
            </p>
          </div>
          <button
            onClick={onStartDaily}
            className="shrink-0 w-full sm:w-auto px-4 py-2 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white font-bold text-xs shadow-lg shadow-indigo-900/40 transition cursor-pointer"
          >
            Main Tantangan Harian ▶
          </button>
        </div>

        {/* Pilihan Rute KRL */}
        <div className="mb-4">
          <span className="text-[11px] uppercase tracking-widest text-slate-400 block mb-2">
            Atau Pilih Rute KRL Bebas
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-left">
            {ROUTE_LIST.map((r) => {
              const selected = route === r.id;
              const rec = highScores[r.id];
              return (
                <button
                  key={r.id}
                  onClick={() => onSelectRoute(r.id)}
                  className={`p-3 rounded-2xl border transition cursor-pointer flex flex-col justify-between ${
                    selected
                      ? 'bg-red-600/20 border-red-400 shadow-lg shadow-red-600/20 ring-1 ring-red-400/50'
                      : 'bg-slate-800/75 border-slate-700 hover:bg-slate-800 hover:border-slate-500'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-0.5">
                      <span className="font-extrabold text-sm text-white">
                        {r.name}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${DIFFICULTY_BADGE[r.difficulty]}`}
                      >
                        {r.difficulty}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-300">{r.corridor}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">
                      Sprint {r.sprintSpeedMultiplier}x • Pintu {r.doorTimerSeconds}d • Transit {r.transitPushMultiplier}x
                    </p>
                  </div>

                  <div className="mt-2 pt-1.5 border-t border-slate-700/70 flex items-center justify-between text-[11px]">
                    <span className="text-slate-400">Rekor:</span>
                    {rec ? (
                      <span className="font-mono font-bold text-amber-300">
                        🏆 {rec.bestScore} ({rec.bestRank})
                      </span>
                    ) : (
                      <span className="text-slate-500 italic">Belum ada</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Pilihan Cuaca + Tombol Mulai */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5 max-w-2xl mx-auto">
          <div className="grid grid-cols-2 gap-2 sm:w-68 shrink-0">
            <button
              onClick={() => onSelectWeather('normal')}
              className={`px-3 py-2.5 rounded-xl text-xs md:text-sm font-semibold border transition cursor-pointer ${
                weather === 'normal'
                  ? 'bg-yellow-400 text-slate-950 border-yellow-300 shadow-lg shadow-yellow-400/20'
                  : 'bg-slate-800/80 text-slate-300 border-slate-700 hover:bg-slate-800'
              }`}
            >
              ☀️ Normal
            </button>
            <button
              onClick={() => onSelectWeather('rain')}
              className={`px-3 py-2.5 rounded-xl text-xs md:text-sm font-semibold border transition cursor-pointer ${
                weather === 'rain'
                  ? 'bg-sky-400 text-slate-950 border-sky-300 shadow-lg shadow-sky-400/20'
                  : 'bg-slate-800/80 text-slate-300 border-slate-700 hover:bg-slate-800'
              }`}
            >
              🌧️ Hujan Deras
            </button>
          </div>

          <button
            onClick={onStart}
            className="flex-1 py-3 px-6 rounded-xl bg-red-600 hover:bg-red-500 active:scale-[0.99] font-bold text-base tracking-wide shadow-xl shadow-red-600/30 transition cursor-pointer"
          >
            🚆 Mulai Berangkat
          </button>
        </div>

        {/* Baris Lencana / Achievement Ringkas */}
        <div className="mt-3.5 pt-3 border-t border-slate-800/90 flex flex-wrap items-center justify-center gap-1.5">
          {ACHIEVEMENTS.map((ach) => {
            const isUnlocked = unlockedAchievements.includes(ach.id);
            return (
              <div
                key={ach.id}
                title={`${ach.name}: ${ach.description}`}
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[11px] font-semibold transition ${
                  isUnlocked
                    ? 'bg-amber-500/15 border-amber-400/60 text-amber-200 shadow-sm shadow-amber-500/15'
                    : 'bg-slate-900/60 border-slate-800 text-slate-500 grayscale opacity-55'
                }`}
              >
                <span>{ach.icon}</span>
                <span>{ach.name}</span>
              </div>
            );
          })}
        </div>

        <p className="mt-2.5 text-[11px] text-slate-400">
          Kontrol: Klik/Swipe + <kbd className="px-1.5 py-0.5 bg-slate-800 rounded">A</kbd>{' '}
          <kbd className="px-1.5 py-0.5 bg-slate-800 rounded">D</kbd> /{' '}
          <kbd className="px-1.5 py-0.5 bg-slate-800 rounded">←</kbd>{' '}
          <kbd className="px-1.5 py-0.5 bg-slate-800 rounded">→</kbd> +{' '}
          <kbd className="px-1.5 py-0.5 bg-slate-800 rounded">Spasi</kbd> •{' '}
          <kbd className="px-1.5 py-0.5 bg-slate-800 rounded">Esc</kbd> Jeda
        </p>
      </div>
    </div>
  );
};
