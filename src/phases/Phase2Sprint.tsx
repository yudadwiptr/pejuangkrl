import React, { useEffect, useRef, useState } from 'react';
import { WeatherMode } from '../engine/config';
import { audioManager } from '../engine/audio';
import { FloatingItem, FloatingText } from '../components/FloatingText';

interface Phase2SprintProps {
  weather: WeatherMode;
  speedMultiplier?: number;
  paused?: boolean;
  onStaminaChange: (delta: number) => void;
  onComboIncrement?: () => void;
  onComboBreak?: () => void;
  onComplete: (scoreDelta: number) => void;
}

interface Obstacle {
  id: number;
  lane: number; // 0 = kiri, 1 = tengah, 2 = kanan
  z: number; // 0 (jauh) -> 1 (dekat pemain)
  sprite: string;
}

const NPC_SPRITES = [
  '/assets/sprites/npc_komuter_1.png',
  '/assets/sprites/npc_komuter_2.png',
  '/assets/sprites/npc_komuter_3.png',
];

export const Phase2Sprint: React.FC<Phase2SprintProps> = ({
  weather,
  speedMultiplier = 1.0,
  paused = false,
  onStaminaChange,
  onComboIncrement,
  onComboBreak,
  onComplete,
}) => {
  const [lane, setLane] = useState(1);
  const [progress, setProgress] = useState(0);
  const [obstacles, setObstacles] = useState<Obstacle[]>([]);
  const [hitFlash, setHitFlash] = useState(false);
  const [shaking, setShaking] = useState(false);
  const [floaters, setFloaters] = useState<FloatingItem[]>([]);

  const laneRef = useRef(1);
  const pausedRef = useRef(paused);
  const completedRef = useRef(false);
  const nextIdRef = useRef(1);
  const floatIdRef = useRef(1);
  const sceneRef = useRef<HTMLDivElement>(null);
  const shakeTimerRef = useRef<number | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const hitCountRef = useRef(0);
  const comboIncRef = useRef(onComboIncrement);
  const comboBreakRef = useRef(onComboBreak);

  useEffect(() => {
    comboIncRef.current = onComboIncrement;
    comboBreakRef.current = onComboBreak;
  }, [onComboIncrement, onComboBreak]);

  useEffect(() => {
    audioManager.announce('Kereta jalur satu segera berangkat.');
  }, []);

  useEffect(() => {
    laneRef.current = lane;
  }, [lane]);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  const spawnFloat = (text: string, color: FloatingItem['color'], x = 50, y = 44) => {
    const id = floatIdRef.current++;
    setFloaters((prev) => [...prev, { id, text, color, x, y }]);
    window.setTimeout(() => {
      setFloaters((prev) => prev.filter((item) => item.id !== id));
    }, 900);
  };

  useEffect(() => {
    NPC_SPRITES.forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (pausedRef.current) return;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        setLane((l) => Math.max(0, l - 1));
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        setLane((l) => Math.min(2, l + 1));
      } else if (e.code === 'Space') {
        e.preventDefault();
        audioManager.playDash();
        spawnFloat('DASH!', 'yellow', 50, 48);
        setProgress((p) => Math.min(100, p + 4));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    let lastTime = performance.now();
    let spawnTimer = 0;
    let bobTime = 0;
    let rafId = 0;

    const speed = (weather === 'rain' ? 0.55 : 0.45) * speedMultiplier;
    const bobFreq = weather === 'rain' ? 11.5 : 9.5;

    const loop = (now: number) => {
      if (pausedRef.current) {
        lastTime = now;
        if (!completedRef.current) {
          rafId = requestAnimationFrame(loop);
        }
        return;
      }

      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      spawnTimer += dt;
      bobTime += dt * bobFreq;

      // Efek head-bobbing mengikuti ritme langkah lari
      if (sceneRef.current) {
        const bobX = Math.sin(bobTime) * 5;
        const bobY = Math.abs(Math.sin(bobTime)) * 9 - 4.5;
        const bobTilt = Math.sin(bobTime) * 0.65;
        sceneRef.current.style.transform = `scale(1.05) translate3d(${bobX.toFixed(2)}px, ${bobY.toFixed(2)}px, 0) rotate(${bobTilt.toFixed(2)}deg)`;
      }

      setProgress((prev) => {
        const next = prev + dt * 11;
        if (next >= 100 && !completedRef.current) {
          completedRef.current = true;
          audioManager.playTapOk();
          if (hitCountRef.current === 0) {
            comboIncRef.current?.();
          }
          setTimeout(() => onComplete(250), 100);
        }
        return Math.min(100, next);
      });

      setObstacles((prev) => {
        const updated: Obstacle[] = [];
        for (const obs of prev) {
          const nextZ = obs.z + dt * speed;
          if (nextZ >= 0.92 && nextZ <= 1.05 && obs.lane === laneRef.current) {
            hitCountRef.current += 1;
            audioManager.playHit();
            onStaminaChange(-12);
            comboBreakRef.current?.();
            spawnFloat('-12 STAMINA', 'red', [30, 50, 70][laneRef.current], 55);
            setHitFlash(true);
            setTimeout(() => setHitFlash(false), 180);
            setShaking(false);
            if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
            requestAnimationFrame(() => {
              setShaking(true);
              shakeTimerRef.current = window.setTimeout(() => setShaking(false), 340);
            });
            continue;
          }
          if (nextZ < 1.15) {
            updated.push({ ...obs, z: nextZ });
          } else {
            comboIncRef.current?.();
          }
        }
        if (spawnTimer > 0.85) {
          spawnTimer = 0;
          const randomSprite =
            NPC_SPRITES[Math.floor(Math.random() * NPC_SPRITES.length)];
          updated.push({
            id: nextIdRef.current++,
            lane: Math.floor(Math.random() * 3),
            z: 0.05,
            sprite: randomSprite,
          });
        }
        return updated;
      });

      if (!completedRef.current) {
        rafId = requestAnimationFrame(loop);
      }
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [weather, speedMultiplier, onComplete, onStaminaChange]);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (pausedRef.current || e.touches.length === 0) return;
    touchStartRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
    };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (pausedRef.current || !touchStartRef.current || e.changedTouches.length === 0) return;
    const dx = e.changedTouches[0].clientX - touchStartRef.current.x;
    const dy = e.changedTouches[0].clientY - touchStartRef.current.y;
    touchStartRef.current = null;

    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) >= 30) {
      if (dx < 0) setLane((l) => Math.max(0, l - 1));
      else setLane((l) => Math.min(2, l + 1));
    } else if (dy <= -35 && Math.abs(dy) > Math.abs(dx)) {
      audioManager.playDash();
      spawnFloat('DASH!', 'yellow', 50, 48);
      setProgress((p) => Math.min(100, p + 4));
    }
  };

  const laneXPercent = [30, 50, 70];

  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className={`relative w-full h-full overflow-hidden bg-slate-900 select-none ${
        shaking ? 'animate-shake' : ''
      }`}
    >
      {/* Lapisan POV dengan efek head-bobbing */}
      <div
        ref={sceneRef}
        className="absolute inset-0 w-full h-full will-change-transform"
        style={{ transform: 'scale(1.05)' }}
      >
        <img
          src="/assets/bg/bg_peron_pov.webp"
          alt="Peron KRL"
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div
          className={`absolute inset-0 transition-colors duration-150 ${
            hitFlash ? 'bg-red-600/45' : 'bg-slate-950/25'
          }`}
        />

        {/* Rintangan Penumpang 2.5D Perspektif */}
        {obstacles.map((obs) => {
          const scale = 0.25 + obs.z * 1.35;
          const spread = (obs.lane - 1) * (12 + obs.z * 24);
          const leftPct = 50 + spread;
          const topPct = 44 + obs.z * 42;
          return (
            <img
              key={obs.id}
              src={obs.sprite}
              alt="Penumpang KRL"
              draggable={false}
              style={{
                left: `${leftPct}%`,
                top: `${topPct}%`,
                transform: `translate(-50%, -50%) scale(${scale})`,
                opacity: Math.min(1, obs.z * 4),
                zIndex: Math.floor(obs.z * 20),
              }}
              className="absolute w-36 md:w-44 h-auto object-contain pointer-events-none drop-shadow-[0_12px_18px_rgba(0,0,0,0.65)]"
            />
          );
        })}
      </div>

      {/* Progress Bar Jarak ke Pintu */}
      <div className="absolute top-28 left-1/2 -translate-x-1/2 z-20 w-80 bg-slate-950/80 border border-slate-700 rounded-full p-1.5 backdrop-blur-sm">
        <div
          className="h-2.5 rounded-full bg-yellow-400 transition-all"
          style={{ width: `${progress}%` }}
        />
        <span className="block text-[11px] text-center text-slate-200 mt-1 font-medium">
          Sprint ke Pintu KRL ({Math.round(progress)}%) — Gunakan A / D atau ← / →
        </span>
      </div>

      <FloatingText items={floaters} />

      {/* Indikator Posisi Pemain */}
      <div
        style={{ left: `${laneXPercent[lane]}%` }}
        className="absolute bottom-8 -translate-x-1/2 z-30 transition-all duration-150 flex flex-col items-center"
      >
        <div className="px-4 py-1.5 rounded-full bg-red-600/90 border border-red-300 text-white text-xs font-bold shadow-lg">
          POSISI KAMU
        </div>
      </div>

      {/* Kontrol Klik Kiri / Kanan untuk Mouse & Touchscreen */}
      <div className="absolute bottom-6 left-6 right-6 z-30 flex justify-between pointer-events-none">
        <button
          onClick={() => !paused && setLane((l) => Math.max(0, l - 1))}
          className="pointer-events-auto px-6 py-3 rounded-xl bg-slate-950/75 border border-slate-600 text-white font-bold hover:bg-slate-800 cursor-pointer"
        >
          ◀ Kiri (A)
        </button>
        <button
          onClick={() => !paused && setLane((l) => Math.min(2, l + 1))}
          className="pointer-events-auto px-6 py-3 rounded-xl bg-slate-950/75 border border-slate-600 text-white font-bold hover:bg-slate-800 cursor-pointer"
        >
          Kanan (D) ▶
        </button>
      </div>
    </div>
  );
};
