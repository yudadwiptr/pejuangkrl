import React, { useEffect, useRef } from 'react';

interface RainDrop {
  x: number;
  y: number;
  len: number;
  speed: number;
  opacity: number;
}

export const RainOverlay: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;
    let drops: RainDrop[] = [];

    const initDrops = (w: number, h: number) => {
      const count = Math.min(160, Math.max(75, Math.floor((w * h) / 9500)));
      drops = Array.from({ length: count }, () => ({
        x: Math.random() * (w + 160),
        y: Math.random() * h,
        len: 14 + Math.random() * 18,
        speed: 14 + Math.random() * 11,
        opacity: 0.22 + Math.random() * 0.35,
      }));
    };

    const resize = () => {
      const parent = canvas.parentElement;
      width = parent ? parent.clientWidth : window.innerWidth;
      height = parent ? parent.clientHeight : window.innerHeight;
      canvas.width = width;
      canvas.height = height;
      initDrops(width, height);
    };

    resize();
    window.addEventListener('resize', resize);

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.lineWidth = 1.25;
      ctx.lineCap = 'round';

      for (const drop of drops) {
        const dx = -drop.len * 0.28;
        const dy = drop.len;

        ctx.strokeStyle = `rgba(186, 224, 255, ${drop.opacity})`;
        ctx.beginPath();
        ctx.moveTo(drop.x, drop.y);
        ctx.lineTo(drop.x + dx, drop.y + dy);
        ctx.stroke();

        drop.x -= drop.speed * 0.28;
        drop.y += drop.speed;

        if (drop.y > height + 20 || drop.x < -40) {
          drop.x = Math.random() * (width + 160);
          drop.y = -20 - Math.random() * 80;
        }
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <div className="pointer-events-none absolute inset-0 z-[25] overflow-hidden">
      {/* Tint dingin/gelap khas hujan deras */}
      <div className="absolute inset-0 bg-gradient-to-b from-slate-950/35 via-sky-950/20 to-slate-950/30" />
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
    </div>
  );
};
