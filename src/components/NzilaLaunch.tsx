import { useEffect, useState, type FormEvent } from "react";
import { Bell, Fuel } from "lucide-react";
import logoMark from "../assets/nzila-mark.png"; // só o símbolo, sem o nome

/* ───────────── Contador infinito: 64 → 35 dias, depois volta a 64 ───────────── */
const DAY = 86_400_000;
const START_DAYS = 64;
const END_DAYS = 35;
const CYCLE = (START_DAYS - END_DAYS) * DAY; // 29 dias por ciclo

// Início de um ciclo (64 dias, 00:00:00), à meia-noite de Luanda (UTC+1).
// Muda esta data para escolher quando o contador "arranca" nos 64 dias.
const ANCHOR = Date.UTC(2026, 11, 10, 23, 0, 0);

function readClock(now: number) {
  const elapsed = (((now - ANCHOR) % CYCLE) + CYCLE) % CYCLE;
  const total = Math.floor((START_DAYS * DAY - elapsed) / 1000);
  return {
    days: Math.floor(total / 86_400),
    hours: Math.floor((total % 86_400) / 3_600),
    minutes: Math.floor((total % 3_600) / 60),
    seconds: total % 60,
    progress: elapsed / CYCLE, // 0 = depósito vazio (E), 1 = cheio (F)
  };
}
const pad = (n: number) => String(n).padStart(2, "0");

/* ───────────── Medidor (mesma identidade do mostrador de combustível) ───────────── */
const CX = 200;
const CY = 200;
const SWEEP = 58; // graus para cada lado da vertical
const TICKS = 9;

const polar = (deg: number, r: number) => {
  const a = (deg * Math.PI) / 180;
  return { x: CX + r * Math.sin(a), y: CY - r * Math.cos(a) };
};

function Gauge({ progress }: { progress: number }) {
  const angle = -SWEEP + progress * SWEEP * 2;
  return (
    <div
      className="nz-gauge"
      role="img"
      aria-label={`Medidor do depósito: ${Math.round(progress * 100)}% cheio`}
    >
      <svg viewBox="0 0 400 228" width="100%" aria-hidden="true">
        <defs>
          <linearGradient id="nz-needle" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ff3d14" />
            <stop offset="1" stopColor="#ff7a1a" />
          </linearGradient>
          <radialGradient id="nz-pivot" cx=".4" cy=".35" r=".8">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="1" stopColor="#b9bec6" />
          </radialGradient>
        </defs>

        {Array.from({ length: TICKS }, (_, i) => {
          const deg = -SWEEP + (i * SWEEP * 2) / (TICKS - 1);
          const major = i % 2 === 0;
          const a = polar(deg, 170);
          const b = polar(deg, major ? 132 : 150);
          return (
            <line
              key={i}
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              stroke={i <= 1 ? "#ff4b1f" : "#f5f5ef"}
              strokeWidth={major ? 6 : 4}
            />
          );
        })}

        <text x="36" y="168" fill="#ff4b1f" fontSize="38" fontWeight="800" fontStyle="italic" fontFamily="Inter, system-ui, sans-serif">E</text>
        <text x="330" y="168" fill="#f5f5ef" fontSize="38" fontWeight="800" fontStyle="italic" fontFamily="Inter, system-ui, sans-serif">F</text>

        <Fuel x={180} y={86} width={40} height={40} color="#f5f5ef" strokeWidth={2.4} />

        <g
          className="nz-needle"
          style={{
            transform: `rotate(${angle}deg)`,
            transformOrigin: `${CX}px ${CY}px`,
            transformBox: "view-box",
          }}
        >
          <path d="M195.5 200 L198.6 60 Q200 57 201.4 60 L204.5 200 Z" fill="url(#nz-needle)" />
        </g>
        <circle cx={CX} cy={CY} r="17" fill="url(#nz-pivot)" />
      </svg>
    </div>
  );
}

/* ───────────── Écrã de bomba: dígitos de 7 segmentos com "fantasmas" apagados ───────────── */
function Group({ value, label }: { value: string; label: string }) {
  return (
    <div className="nz-grp">
      <div className="nz-seg" aria-hidden="true">
        <span className="nz-ghost">88</span>
        <span>{value}</span>
      </div>
      <span className="nz-lab">{label}</span>
    </div>
  );
}

type Props = { onSubscribe?: (email: string) => Promise<void> | void };

export default function NzilaLaunch({ onSubscribe }: Props) {
  const [now, setNow] = useState(() => Date.now());
  const [needle, setNeedle] = useState(0); // começa em E e varre até ao valor real
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "ok" | "error">("idle");

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const t = readClock(now);
  useEffect(() => {
    setNeedle(t.progress);
  }, [t.progress]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setStatus("error");
    setStatus("sending");
    try {
      await onSubscribe?.(email.trim());
      setStatus("ok");
      setEmail("");
    } catch {
      setStatus("error");
    }
  }

  return (
    <main className="nz">
      <style>{css}</style>

      <img className="nz-logo" src={logoMark} alt="" />
      <p className="nz-name" role="img" aria-label="Nzila">
        <span className="nz-ghost14" aria-hidden="true">~~~~~</span>
        <span aria-hidden="true">NZILA</span>
      </p>

      <section className="nz-card">
        <p className="nz-status">
          <Fuel size={16} aria-hidden="true" /> A encher o depósito...
        </p>
        <h1 className="nz-title">
          Lançamento da <b>Nzila</b>
        </h1>
        <p className="nz-sub">
          Todos os postos de Angola, preços e rotas num só mapa. Faltam poucos litros para arrancarmos.
        </p>

        <div className="nz-pump">
          <div className="nz-top">
            <span><i className="nz-dot" />Bomba 01 · Lançamento</span>
            <span>Kz/L —</span>
          </div>

          <div
            className="nz-lcd"
            role="timer"
            aria-label={`${t.days} dias, ${t.hours} horas, ${t.minutes} minutos e ${t.seconds} segundos`}
          >
            <Group value={pad(t.days)} label="Dias" />
            <Group value={pad(t.hours)} label="Horas" />
            <Group value={pad(t.minutes)} label="Minutos" />
            <Group value={pad(t.seconds)} label="Segundos" />
          </div>

          <Gauge progress={needle} />
        </div>
      </section>

      <form className="nz-form" onSubmit={submit} noValidate>
        <input
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (status !== "idle") setStatus("idle");
          }}
          placeholder="O teu email"
          aria-label="O teu email"
          autoComplete="email"
        />
        <button type="submit" disabled={status === "sending"}>
          <Bell size={18} aria-hidden="true" /> Avisa-me
        </button>
        <p className="nz-msg" data-status={status} aria-live="polite">
          {status === "ok" && "Feito. Avisamos-te no dia do lançamento."}
          {status === "error" && "Não conseguimos guardar o email. Confirma-o e tenta outra vez."}
        </p>
      </form>
    </main>
  );
}

/* ───────────── Estilos (paleta original: verde-escuro, dourado, verde, LCD bege) ───────────── */
const css = `
@import url("https://fonts.googleapis.com/css2?family=Playfair+Display:wght@800&display=swap");
@font-face{font-family:"DSEG7";font-display:swap;src:url("https://cdn.jsdelivr.net/npm/dseg@0.46.0/fonts/DSEG7-Classic/DSEG7Classic-BoldItalic.woff2") format("woff2")}
@font-face{font-family:"DSEG14";font-display:swap;src:url("https://cdn.jsdelivr.net/npm/dseg@0.46.0/fonts/DSEG14-Classic/DSEG14Classic-BoldItalic.woff2") format("woff2")}

.nz{--bg:#02150f;--card:#05231a;--line:#0e3d2d;--gold:#f2b01e;--green:#0ba66a;--lcd:#c4bd87;--ink:#04281c;--muted:#9fb5aa;
  min-height:100svh;display:flex;flex-direction:column;align-items:center;padding:3rem 1rem 2.5rem;
  background:var(--bg);color:#fff;font-family:Inter,system-ui,sans-serif}
.nz *,.nz *::before,.nz *::after{box-sizing:border-box}

.nz-logo{width:84px;height:auto}
.nz-name{position:relative;margin:.9rem 0 0;font:700 1.9rem/1 "DSEG14",monospace;letter-spacing:.08em;color:#f6f1d8;text-shadow:0 0 18px #f2b01e55}
.nz-ghost14{position:absolute;inset:0;opacity:.09}

.nz-card{width:min(100%,56rem);margin-top:2rem;padding:clamp(1.5rem,4vw,3.5rem) clamp(1rem,4vw,4rem);
  border:1px solid var(--line);border-radius:22px;background:var(--card);text-align:center}
.nz-status{display:inline-flex;align-items:center;gap:.5rem;margin:0;color:var(--gold);font-weight:600;font-size:.95rem}
.nz-title{margin:1.3rem 0 1rem;font:800 clamp(2.2rem,6.2vw,3.9rem)/1.1 "Playfair Display",Georgia,serif}
.nz-title b{color:var(--gold);font-weight:inherit}
.nz-sub{max-width:34rem;margin:0 auto 2rem;color:var(--muted);line-height:1.55}

.nz-pump{position:relative;overflow:hidden;padding:1.3rem clamp(1rem,3vw,2rem) 1.7rem;border-radius:14px;color:var(--ink);text-align:left;
  background:linear-gradient(180deg,#cdc790,#bdb67e);
  box-shadow:inset 0 0 0 2px #0a2a1f33,inset 0 6px 14px #0003,0 0 0 6px #031a12,0 0 0 7px var(--line)}
.nz-pump::after{content:"";position:absolute;inset:0;pointer-events:none;
  background:linear-gradient(115deg,rgba(255,255,255,.2) 0 16%,transparent 16%)}
.nz-top{display:flex;justify-content:space-between;gap:1rem;font:700 .72rem/1 Inter,system-ui,sans-serif;letter-spacing:.04em;text-transform:uppercase}
.nz-dot{display:inline-block;width:8px;height:8px;margin-right:.55rem;border-radius:50%;background:var(--green)}

.nz-lcd{display:flex;justify-content:center;gap:clamp(.7rem,3.2vw,2.4rem);margin:1.5rem 0 1.6rem}
.nz-grp{display:flex;flex-direction:column;align-items:center;gap:.7rem}
.nz-seg{position:relative;font:700 clamp(2.1rem,9vw,5rem)/1 "DSEG7",monospace;color:var(--ink)}
.nz-seg>span{position:relative}
.nz-seg>.nz-ghost{position:absolute;left:0;top:0;opacity:.08}
.nz-lab{font:600 .72rem/1 Inter,system-ui,sans-serif;letter-spacing:.03em}

.nz-gauge{position:relative;width:min(100%,26rem);margin:0 auto;border-radius:16px;overflow:hidden;
  background:radial-gradient(120% 140% at 50% 100%,#10231b,#050c09 70%);
  box-shadow:inset 0 0 0 1px #ffffff14,inset 0 8px 18px #0009}
.nz-gauge::after{content:"";position:absolute;inset:0;pointer-events:none;
  background:linear-gradient(125deg,rgba(255,255,255,.06) 0 42%,transparent 42%)}
.nz-gauge svg{display:block}
.nz-needle{transition:transform 1.8s cubic-bezier(.2,.8,.2,1)}

.nz-form{display:flex;flex-wrap:wrap;justify-content:center;gap:.7rem;width:min(100%,30rem);margin-top:2rem}
.nz-form input{flex:1 1 14rem;height:3rem;padding:0 1.1rem;border:1px solid var(--line);border-radius:999px;background:var(--card);color:#fff;font:inherit}
.nz-form input::placeholder{color:#7e968b}
.nz-form button{display:inline-flex;align-items:center;gap:.5rem;height:3rem;padding:0 1.4rem;border:0;border-radius:999px;background:var(--green);color:#fff;font:700 1rem Inter,system-ui,sans-serif;cursor:pointer}
.nz-form button:disabled{opacity:.6;cursor:wait}
.nz-form :focus-visible{outline:2px solid var(--gold);outline-offset:2px}
.nz-msg{flex-basis:100%;min-height:1.3rem;margin:0;text-align:center;font-size:.9rem}
.nz-msg[data-status="ok"]{color:#5fd8a3}
.nz-msg[data-status="error"]{color:#ff9478}

@media (prefers-reduced-motion:reduce){.nz-needle{transition:none}}
`;
