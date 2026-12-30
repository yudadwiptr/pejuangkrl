import React, { useEffect, useRef, useState } from 'react';
import { WeatherMode } from '../engine/config';
import { audioManager } from '../engine/audio';

interface Phase4TransitProps {
  weather: WeatherMode;
  pushMultiplier?: number;
  acMati?: boolean;
  paused?: boolean;
  onStaminaChange?: (delta: number) => void;
  onComboIncrement?: () => void;
  onComboBreak?: () => void;
  onComplete: (scoreDelta: number) => void;
}

export const Phase4Transit: React.FC<Phase4TransitProps> = ({
  weather,
  pushMultiplier = 1.0,
  acMati = false,
  paused = false,
  onStaminaChange,
  onComboIncrement,
  onComboBreak,
  onComplete,
}) => {
  const [balance, setBalance] = useState(50); // 0..100, zona aman 30..70
  const [surviveTime, setSurviveTime] = useState(7.0);
  const [shaking, setShaking] = useState(false);

  const pausedRef = useRef(paused);
  const completedRef = useRef(false);
  const wasSafeRef = useRef(true);
  const stayedSafeRef = useRef(true);
  const lastWarningRef = useRef(0);
  const shakeTimerRef = useRef<number | null>(null);
  const touchStartXRef = useRef<number | null>(null);
  const comboIncRef = useRef(onComboIncrement);
  const comboBreakRef = useRef(onComboBreak);

  useEffect(() => {
    comboIncRef.current = onComboIncrement;
    comboBreakRef.current = onComboBreak;
  }, [onComboIncrement, onComboBreak]);

  useEffect(() => {
    audioManager.announce('Stasiun Manggarai, stasiun transit.');
  }, []);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const pushStrength = (weather === 'rain' ? 4.2 : 3.0) * pushMultiplier;

    const tick = setInterval(() => {
      if (pausedRef.current) return;
      setBalance((b) => {
        const drift = (Math.random() > 0.5 ? 1 : -1) * pushStrength;
        return Math.max(0, Math.min(100, b + drift));
      });
      if (acMati && onStaminaChange) {
        onStaminaChange(-0.4);
      }
      setSurviveTime((t) => {
        if (t <= 0.1) {
          clearInterval(tick);
          if (!completedRef.current) {
            completedRef.current = true;
            audioManager.playTapOk();
            if (stayedSafeRef.current) {
              comboIncRef.current?.();
            }
            setTimeout(() => onComplete(300), 0);
          }
          return 0;
        }
        return +(t - 0.1).toFixed(1);
      });
    }, 100);

    const onKeyDown = (e: KeyboardEvent) => {
      if (pausedRef.current) return;
      if (e.key === 'a' || e.key === 'A' || e.key === 'ArrowLeft') {
        setBalance((b) => Math.max(0, b - 7));
      } else if (e.key === 'd' || e.key === 'D' || e.key === 'ArrowRight') {
        setBalance((b) => Math.min(100, b + 7));
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      clearInterval(tick);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [weather, pushMultiplier, acMati, onStaminaChange, onComplete]);

  const isSafe = balance >= 30 && balance <= 70;

  useEffect(() => {
    const now = performance.now();
    if (!isSafe && (wasSafeRef.current || now - lastWarningRef.current > 450)) {
      lastWarningRef.current = now;
      stayedSafeRef.current = false;
      comboBreakRef.current?.();
      audioManager.playHit();
      setShaking(false);
      if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
      requestAnimationFrame(() => {
        setShaking(true);
        shakeTimerRef.current = window.setTimeout(() => setShaking(false), 340);
      });
    }
    wasSafeRef.current = isSafe;
  }, [isSafe, balance]);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (pausedRef.current || e.touches.length === 0) return;
    touchStartXRef.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (pausedRef.current || touchStartXRef.current === null || e.changedTouches.length === 0) return;
    const dx = e.changedTouches[0].clientX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (Math.abs(dx) >= 25) {
      if (dx < 0) setBalance((b) => Math.max(0, b - 9));
      else setBalance((b) => Math.min(100, b + 9));
    }
  };

  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className={`relative w-full h-full flex flex-col items-center justify-center overflow-hidden bg-slate-900 ${
        shaking ? 'animate-shake' : ''
      }`}
    >
      <img
        src="/assets/bg/bg_interior_krl.webp"
        alt="Interior Gerbong KRL"
        onError={(e) => {
          e.currentTarget.style.display = 'none';
        }}
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div
        className={`absolute inset-0 transition-colors duration-150 ${
          isSafe ? 'bg-slate-950/40' : 'bg-red-950/45'
        }`}
      />

      {/* POV Tangan Pegang Handgrip */}
      <img
        src="/assets/sprites/hand_handgrip.png"
        alt=""
        onError={(e) => {
          e.currentTarget.style.display = 'none';
        }}
        style={{ transform: `translateX(${(balance - 50) * 1.4}px)` }}
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-56 md:w-72 drop-shadow-2xl z-10 transition-transform duration-75"
      />

      <div className="relative z-20 mt-44 max-w-lg w-full px-6 text-center">
        <div className="mb-3 px-4 py-2 rounded-xl bg-slate-950/85 border border-slate-700 text-white text-sm font-semibold">
          🚇 Transit Manggarai! Tahan posisi di zona hijau ({surviveTime.toFixed(1)} dtk)
          {acMati && (
            <span className="block text-[11px] text-amber-300 font-medium mt-0.5">
              🥵 AC Gerbong Mati — Stamina berkurang perlahan!
            </span>
          )}
        </div>

        <div className="relative w-full h-10 bg-slate-950/90 border-2 border-slate-600 rounded-full overflow-hidden mb-5">
          {/* Zona Aman */}
          <div className="absolute top-0 bottom-0 left-[30%] right-[30%] bg-emerald-500/35 border-x-2 border-emerald-400" />
          {/* Indikator Posisi */}
          <div
            style={{ left: `${balance}%` }}
            className={`absolute top-1 bottom-1 w-6 -translate-x-1/2 rounded-full transition-all duration-75 ${
              isSafe ? 'bg-emerald-400' : 'bg-red-500'
            }`}
          />
        </div>

        <div className="flex justify-center gap-4">
          <button
            onClick={() => !paused && setBalance((b) => Math.max(0, b - 9))}
            className="px-6 py-3 rounded-xl bg-slate-900/90 border border-slate-600 text-white font-bold hover:bg-slate-800 cursor-pointer"
          >
            ◀ Tahan Kiri (A)
          </button>
          <button
            onClick={() => !paused && setBalance((b) => Math.min(100, b + 9))}
            className="px-6 py-3 rounded-xl bg-slate-900/90 border border-slate-600 text-white font-bold hover:bg-slate-800 cursor-pointer"
          >
            Tahan Kanan (D) ▶
          </button>
        </div>
      </div>
    </div>
  );
};
