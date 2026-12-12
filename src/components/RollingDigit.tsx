const NUMBERS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

export function RollingDigit({ value }: { value: number }) {
  return (
    <span className="digit">
      {/* segmentos apagados, como num visor real */}
      <span className="digit__ghost">8</span>
      <span className="digit__strip" style={{ transform: `translateY(${-value * 10}%)` }}>
        {NUMBERS.map((n) => (
          <span key={n}>{n}</span>
        ))}
      </span>
    </span>
  );
}
