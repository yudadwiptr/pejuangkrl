import React, { useState } from 'react';
import { ROUTES, RankGrade, RouteId, WeatherMode } from '../engine/config';
import { ACHIEVEMENTS, AchievementId } from '../engine/storage';

interface ResultModalProps {
  rank: RankGrade;
  score: number;
  arrivalTime: string;
  stamina: number;
  weather: WeatherMode;
  route: RouteId;
  isNewHighScore: boolean;
  bestScore: number;
  newlyUnlockedAchievements: AchievementId[];
  isDailyChallenge: boolean;
  dailyStreak: number;
  onRestart: () => void;
  onBackToMenu: () => void;
}

interface RankStyle {
  title: string;
  stampClass: string;
  glowClass: string;
  badgeText: string;
}

const RANK_CONFIG: Record<RankGrade, RankStyle> = {
  S: {
    title: 'Pejuang Commuter Sejati',
    stampClass: 'border-amber-400 text-amber-300 bg-amber-500/15',
    glowClass: 'shadow-[0_0_45px_rgba(251,191,36,0.35)]',
    badgeText: 'LULUS SEMPURNA',
  },
  A: {
    title: 'Karyawan Teladan',
    stampClass: 'border-emerald-400 text-emerald-300 bg-emerald-500/15',
    glowClass: 'shadow-[0_0_40px_rgba(52,211,153,0.3)]',
    badgeText: 'TEPAT WAKTU',
  },
  B: {
    title: 'Masih Aman, Ngos-ngosan',
    stampClass: 'border-yellow-400 text-yellow-300 bg-yellow-500/15',
    glowClass: 'shadow-[0_0_40px_rgba(250,204,21,0.28)]',
    badgeText: 'AMAN TIPIS',
  },
  C: {
    title: 'Nyaris Telat / Potong Gaji',
    stampClass: 'border-red-500 text-red-400 bg-red-500/15',
    glowClass: 'shadow-[0_0_40px_rgba(239,68,68,0.35)]',
    badgeText: 'PERINGATAN HRD',
  },
};

export const ResultModal: React.FC<ResultModalProps> = ({
  rank,
  score,
  arrivalTime,
  stamina,
  weather,
  route,
  isNewHighScore,
  bestScore,
  newlyUnlockedAchievements,
  isDailyChallenge,
  dailyStreak,
  onRestart,
  onBackToMenu,
}) => {
  const [copied, setCopied] = useState(false);
  const cfg = RANK_CONFIG[rank];
  const routeCfg = ROUTES[route];
  const newBadges = ACHIEVEMENTS.filter((a) =>
    newlyUnlockedAchievements.includes(a.id)
  );

  const handleCopyShare = async () => {
    const weatherIcon = weather === 'rain' ? '🌧️' : '☀️';
    const dailyTag = isDailyChallenge ? ' [Tantangan Harian]' : '';
    const text = `🚇 KRL RUSH${dailyTag} | ${routeCfg.name} ${weatherIcon} | Rank ${rank} | Tiba ${arrivalTime} | Skor ${score}`;

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Abaikan jika izin clipboard ditolak
    }
  };

  return (
    <div className="relative w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white p-5 overflow-hidden">
      {/* Dekorasi latar lembut */}
      <div className="pointer-events-none absolute -top-24 -left-24 w-80 h-80 rounded-full bg-red-600/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 w-80 h-80 rounded-full bg-amber-500/10 blur-3xl" />

      <div className="relative z-10 max-w-xl w-full p-6 md:p-7 rounded-3xl bg-slate-900/90 border border-slate-700/80 shadow-2xl backdrop-blur-md">
        <div className="flex flex-col md:flex-row items-center justify-between gap-5 mb-5">
          <div className="text-center md:text-left">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 mb-2">
              <span className="inline-block px-3 py-1 rounded-full bg-slate-800 border border-slate-700 text-[11px] uppercase tracking-widest text-emerald-400 font-semibold">
                {routeCfg.name} • {routeCfg.difficulty}
              </span>
              {isNewHighScore && (
                <span className="inline-block px-3 py-1 rounded-full bg-amber-400/20 border border-amber-400 text-[11px] uppercase tracking-wider text-amber-300 font-extrabold animate-pulse">
                  🏆 NEW HIGH SCORE!
                </span>
              )}
              {isDailyChallenge && (
                <span className="inline-block px-3 py-1 rounded-full bg-indigo-500/25 border border-indigo-400 text-[11px] uppercase tracking-wider text-indigo-200 font-bold">
                  🗓️ Tantangan Harian Selesai • 🔥 Streak {dailyStreak}
                </span>
              )}
            </div>
            <h2 className="text-2xl md:text-3xl font-black tracking-tight text-white">
              {cfg.title}
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Rekor terbaik {routeCfg.name}:{' '}
              <span className="text-amber-300 font-mono font-bold">{bestScore}</span>
            </p>
          </div>

          {/* Stempel Ranking Miring dengan Animasi Pop-in */}
          <div
            className={`animate-stamp-pop shrink-0 w-28 h-28 md:w-32 md:h-32 rounded-2xl border-4 border-double flex flex-col items-center justify-center select-none ${cfg.stampClass} ${cfg.glowClass}`}
          >
            <span className="text-[10px] font-extrabold tracking-widest uppercase opacity-90">
              RANK
            </span>
            <span className="text-5xl md:text-6xl font-black leading-none my-0.5">
              {rank}
            </span>
            <span className="text-[9px] font-bold tracking-wider uppercase px-1.5 py-0.5 rounded bg-black/25">
              {cfg.badgeText}
            </span>
          </div>
        </div>

        {/* Ringkasan Statistik */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-6">
          <div className="p-3 rounded-2xl bg-slate-950/70 border border-slate-800 text-center">
            <span className="block text-[11px] text-slate-400">Jam Tiba</span>
            <span className="block text-lg font-mono font-bold text-white mt-0.5">
              {arrivalTime}
            </span>
          </div>
          <div className="p-3 rounded-2xl bg-slate-950/70 border border-slate-800 text-center">
            <span className="block text-[11px] text-slate-400">Sisa Stamina</span>
            <span className="block text-lg font-mono font-bold text-emerald-400 mt-0.5">
              {Math.round(stamina)}%
            </span>
          </div>
          <div className="p-3 rounded-2xl bg-slate-950/70 border border-slate-800 text-center">
            <span className="block text-[11px] text-slate-400">Mode Cuaca</span>
            <span className="block text-sm font-bold text-sky-300 mt-1">
              {weather === 'rain' ? '🌧️ Hujan' : '☀️ Normal'}
            </span>
          </div>
          <div className="p-3 rounded-2xl bg-slate-950/70 border border-slate-800 text-center">
            <span className="block text-[11px] text-slate-400">Skor Akhir</span>
            <span className="block text-lg font-mono font-bold text-amber-300 mt-0.5">
              {score}
            </span>
          </div>
        </div>

        {/* Notifikasi Lencana Baru Terbuka */}
        {newBadges.length > 0 && (
          <div className="mb-5 p-3 rounded-2xl bg-amber-500/15 border border-amber-400/50 flex flex-wrap items-center justify-center gap-2 text-xs">
            <span className="font-extrabold uppercase tracking-wider text-amber-300">
              🏅 Lencana Baru Terbuka:
            </span>
            {newBadges.map((b) => (
              <span
                key={b.id}
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-100 font-bold"
              >
                {b.icon} {b.name}
              </span>
            ))}
          </div>
        )}

        {/* Tombol Aksi */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <button
            onClick={onRestart}
            className="w-full py-3 rounded-xl bg-red-600 hover:bg-red-500 active:scale-[0.99] font-bold text-sm md:text-base text-white shadow-lg shadow-red-900/30 transition cursor-pointer"
          >
            🚆 Berangkat Lagi
          </button>
          <button
            onClick={handleCopyShare}
            className={`w-full py-3 rounded-xl font-bold text-sm md:text-base border transition cursor-pointer ${
              copied
                ? 'bg-emerald-600/90 border-emerald-400 text-white'
                : 'bg-slate-800 hover:bg-slate-700 border-slate-600 text-amber-300'
            }`}
          >
            {copied ? '✅ Tersalin!' : '📋 Salin Hasil'}
          </button>
          <button
            onClick={onBackToMenu}
            className="w-full py-3 rounded-xl bg-slate-800 hover:bg-slate-700 active:scale-[0.99] border border-slate-600 font-bold text-sm md:text-base text-slate-100 transition cursor-pointer"
          >
            Kembali ke Menu
          </button>
        </div>
      </div>
    </div>
  );
};
