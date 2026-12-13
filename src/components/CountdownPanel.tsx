import { splitTime } from '../lib/countdown';
import { gaugeLevel } from '../lib/gauge';
import { useCountdown } from '../lib/useCountdown';
import { FuelGauge } from './FuelGauge';
import { FuelIcon } from './icons';
import { TimeUnit } from './TimeUnit';

export function CountdownPanel() {
  const remaining = useCountdown();
  const { days, hours, minutes, seconds } = splitTime(remaining);

  return (
    <div className="panel">
      {['tl', 'tr', 'bl', 'br'].map((corner) => (
        <span key={corner} className={`screw screw--${corner}`} aria-hidden="true" />
      ))}

      <div className="panel__header">
        <span className="panel__name">
          <FuelIcon />
          Nzila · Bomba 01
        </span>
        <span className="status">Ligado</span>
      </div>

      <div className="display">
        <h2 className="display__title">Tempo para o lançamento</h2>
        {/* Sem aria-live: o leitor de ecrã lê quando o utilizador quiser, não a cada segundo. */}
        <p className="sr-only">
          {days} dias, {hours} horas e {minutes} minutos.
        </p>
        <div className="units" aria-hidden="true">
          <TimeUnit value={days} label="Dias" />
          <TimeUnit value={hours} label="Horas" />
          <TimeUnit value={minutes} label="Minutos" />
          <TimeUnit value={seconds} label="Segundos" />
        </div>
        <FuelGauge level={gaugeLevel(Date.now())} />
      </div>
    </div>
  );
}
