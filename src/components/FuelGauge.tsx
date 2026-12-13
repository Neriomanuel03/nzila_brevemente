import { useEffect, useRef, useState } from 'react';
import { FuelPath } from './icons';

const CX = 120;
const CY = 118;

/** Ponto do arco: 0 = E (esquerda), 1 = F (direita). */
function point(level: number, radius: number) {
  const angle = Math.PI * (1 - level);
  return { x: CX + radius * Math.cos(angle), y: CY - radius * Math.sin(angle) };
}

const TICKS = Array.from({ length: 17 }, (_, i) => i / 16);

export function FuelGauge({ level }: { level: number }) {
  const clamped = Math.min(1, Math.max(0, Number.isFinite(level) ? level : 0));
  const percent = Math.round(clamped * 100);
  const start = point(0, 100);
  const end = point(1, 100);

  // Entrada: o ponteiro fica no E até o medidor aparecer no ecrã.
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setVisible(true);
        observer.disconnect(); // acontece só uma vez
      },
      { threshold: 0.6 }, // 60% do medidor à vista
    );
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className="gauge"
      role="meter"
      aria-label="Nível do depósito"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
    >
      <svg viewBox="0 0 240 146" aria-hidden="true" focusable="false">
        <path className="gauge__arc" d={`M ${start.x} ${start.y} A 100 100 0 0 1 ${end.x} ${end.y}`} />
        {TICKS.map((t) => {
          const major = (t * 16) % 4 === 0;
          const a = point(t, 98);
          const b = point(t, major ? 84 : 91);
          return (
            <line key={t} className={major ? 'gauge__tick gauge__tick--major' : 'gauge__tick'}
              x1={a.x} y1={a.y} x2={b.x} y2={b.y} />
          );
        })}
        <text className="gauge__label" x="26" y="140">E</text>
        <text className="gauge__label" x="120" y="51">½</text>
        <text className="gauge__label" x="214" y="140">F</text>
        <g className="gauge__pump" transform="translate(109 64) scale(0.92)">
          <FuelPath />
        </g>
        <g className="gauge__needle" style={{ transform: `rotate(${(visible ? clamped : 0) * 180 - 90}deg)` }}>
          <polygon points={`${CX - 3.5},${CY} ${CX},${CY - 82} ${CX + 3.5},${CY}`} />
        </g>
        <circle className="gauge__hub" cx={CX} cy={CY} r="10" />
        <circle className="gauge__pin" cx={CX} cy={CY} r="3" />
      </svg>
    </div>
  );
}
