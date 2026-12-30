import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { HUD } from './components/HUD';
import { LoadingScreen } from './components/LoadingScreen';
import { MenuScreen } from './components/MenuScreen';
import { PauseModal } from './components/PauseModal';
import { RainOverlay } from './components/RainOverlay';
import { ResultModal } from './components/ResultModal';
import { Phase1Gate } from './phases/Phase1Gate';
import { Phase2Sprint } from './phases/Phase2Sprint';
import { Phase3Board } from './phases/Phase3Board';
import { Phase4Transit } from './phases/Phase4Transit';
import {
  GAME_CONFIG,
  RANDOM_EVENTS,
  ROUTES,
  RandomEventId,
  RankGrade,
  RouteId,
  WeatherMode,
  formatMinutes,
} from './engine/config';
import { getDailyChallenge } from './engine/daily';
import { preloadImages } from './engine/preloader';
import { audioManager } from './engine/audio';
import {
  AchievementId,
  DailyStatus,
  HighScoreMap,
  evaluateAndSaveAchievements,
  getDailyStatus,
  getHighScores,
  getUnlockedAchievements,
  markDailyCompleted,
  saveRouteHighScore,
} from './engine/storage';

type GameState = 'menu' | 'phase1' | 'phase2' | 'phase3' | 'phase4' | 'result';

const PHASE_LABELS: Record<number, string> = {
  1: 'Gate Tap-In',
  2: 'Sprint ke Peron',
  3: 'Cari Celah Gerbong',
  4: 'Transit Manggarai',
};

function rollRandomEvent(): RandomEventId {
  // 50% peluang muncul event acak (25% ac_mati, 25% sinyal)
  const r = Math.random();
  if (r < 0.5) return 'none';
  return r < 0.75 ? 'ac_mati' : 'sinyal';
}

function computeRank(finalScore: number, finalStamina: number): RankGrade {
  if (finalScore >= 850 && finalStamina >= 70) return 'S';
  if (finalScore >= 650) return 'A';
  if (finalScore >= 450) return 'B';
  return 'C';
}

function getComboMultiplier(combo: number): number {
  if (combo >= 4) return 2;
  if (combo >= 2) return 1.5;
  return 1;
}

export default function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [loadProgress, setLoadProgress] = useState(0);

  const [gameState, setGameState] = useState<GameState>('menu');
  const [route, setRoute] = useState<RouteId>('bogor');
  const [weather, setWeather] = useState<WeatherMode>('normal');
  const [activeEvent, setActiveEvent] = useState<RandomEventId>('none');
  const [isDailyChallenge, setIsDailyChallenge] = useState(false);

  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [stamina, setStamina] = useState<number>(GAME_CONFIG.maxStamina);
  const [clockMinutes, setClockMinutes] = useState<number>(
    GAME_CONFIG.startTimeMinutes
  );
  const [muted, setMuted] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [runKey, setRunKey] = useState(0);

  const [transitionText, setTransitionText] = useState<string | null>(null);
  const [highScores, setHighScores] = useState<HighScoreMap>(() =>
    getHighScores()
  );
  const [unlockedAchievements, setUnlockedAchievements] = useState<
    AchievementId[]
  >(() => getUnlockedAchievements());
  const [newlyUnlockedAchievements, setNewlyUnlockedAchievements] = useState<
    AchievementId[]
  >([]);
  const [dailyStatus, setDailyStatus] = useState<DailyStatus>(() =>
    getDailyStatus()
  );
  const [isNewHighScore, setIsNewHighScore] = useState(false);
  const [resultBestScore, setResultBestScore] = useState(0);

  const dailyChallenge = useMemo(() => getDailyChallenge(), []);

  const staminaRef = useRef<number>(GAME_CONFIG.maxStamina);
  const scoreRef = useRef<number>(0);
  const comboRef = useRef<number>(0);
  const transitionTimerRef = useRef<number | null>(null);

  useEffect(() => {
    let active = true;
    preloadImages(
      [...GAME_CONFIG.assetsWave1],
      (loaded, total) => {
        if (active) setLoadProgress(Math.round((loaded / total) * 100));
      },
      2500
    ).then(() => {
      if (!active) return;
      setLoadProgress(100);
      window.setTimeout(() => {
        if (active) setIsLoading(false);
      }, 220);
    });

    return () => {
      active = false;
      if (transitionTimerRef.current) {
        window.clearTimeout(transitionTimerRef.current);
      }
    };
  }, []);

  const isPlaying =
    gameState === 'phase1' ||
    gameState === 'phase2' ||
    gameState === 'phase3' ||
    gameState === 'phase4';

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isPlaying && !transitionText) {
        e.preventDefault();
        setIsPaused((p) => !p);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isPlaying, transitionText]);

  const handleToggleFullscreen = useCallback(() => {
    if (typeof document === 'undefined') return;
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  const handleStaminaChange = useCallback((delta: number) => {
    setStamina((st) => {
      const next = Math.max(0, Math.min(100, st + delta));
      staminaRef.current = next;
      return next;
    });
  }, []);

  const handleComboIncrement = useCallback(() => {
    comboRef.current += 1;
    setCombo(comboRef.current);
  }, []);

  const handleComboBreak = useCallback(() => {
    if (comboRef.current !== 0) {
      comboRef.current = 0;
      setCombo(0);
    }
  }, []);

  const addScoreWithCombo = useCallback((basePoints: number) => {
    const mult = getComboMultiplier(comboRef.current);
    const gained = Math.round(basePoints * mult);
    scoreRef.current += gained;
    setScore(scoreRef.current);
    return scoreRef.current;
  }, []);

  const clearTransition = useCallback(() => {
    if (transitionTimerRef.current) {
      window.clearTimeout(transitionTimerRef.current);
      transitionTimerRef.current = null;
    }
    setTransitionText(null);
  }, []);

  const transitionToPhase = useCallback(
    (nextState: GameState, message: string, onEnter?: () => void) => {
      clearTransition();
      setIsPaused(false);
      setTransitionText(message);
      transitionTimerRef.current = window.setTimeout(() => {
        onEnter?.();
        setGameState(nextState);
        setTransitionText(null);
        transitionTimerRef.current = null;
      }, 1100);
    },
    [clearTransition]
  );

  const startRun = useCallback(
    (opts: {
      selectedRoute: RouteId;
      selectedWeather: WeatherMode;
      selectedEvent: RandomEventId;
      dailyMode: boolean;
    }) => {
      clearTransition();
      setRoute(opts.selectedRoute);
      setWeather(opts.selectedWeather);
      setActiveEvent(opts.selectedEvent);
      setIsDailyChallenge(opts.dailyMode);
      setScore(0);
      scoreRef.current = 0;
      setCombo(0);
      comboRef.current = 0;
      setStamina(GAME_CONFIG.maxStamina);
      staminaRef.current = GAME_CONFIG.maxStamina;
      setClockMinutes(GAME_CONFIG.startTimeMinutes);
      setIsNewHighScore(false);
      setNewlyUnlockedAchievements([]);
      setIsPaused(false);
      setRunKey((k) => k + 1);
      setGameState('phase1');
    },
    [clearTransition]
  );

  const handleStart = useCallback(() => {
    startRun({
      selectedRoute: route,
      selectedWeather: weather,
      selectedEvent: rollRandomEvent(),
      dailyMode: false,
    });
  }, [route, weather, startRun]);

  const handleStartDaily = useCallback(() => {
    startRun({
      selectedRoute: dailyChallenge.route,
      selectedWeather: dailyChallenge.weather,
      selectedEvent: dailyChallenge.event,
      dailyMode: true,
    });
  }, [dailyChallenge, startRun]);

  const handleRestartCurrent = useCallback(() => {
    if (isDailyChallenge) {
      handleStartDaily();
    } else {
      handleStart();
    }
  }, [isDailyChallenge, handleStartDaily, handleStart]);

  const handleBackToMenu = useCallback(() => {
    clearTransition();
    setIsPaused(false);
    setHighScores(getHighScores());
    setUnlockedAchievements(getUnlockedAchievements());
    setDailyStatus(getDailyStatus());
    setGameState('menu');
  }, [clearTransition]);

  const routeCfg = ROUTES[route];
  const eventCfg = RANDOM_EVENTS[activeEvent];
  const comboMultiplier = getComboMultiplier(combo);

  const phaseNumber =
    gameState === 'phase1'
      ? 1
      : gameState === 'phase2'
        ? 2
        : gameState === 'phase3'
          ? 3
          : 4;

  const currentRank = computeRank(score, stamina);

  return (
    <main className="w-screen h-screen bg-black flex items-center justify-center overflow-hidden">
      {/* Container 16:9 Widescreen penuh untuk laptop, tetap responsif di layar lebih kecil */}
      <div className="relative w-full h-full max-w-[1600px] aspect-video max-h-screen bg-slate-900 overflow-hidden shadow-2xl">
        {isLoading ? (
          <LoadingScreen progress={loadProgress} />
        ) : (
          <>
            {isPlaying && (
              <HUD
                timeLeft={formatMinutes(clockMinutes)}
                stamina={stamina}
                currentPhase={phaseNumber}
                phaseLabel={`${isDailyChallenge ? '🗓️ Harian • ' : ''}${routeCfg.name} • ${PHASE_LABELS[phaseNumber]}`}
                score={score}
                combo={combo}
                comboMultiplier={comboMultiplier}
                muted={muted}
                onToggleMute={() => setMuted(audioManager.toggleMute())}
                onToggleFullscreen={handleToggleFullscreen}
                onPause={() => !transitionText && setIsPaused(true)}
              />
            )}

            {/* Banner Pengumuman Event Acak Khas KRL */}
            {isPlaying && activeEvent !== 'none' && (
              <div className="pointer-events-none absolute top-[68px] left-1/2 -translate-x-1/2 z-[28] px-4 py-1.5 rounded-full bg-amber-500/90 border border-amber-300 text-slate-950 shadow-lg flex items-center gap-2 text-xs font-bold whitespace-nowrap backdrop-blur-sm">
                <span>{eventCfg.icon}</span>
                <span className="uppercase tracking-wider">Pengumuman KRL:</span>
                <span>{eventCfg.title}</span>
                <span className="hidden sm:inline font-medium opacity-85">
                  — {eventCfg.shortNote}
                </span>
              </div>
            )}

            {gameState === 'menu' && (
              <MenuScreen
                route={route}
                onSelectRoute={setRoute}
                weather={weather}
                onSelectWeather={setWeather}
                highScores={highScores}
                unlockedAchievements={unlockedAchievements}
                dailyChallenge={dailyChallenge}
                dailyStatus={dailyStatus}
                onStart={handleStart}
                onStartDaily={handleStartDaily}
                onToggleFullscreen={handleToggleFullscreen}
              />
            )}

            {gameState === 'phase1' && (
              <Phase1Gate
                key={`p1-${runKey}`}
                paused={isPaused}
                onComboIncrement={handleComboIncrement}
                onComboBreak={handleComboBreak}
                onComplete={(pts, penaltyMin) => {
                  addScoreWithCombo(pts);
                  setClockMinutes((m) => m + 5 + penaltyMin);
                  transitionToPhase('phase2', 'Tap-In Berhasil! Lari ke Peron...');
                }}
              />
            )}

            {gameState === 'phase2' && (
              <Phase2Sprint
                key={`p2-${runKey}`}
                weather={weather}
                speedMultiplier={routeCfg.sprintSpeedMultiplier}
                paused={isPaused}
                onStaminaChange={handleStaminaChange}
                onComboIncrement={handleComboIncrement}
                onComboBreak={handleComboBreak}
                onComplete={(pts) => {
                  addScoreWithCombo(pts);
                  setClockMinutes((m) => m + 8);
                  const msg =
                    activeEvent === 'sinyal'
                      ? 'Tertahan Sinyal Manggarai (+4 mnt)! Pintu Terbuka, Cari Celah...'
                      : 'Pintu Terbuka! Cari Celah...';
                  transitionToPhase('phase3', msg, () => {
                    if (activeEvent === 'sinyal') {
                      setClockMinutes((m) => m + 4);
                    }
                  });
                }}
              />
            )}

            {gameState === 'phase3' && (
              <Phase3Board
                key={`p3-${runKey}`}
                doorTimerSeconds={routeCfg.doorTimerSeconds}
                paused={isPaused}
                onComboIncrement={handleComboIncrement}
                onComplete={(pts) => {
                  addScoreWithCombo(pts);
                  setClockMinutes((m) => m + 12);
                  transitionToPhase(
                    'phase4',
                    'Berhasil Masuk! Bersiap Transit Manggarai...'
                  );
                }}
              />
            )}

            {gameState === 'phase4' && (
              <Phase4Transit
                key={`p4-${runKey}`}
                weather={weather}
                pushMultiplier={routeCfg.transitPushMultiplier}
                acMati={activeEvent === 'ac_mati'}
                paused={isPaused}
                onStaminaChange={handleStaminaChange}
                onComboIncrement={handleComboIncrement}
                onComboBreak={handleComboBreak}
                onComplete={(pts) => {
                  const finalScore = addScoreWithCombo(pts);
                  setClockMinutes((m) => m + 15);

                  const finalRank = computeRank(finalScore, staminaRef.current);
                  const { isNewHighScore: newRecord, record } = saveRouteHighScore(
                    route,
                    finalScore,
                    finalRank
                  );
                  const { unlocked, newlyUnlocked } = evaluateAndSaveAchievements({
                    rank: finalRank,
                    weather,
                    event: activeEvent,
                    route,
                  });

                  if (isDailyChallenge) {
                    const nextDaily = markDailyCompleted();
                    setDailyStatus(nextDaily);
                  }

                  setIsNewHighScore(newRecord);
                  setResultBestScore(record.bestScore);
                  setHighScores(getHighScores());
                  setUnlockedAchievements(unlocked);
                  setNewlyUnlockedAchievements(newlyUnlocked);
                  setIsPaused(false);
                  setGameState('result');
                }}
              />
            )}

            {weather === 'rain' &&
              (gameState === 'phase1' ||
                gameState === 'phase2' ||
                gameState === 'phase3') && <RainOverlay />}

            {/* Overlay Transisi Singkat Antar-Fase (~1.1 detik) */}
            {transitionText && (
              <div className="animate-phase-fade absolute inset-0 z-40 bg-slate-950/88 backdrop-blur-sm flex flex-col items-center justify-center text-center px-6">
                <span className="text-xs uppercase tracking-[0.25em] text-red-400 font-bold mb-2">
                  {routeCfg.name} • {routeCfg.corridor}
                </span>
                <p className="text-2xl md:text-3xl font-black text-white tracking-tight max-w-xl">
                  {transitionText}
                </p>
              </div>
            )}

            {/* Overlay Pause Menu */}
            {isPlaying && isPaused && !transitionText && (
              <PauseModal
                onResume={() => setIsPaused(false)}
                onRestart={handleRestartCurrent}
                onBackToMenu={handleBackToMenu}
              />
            )}

            {gameState === 'result' && (
              <ResultModal
                rank={currentRank}
                score={score}
                arrivalTime={formatMinutes(clockMinutes)}
                stamina={stamina}
                weather={weather}
                route={route}
                isNewHighScore={isNewHighScore}
                bestScore={resultBestScore}
                newlyUnlockedAchievements={newlyUnlockedAchievements}
                isDailyChallenge={isDailyChallenge}
                dailyStreak={dailyStatus.streak}
                onRestart={handleRestartCurrent}
                onBackToMenu={handleBackToMenu}
              />
            )}
          </>
        )}
      </div>
    </main>
  );
}
