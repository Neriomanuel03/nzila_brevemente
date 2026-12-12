import { RollingDigit } from './RollingDigit';

export function TimeUnit({ value, label }: { value: number; label: string }) {
  const [tens, units] = String(value).padStart(2, '0').split('').map(Number);
  return (
    <div className="unit">
      <div className="unit__digits">
        <RollingDigit value={tens} />
        <RollingDigit value={units} />
      </div>
      <span className="unit__label">{label}</span>
    </div>
  );
}
