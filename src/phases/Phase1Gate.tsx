import React, { useRef, useState } from 'react';
import { audioManager } from '../engine/audio';
import { FloatingItem, FloatingText } from '../components/FloatingText';

interface Phase1GateProps {
  paused?: boolean;
  onComboIncrement?: () => void;
  onComboBreak?: () => void;
  onComplete: (scoreDelta: number, penaltyMinutes: number) => void;
}

const GATES = [
  { id: 1, status: 'busy', label: 'Antre Panjang' },
  { id: 2, status: 'open', label: 'Gate Hijau' },
  { id: 3, status: 'error', label: 'Gate Error' },
  { id: 4, status: 'open', label: 'Gate Hijau' },
];

export const Phase1Gate: React.FC<Phase1GateProps> = ({
  paused = false,
  onComboIncrement,
  onComboBreak,
  onComplete,
}) => {
  const [lowBalance, setLowBalance] = useState(false);
  const [message, setMessage] = useState('Pilih Gate Hijau lalu klik untuk Tap-In KMT!');
  const [penalty, setPenalty] = useState(0);
  const [shaking, setShaking] = useState(false);
  const [floaters, setFloaters] = useState<FloatingItem[]>([]);
  const shakeTimerRef = useRef<number | null>(null);
  const floatIdRef = useRef(1);

  const spawnFloat = (text: string, color: FloatingItem['color']) => {
    const id = floatIdRef.current++;
    setFloaters((prev) => [...prev, { id, text, color, x: 50, y: 38 }]);
    window.setTimeout(() => {
      setFloaters((prev) => prev.filter((item) => item.id !== id));
    }, 900);
  };

  const triggerShake = () => {
    setShaking(false);
    if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
    requestAnimationFrame(() => {
      setShaking(true);
      shakeTimerRef.current = window.setTimeout(() => setShaking(false), 340);
    });
  };

  const handleGateClick = (status: string) => {
    if (paused || lowBalance) return;

    if (status !== 'open') {
      audioManager.playTapError();
      triggerShake();
      onComboBreak?.();
      spawnFloat('+3 MENIT!', 'red');
      setPenalty((p) => p + 3);
      setMessage('Aduh! Gate macet/penuh (+3 menit). Pilih Gate Hijau!');
      return;
    }

    // 45% peluang muncul twist Saldo Kurang
    if (Math.random() < 0.45) {
      audioManager.playTapError();
      triggerShake();
      spawnFloat('SALDO KURANG!', 'red');
      setLowBalance(true);
      setMessage('SALDO KURANG! Cepat klik Top-Up Darurat sebelum antrean belakang marah!');
      return;
    }

    audioManager.playTapOk();
    if (penalty === 0) onComboIncrement?.();
    spawnFloat('+200 TAP CEPAT!', 'green');
    onComplete(200 - penalty * 10, penalty);
  };

  const handleTopUp = () => {
    if (paused) return;
    audioManager.playTapOk();
    if (penalty === 0) onComboIncrement?.();
    spawnFloat('+200 TAP CEPAT!', 'green');
    setLowBalance(false);
    onComplete(180 - penalty * 10, penalty + 1);
  };

  return (
    <div
      className={`relative w-full h-full flex flex-col items-center justify-center overflow-hidden bg-slate-900 ${
        shaking ? 'animate-shake' : ''
      }`}
    >
      <img
        src="/assets/bg/bg_gate_stasiun.webp"
        alt="Gate Stasiun KRL"
        onError={(e) => {
          e.currentTarget.style.display = 'none';
        }}
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-slate-950/45" />

      <div className="relative z-10 max-w-3xl w-full px-6 flex flex-col items-center">
        <div className="mb-6 px-5 py-2.5 rounded-2xl bg-slate-950/85 border border-slate-700 text-white text-sm md:text-base font-medium text-center backdrop-blur-sm">
          {message}
        </div>

        {!lowBalance ? (
          <div className="grid grid-cols-4 gap-4 w-full">
            {GATES.map((gate) => (
              <button
                key={gate.id}
                onClick={() => handleGateClick(gate.status)}
                className={`h-44 rounded-2xl border-2 backdrop-blur-md flex flex-col items-center justify-center gap-2 transition hover:scale-[1.03] active:scale-95 cursor-pointer ${
                  gate.status === 'open'
                    ? 'bg-emerald-500/25 border-emerald-400 text-emerald-100 hover:bg-emerald-500/40'
                    : gate.status === 'error'
                      ? 'bg-red-500/25 border-red-400 text-red-100'
                      : 'bg-amber-500/25 border-amber-400 text-amber-100'
                }`}
              >
                <span className="text-3xl">
                  {gate.status === 'open' ? '⬇️' : gate.status === 'error' ? '❌' : '🚶‍♂️'}
                </span>
                <span className="font-bold text-sm">GATE {gate.id}</span>
                <span className="text-xs opacity-90">{gate.label}</span>
              </button>
            ))}
          </div>
        ) : (
          <button
            onClick={handleTopUp}
            className="px-10 py-5 rounded-2xl bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-black text-xl shadow-2xl animate-bounce cursor-pointer"
          >
            ⚡ TOP-UP DARURAT Rp20.000
          </button>
        )}
      </div>

      <FloatingText items={floaters} />

      {/* POV Tangan Pegang Kartu KMT */}
      <img
        src="/assets/sprites/hand_kmt_card.png"
        alt=""
        onError={(e) => {
          e.currentTarget.style.display = 'none';
        }}
        className="pointer-events-none absolute -bottom-6 right-8 w-64 md:w-80 drop-shadow-2xl z-20"
      />
    </div>
  );
};
