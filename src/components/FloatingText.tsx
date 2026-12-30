import React from 'react';

export interface FloatingItem {
  id: number;
  text: string;
  color: 'green' | 'red' | 'yellow';
  x?: number; // persen (default 50)
  y?: number; // persen (default 42)
}

interface FloatingTextProps {
  items: FloatingItem[];
}

const COLOR_MAP: Record<FloatingItem['color'], string> = {
  green: 'text-emerald-300 drop-shadow-[0_2px_10px_rgba(16,185,129,0.85)]',
  red: 'text-red-400 drop-shadow-[0_2px_10px_rgba(239,68,68,0.85)]',
  yellow: 'text-yellow-300 drop-shadow-[0_2px_10px_rgba(250,204,21,0.85)]',
};

export const FloatingText: React.FC<FloatingTextProps> = ({ items }) => {
  if (items.length === 0) return null;

  return (
    <div className="pointer-events-none absolute inset-0 z-30 overflow-hidden">
      {items.map((item) => (
        <div
          key={item.id}
          style={{
            left: `${item.x ?? 50}%`,
            top: `${item.y ?? 42}%`,
          }}
          className={`animate-float-up absolute -translate-x-1/2 -translate-y-1/2 font-black text-xl md:text-2xl tracking-wide whitespace-nowrap select-none ${COLOR_MAP[item.color]}`}
        >
          {item.text}
        </div>
      ))}
    </div>
  );
};
