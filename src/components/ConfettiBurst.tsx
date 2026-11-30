import React from 'react';

interface ConfettiBurstProps {
  active: boolean;
}

const COLORS = ['#2E7D4F', '#EAB308', '#A84A24', '#16A34A', '#F59E0B'];

export const ConfettiBurst: React.FC<ConfettiBurstProps> = ({ active }) => {
  if (!active) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {Array.from({ length: 28 }).map((_, idx) => {
        const left = `${(idx * 3.7) % 100}%`;
        const delay = `${(idx % 7) * 0.08}s`;
        const color = COLORS[idx % COLORS.length];
        const size = idx % 2 === 0 ? 10 : 7;
        return (
          <span
            key={idx}
            className="confetti-piece rounded-xs"
            style={{
              left,
              width: `${size}px`,
              height: `${size * 1.4}px`,
              backgroundColor: color,
              animationDelay: delay,
            }}
          />
        );
      })}
    </div>
  );
};
