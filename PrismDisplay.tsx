import { useMemo, useState } from 'react';
import { Crosshair, MousePointer2, Sparkles } from 'lucide-react';

interface PrismDisplayProps {
  chapter: number;
  progress: number;
  level: number;
}

export function PrismDisplay({ chapter, progress, level }: PrismDisplayProps) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [active, setActive] = useState(false);
  const particles = useMemo(
    () => Array.from({ length: 14 }, (_, index) => ({
      left: `${8 + ((index * 37) % 84)}%`,
      top: `${12 + ((index * 53) % 70)}%`,
      delay: `${(index % 7) * 0.35}s`,
      duration: `${3.2 + (index % 4) * 0.8}s`,
      size: `${2 + (index % 3)}px`,
    })),
    []
  );

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    const y = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
    setTilt({ x: y * -10, y: x * 12 });
    setActive(true);
  };

  return (
    <div
      className={`prism-display ${active ? 'is-active' : ''}`}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => {
        setTilt({ x: 0, y: 0 });
        setActive(false);
      }}
      onPointerDown={() => setActive(true)}
      style={{
        '--prism-rotate-x': `${tilt.x}deg`,
        '--prism-rotate-y': `${tilt.y}deg`,
        '--prism-progress': `${progress}%`,
      } as React.CSSProperties}
      aria-label={`Interactive PRISM display. Chapter ${chapter} of 13, ${progress}% routed.`}
    >
      <div className="prism-display-noise" aria-hidden="true" />
      <div className="prism-display-scanline" aria-hidden="true" />
      {particles.map((particle, index) => (
        <span
          key={index}
          className="prism-display-particle"
          aria-hidden="true"
          style={{
            left: particle.left,
            top: particle.top,
            width: particle.size,
            height: particle.size,
            animationDelay: particle.delay,
            animationDuration: particle.duration,
          }}
        />
      ))}
      <div className="prism-display-header">
        <span><Crosshair className="h-3.5 w-3.5" /> PRISM CORE</span>
        <span className="prism-display-signal"><i /> SIGNAL {active ? 'LOCKED' : 'READY'}</span>
      </div>
      <div className="prism-display-stage">
        <div className="prism-display-glow" aria-hidden="true" />
        <div className="prism-display-object" aria-hidden="true">
          <div className="prism-face prism-face-left" />
          <div className="prism-face prism-face-right" />
          <div className="prism-face prism-face-top" />
          <div className="prism-face prism-face-bottom" />
          <div className="prism-core-mark">P</div>
        </div>
        <div className="prism-display-rays prism-ray-one" aria-hidden="true" />
        <div className="prism-display-rays prism-ray-two" aria-hidden="true" />
      </div>
      <div className="prism-display-footer">
        <div><span className="prism-display-label">ROUTE</span><strong>CH.{String(chapter).padStart(2, '0')}</strong></div>
        <div><span className="prism-display-label">LEVEL</span><strong>LV.{level}</strong></div>
        <div><span className="prism-display-label">SYNC</span><strong>{progress}%</strong></div>
      </div>
      <div className="prism-display-hint"><MousePointer2 className="h-3 w-3" /> Move across the prism <Sparkles className="h-3 w-3 text-fuchsia-300" /></div>
    </div>
  );
}
