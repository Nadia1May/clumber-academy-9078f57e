import { useEffect, useRef, useState } from "react";
import { Pause, Play, StepForward } from "lucide-react";

const COLS = 8;
const ROWS = 6;
const COUNT = COLS * ROWS;

type P = { id: number; col: number; row: number; x: number; y: number; vx: number; vy: number; phase: number; rx: number; ry: number };
type Trend = "heating" | "cooling" | "steady";

const PRESETS = [
  { t: -15, label: "Solid (-15°C)" },
  { t: 0, label: "Melting (0°C)" },
  { t: 25, label: "Liquid (25°C)" },
  { t: 100, label: "Boiling (100°C)" },
  { t: 115, label: "Gas (115°C)" },
];

const QUIZ = [
  { q: "How do particles move in a solid below 0°C?", options: ["They zoom around in straight lines filling the whole container.", "They vibrate gently on the spot in fixed positions.", "They do not move at all."], correct: 1, feedback: "Spot on! Even in a cold solid, particles always vibrate on the spot." },
  { q: "What happens to the arrangement of particles when ice melts at 0°C?", options: ["They break out of their neat grid and slide past each other while staying close.", "They spread far apart with huge gaps between them.", "The particles themselves swell up and get bigger."], correct: 0, feedback: "Correct! Liquid particles stay touching, but they can now slide and roll over each other." },
  { q: "Why does a gas fill the entire sealed container?", options: ["Because gas particles multiply when heated.", "Because forces between gas particles are very weak, so they move freely in all directions.", "Because gravity stops working above 100°C."], correct: 1, feedback: "Well done! With almost no forces holding them together, gas particles spread out to fill any container." },
];

function describe(t: number) {
  if (t < 0) return { badge: "Solid (ice)", colour: "#3B7A9E", sub: `At ${t}°C (below 0°C), water is a solid.`, arr: "Packed tightly in a neat, regular grid (lattice).", mov: "Particles vibrate gently on the spot; they cannot swap places.", eng: "Strong forces hold particles together; lowest thermal energy." };
  if (t === 0) return { badge: "Melting / freezing point", colour: "#123524", sub: "At 0°C, water changes state between solid ice and liquid water.", arr: "The neat solid grid breaks down into a close, irregular cluster.", mov: "Particles gain enough energy to start sliding past one another.", eng: "Absorbs thermal energy to weaken forces (temperature stays at 0°C while melting)." };
  if (t < 100) return { badge: "Liquid (water)", colour: "#3D7A61", sub: `At ${t}°C (between 0°C and 100°C), water is a liquid.`, arr: "Still close together and touching, but arranged randomly.", mov: "Particles slide and roll freely over each other, taking the beaker's shape.", eng: "Medium forces keep particles touching; higher temperature means faster sliding." };
  if (t === 100) return { badge: "Boiling / condensing point", colour: "#BF5600", sub: "At 100°C, water changes state between liquid water and steam (gas).", arr: "Particles break completely free from one another and spread out.", mov: "Fast-moving particles escape into the space above the liquid.", eng: "Absorbs thermal energy to overcome forces of attraction between particles." };
  return { badge: "Gas (steam)", colour: "#BF5600", sub: `At ${t}°C (above 100°C), water is a gas (steam).`, arr: "Far apart with large empty spaces; completely random.", mov: "Move quickly in straight lines in all directions, bouncing off container walls.", eng: "Negligible forces between particles; highest thermal energy." };
}

const pill = "inline-flex min-h-11 items-center justify-center gap-2 rounded-full border-2 px-4 py-2 text-sm font-semibold transition";
const pillIdle = "border-primary/25 bg-background text-primary hover:border-primary/60";
const pillOn = "border-secondary bg-secondary text-secondary-foreground shadow-sm";

export function ParticleSimulator({ initialTemp = -15, showQuiz = true }: { initialTemp?: number; showQuiz?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sim = useRef({ temp: initialTemp, playing: true, slow: false, w: 0, h: 0, particles: [] as P[], trendTimer: 0 });
  const [temp, setTempState] = useState(initialTemp);
  const [playing, setPlaying] = useState(true);
  const [slow, setSlow] = useState(false);
  const [cues, setCues] = useState(true);
  const [trend, setTrend] = useState<Trend>("steady");
  const [tab, setTab] = useState<"explore" | "quiz">("explore");
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const stepRef = useRef<() => void>(() => {});

  useEffect(() => {
    if (tab !== "explore") return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const s = sim.current;
    const radius = () => Math.max(8, Math.min(13, Math.floor(s.w / 52)));
    const vessel = () => {
      const width = Math.min(400, s.w - 24);
      const height = Math.min(340, s.h - 24);
      const left = (s.w - width) / 2;
      const top = (s.h - height) / 2;
      return { left, right: left + width, top, bottom: top + height };
    };
    const lattice = (p: P) => {
      const sp = radius() * 2.15;
      const box = vessel();
      return { x: (box.left + box.right - (COLS - 1) * sp) / 2 + p.col * sp, y: box.bottom - 10 - (ROWS - 1) * sp + p.row * sp };
    };
    const snap = () => {
      const r = radius(); const box = vessel();
      const padL = box.left + r + 6; const padR = box.right - r - 6;
      const padT = box.top + r + 4; const padB = box.bottom - r - 4;
      s.particles.forEach((p) => {
        if (s.temp < 0) { const t = lattice(p); p.x = t.x; p.y = t.y; }
        else if (s.temp <= 100) { const top = Math.max(padT + 40, box.bottom - (ROWS * r * 2.22 + 26)); p.x = padL + Math.random() * (padR - padL); p.y = top + Math.random() * Math.max(0, padB - top); }
        else { p.x = padL + Math.random() * (padR - padL); p.y = padT + Math.random() * (padB - padT); }
        p.rx = p.x; p.ry = p.y;
      });
    };
    const resize = () => {
      const rect = canvas.parentElement!.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      s.w = rect.width; s.h = rect.height;
      canvas.width = rect.width * dpr; canvas.height = rect.height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!s.particles.length) {
        s.particles = Array.from({ length: COUNT }, (_, i) => ({ id: i, col: i % COLS, row: Math.floor(i / COLS), x: 0, y: 0, vx: (Math.random() - 0.5) * 1.4, vy: (Math.random() - 0.5) * 1.4, phase: Math.random() * Math.PI * 2, rx: 0, ry: 0 }));
      }
      snap();
    };
    const physics = () => {
      const m = s.slow ? 0.45 : 1; const r = radius(); const box = vessel();
      const padL = box.left + r + 6; const padR = box.right - r - 6;
      const padB = box.bottom - r - 4; const padT = box.top + r + 4; const t = s.temp;
      if (s.trendTimer > 0 && --s.trendTimer === 0) setTrend("steady");
      for (const p of s.particles) {
        if (t < 0) {
          const g = lattice(p); p.x += (g.x - p.x) * 0.08 * m; p.y += (g.y - p.y) * 0.08 * m;
          const amp = (0.7 + ((t + 20) / 20) * 1.4) * m; p.phase += 0.16 * m;
          p.rx = p.x + Math.cos(p.phase + p.id) * amp; p.ry = p.y + Math.sin(p.phase * 1.15 + p.id) * amp;
        } else if (t <= 100) {
          const hf = t / 100; const surf = Math.max(padT + 44, padB - (ROWS * r * 2.22 + 12) - hf * 20); const ts = (0.45 + hf * 1.45) * m;
          p.vx += (Math.random() - 0.5) * 0.2 * m; p.vy += (Math.random() - 0.5) * 0.2 * m + 0.085 * m;
          if (t >= 98 && Math.random() < 0.022 * m) p.vy = -2.2 * m;
          const cs = Math.hypot(p.vx, p.vy) || 1; if (cs > ts * 1.45) { p.vx = (p.vx / cs) * ts * 1.45; p.vy = (p.vy / cs) * ts * 1.45; }
          p.x += p.vx; p.y += p.vy;
          if (p.x < padL) { p.x = padL; p.vx = Math.abs(p.vx) * 0.75; }
          if (p.x > padR) { p.x = padR; p.vx = -Math.abs(p.vx) * 0.75; }
          if (p.y > padB) { p.y = padB; p.vy = -Math.abs(p.vy) * 0.55; }
          const eff = t >= 100 ? padT + 18 : surf; if (p.y < eff) { p.y = eff; p.vy = Math.abs(p.vy) * 0.6; }
          p.rx = p.x; p.ry = p.y;
        } else {
          const ds = (1.75 + ((t - 100) / 20) * 1.1) * m; const cs = Math.hypot(p.vx, p.vy) || 0.1;
          p.vx = (p.vx / cs) * ds; p.vy = (p.vy / cs) * ds; p.x += p.vx; p.y += p.vy;
          if (p.x < padL) { p.x = padL; p.vx = Math.abs(p.vx); }
          if (p.x > padR) { p.x = padR; p.vx = -Math.abs(p.vx); }
          if (p.y < padT) { p.y = padT; p.vy = Math.abs(p.vy); }
          if (p.y > padB) { p.y = padB; p.vy = -Math.abs(p.vy); }
          p.rx = p.x; p.ry = p.y;
        }
      }
      if (t >= 0) {
        const min = r * (t > 100 ? 2.25 : 2.02);
        for (let i = 0; i < COUNT; i++) for (let j = i + 1; j < COUNT; j++) {
          const a = s.particles[i]!; const b = s.particles[j]!; const dx = b.x - a.x; const dy = b.y - a.y; const d = Math.hypot(dx, dy);
          if (d > 0 && d < min) { const o = (min - d) * 0.45; const nx = dx / d; const ny = dy / d; a.x -= nx * o; a.y -= ny * o; b.x += nx * o; b.y += ny * o; a.rx = a.x; a.ry = a.y; b.rx = b.x; b.ry = b.y; }
        }
      }
    };
    const draw = () => {
      const t = s.temp; const r = radius(); const box = vessel();
      ctx.clearRect(0, 0, s.w, s.h);
      if (t >= 0 && t <= 100) { const top = box.bottom - 2 - (ROWS * r * 2.22 + 22); ctx.fillStyle = "rgba(74,139,113,0.11)"; ctx.beginPath(); ctx.roundRect(box.left + 2, top, box.right - box.left - 4, box.bottom - 2 - top, [4, 4, 14, 14]); ctx.fill(); }
      ctx.strokeStyle = "rgba(18,53,36,0.35)"; ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.beginPath();
      if (t > 100) ctx.roundRect(box.left, box.top, box.right - box.left, box.bottom - box.top, 14);
      else { ctx.moveTo(box.left, box.top + 6); ctx.lineTo(box.left, box.bottom - 12); ctx.quadraticCurveTo(box.left, box.bottom, box.left + 12, box.bottom); ctx.lineTo(box.right - 12, box.bottom); ctx.quadraticCurveTo(box.right, box.bottom, box.right, box.bottom - 12); ctx.lineTo(box.right, box.top + 6); }
      ctx.stroke();
      if (t < 0) {
        ctx.strokeStyle = "rgba(59,122,158,0.25)"; ctx.lineWidth = 2;
        for (const a of s.particles) for (const b of s.particles) {
          if (b.id <= a.id) continue;
          if ((Math.abs(a.col - b.col) === 1 && a.row === b.row) || (Math.abs(a.row - b.row) === 1 && a.col === b.col)) { ctx.beginPath(); ctx.moveTo(a.rx, a.ry); ctx.lineTo(b.rx, b.ry); ctx.stroke(); }
        }
      }
      const fill = t < 0 ? "#3B7A9E" : t <= 100 ? "#4A8B71" : "#D96B14";
      for (const p of s.particles) {
        ctx.beginPath(); ctx.arc(p.rx, p.ry, r, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = "#123524"; ctx.stroke();
        ctx.beginPath(); ctx.arc(p.rx - r * 0.3, p.ry - r * 0.3, r * 0.22, 0, Math.PI * 2); ctx.fillStyle = "rgba(250,247,238,0.55)"; ctx.fill();
      }
    };
    stepRef.current = () => { for (let i = 0; i < 4; i++) physics(); draw(); };
    resize();
    const ro = new ResizeObserver(resize); ro.observe(canvas.parentElement!);
    let raf = 0;
    const loop = () => { if (s.playing) physics(); draw(); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, [tab]);

  const setTemp = (v: number) => {
    const s = sim.current; const c = Math.max(-20, Math.min(120, v));
    if (c !== s.temp) { setTrend(c > s.temp ? "heating" : "cooling"); s.trendTimer = 110; }
    if (s.temp < 0 && c >= 0) s.particles.forEach((p) => { p.vx = (Math.random() - 0.5) * 1.4; p.vy = -Math.random() * 0.8; });
    s.temp = c; setTempState(c);
  };
  const togglePlay = () => { sim.current.playing = !playing; setPlaying(!playing); };
  const info = describe(temp);
  const cue = !cues ? null : temp === 0 ? (trend === "cooling" ? "Freezing (0°C): energy released to surroundings" : "Melting (0°C): energy absorbed to weaken forces") : temp === 100 ? (trend === "cooling" ? "Condensing (100°C): energy released as gas turns to liquid" : "Boiling (100°C): energy absorbed to break forces apart") : null;

  return (
    <div className="flex h-full min-h-0 flex-col gap-4">
      {showQuiz && (
        <div role="tablist" aria-label="Activity mode" className="flex flex-wrap gap-2">
          <button role="tab" aria-selected={tab === "explore"} className={`${pill} ${tab === "explore" ? pillOn : pillIdle}`} onClick={() => setTab("explore")}>Particle explorer</button>
          <button role="tab" aria-selected={tab === "quiz"} className={`${pill} ${tab === "quiz" ? pillOn : pillIdle}`} onClick={() => setTab("quiz")}>Quick check (3)</button>
        </div>
      )}

      {tab === "explore" ? (
        <div className="grid min-h-0 flex-1 gap-4 lg:grid-cols-12">
          <section className="flex min-h-[420px] flex-col gap-4 rounded-3xl bg-card p-4 shadow-md sm:p-5 lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="rounded-full px-4 py-1.5 text-sm font-bold text-background" style={{ backgroundColor: info.colour }}>{info.badge}</span>
                <span className="text-xl font-bold tabular-nums">{temp} °C</span>
              </div>
              <div className="flex gap-2">
                <button type="button" aria-pressed={playing} onClick={togglePlay} className={`${pill} border-primary bg-primary text-primary-foreground`}>{playing ? <Pause className="size-4" /> : <Play className="size-4" />}{playing ? "Pause" : "Play"}</button>
                <button type="button" disabled={playing} onClick={() => stepRef.current()} className={`${pill} ${pillIdle} disabled:cursor-not-allowed disabled:opacity-40`}><StepForward className="size-4" />Step</button>
              </div>
            </div>
            <div className="relative min-h-[300px] flex-1 overflow-hidden rounded-2xl border-2 border-primary/15 bg-background">
              <canvas ref={canvasRef} className="block h-full w-full" aria-label={`Particle model of water at ${temp} degrees Celsius`} role="img" />
              {cue && <div className="pointer-events-none absolute left-1/2 top-3 -translate-x-1/2 whitespace-nowrap rounded-full border-2 border-secondary/40 bg-card px-4 py-1.5 text-sm font-semibold text-secondary shadow-sm">{cue}</div>}
              <div className="pointer-events-none absolute bottom-2 right-4 text-sm text-muted-foreground">48 water particles (H₂O)</div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" aria-pressed={slow} onClick={() => { sim.current.slow = !slow; setSlow(!slow); }} className={`${pill} ${slow ? pillOn : pillIdle}`}>Reduced speed (0.5×)</button>
              <button type="button" aria-pressed={cues} onClick={() => setCues(!cues)} className={`${pill} ${cues ? pillOn : pillIdle}`}>Energy change cues</button>
            </div>
          </section>

          <div className="flex flex-col gap-4 lg:col-span-4">
            <section className="space-y-4 rounded-3xl bg-card p-4 shadow-md sm:p-5">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="temp-slider" className="font-bold">Temperature</label>
                <span className="rounded-full border-2 border-primary/15 px-3 py-0.5 text-sm">{trend === "heating" ? "Heating (energy in)" : trend === "cooling" ? "Cooling (energy out)" : "Steady temperature"}</span>
              </div>
              <input id="temp-slider" type="range" min={-20} max={120} step={1} value={temp} onChange={(e) => setTemp(Number(e.target.value))} className="particle-temp-slider w-full" />
              <div className="flex justify-between text-sm"><span>-20°C</span><span className="font-bold">0°C melt</span><span className="font-bold text-secondary">100°C boil</span><span>120°C</span></div>
              <p className="text-sm text-muted-foreground">Jump to a stage:</p>
              <div className="grid grid-cols-2 gap-2">
                {PRESETS.map((p, i) => <button key={p.t} type="button" onClick={() => setTemp(p.t)} className={`${pill} ${temp === p.t ? pillOn : pillIdle} ${i === 4 ? "col-span-2" : ""}`}>{p.label}</button>)}
              </div>
            </section>
            <section aria-live="polite" className="flex-1 space-y-3 rounded-3xl bg-card p-4 shadow-md sm:p-5">
              <h2 className="text-xl font-bold">What is happening to the particles?</h2>
              <p className="text-muted-foreground">{info.sub}</p>
              <ul className="space-y-2">
                {[["Arrangement", info.arr], ["Movement", info.mov], ["Forces and energy", info.eng]].map(([k, v]) => <li key={k} className="rounded-2xl border-2 border-primary/10 bg-background p-3"><strong>{k}:</strong> {v}</li>)}
              </ul>
            </section>
          </div>
        </div>
      ) : (
        <section className="mx-auto w-full max-w-3xl space-y-4 rounded-3xl bg-card p-5 shadow-md sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div><h2 className="text-xl font-bold">Quick check</h2><p className="text-muted-foreground">Take your time. You can switch back to the explorer whenever you like.</p></div>
            <button type="button" onClick={() => setAnswers({})} className={`${pill} ${pillIdle}`}>Reset answers</button>
          </div>
          {QUIZ.map((item, qi) => {
            const picked = answers[qi];
            return <div key={qi} className="space-y-2 rounded-2xl border-2 border-primary/10 bg-background p-4">
              <p className="font-bold">{qi + 1}. {item.q}</p>
              {item.options.map((o, oi) => <button key={oi} type="button" onClick={() => setAnswers({ ...answers, [qi]: oi })} className={`block w-full rounded-2xl border-2 px-4 py-3 text-left transition ${picked === oi ? (oi === item.correct ? "border-primary bg-primary text-primary-foreground" : "border-secondary bg-secondary/10") : "border-primary/15 bg-card hover:border-primary/50"}`}>{o}</button>)}
              {picked !== undefined && <p className={`rounded-2xl px-4 py-3 font-semibold ${picked === item.correct ? "bg-primary/10" : "bg-secondary/10 text-secondary"}`}>{picked === item.correct ? item.feedback : "Not quite, try the explorer at that temperature and pick again."}</p>}
            </div>;
          })}
        </section>
      )}
    </div>
  );
}
