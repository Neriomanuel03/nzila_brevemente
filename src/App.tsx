import logo from './assets/nzila-mark.png';
import { CountdownPanel } from './components/CountdownPanel';
import { FuelIcon } from './components/icons';
import { NotifyForm } from './components/NotifyForm';

export default function App() {
  return (
    <main className="page">
      <header className="brand">
        <img src={logo} alt="" width={48} height={48} />
        <span>NZILA</span>
      </header>

      <section className="card" aria-labelledby="launch-title">
        <p className="eyebrow">
          <FuelIcon />
          A encher o depósito…
        </p>
        <h1 id="launch-title">Lançamento da <span className="accent">Nzila</span></h1>
        <p className="lead">
          Todos os postos de Angola, preços e rotas num só mapa. Faltam poucos litros para arrancarmos.
        </p>
        <CountdownPanel />
      </section>

      <NotifyForm />
    </main>
  );
}
