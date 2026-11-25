import { useEffect, useRef, useState } from "react";
import { Pause, Play, StepForward } from "lucide-react";
import { Button } from "@/components/ui/button";

type Spec = "onion" | "cheek";
type Mode = "prep" | "scope";

const pill = "inline-flex h-auto min-h-11 whitespace-normal items-center justify-center gap-2 rounded-full border-2 px-4 py-2 text-sm font-semibold transition";
const pillIdle = "border-primary/25 bg-background text-primary hover:border-primary/60";
const pillOn = "border-secondary bg-secondary text-secondary-foreground shadow-sm";

const STEPS = [
  { short: "1. Thin sample", title: "Place a thin sample on the slide", sub: "A single thin layer lets light shine cleanly through the cells.", b: ["Peel a paper-thin layer of tissue so cells sit in a single flat layer.", "Use tweezers to lay the tissue flat in the middle of the glass slide.", "Thick lumps block the microscope lamp, making the image look completely dark."] },
  { short: "2. Add stain", title: "Add a drop of stain", sub: "Most living cells are see-through, so stain makes cell parts visible.", b: ["Add 1 to 2 drops of iodine (for onion) or methylene blue (for cheek cells).", "Gently squeeze the dropping pipette directly above the specimen.", "Stains bind to structures like the nucleus and cell wall so they stand out clearly."] },
  { short: "3. Coverslip at 45°", title: "Lower the coverslip at 45°", sub: "Careful lowering stops air bubbles blocking your view.", b: ["Touch one edge of the thin coverslip to the liquid at a 45° angle.", "Lower it slowly using a mounted needle so air is pushed out to the side.", "Trapped air bubbles look like thick black rings under the microscope and hide the cells."] },
  { short: "4. Clip onto stage", title: "Secure the slide on the stage", sub: "Position the stained sample directly over the light hole.", b: ["Place the glass slide flat onto the microscope stage.", "Slide the two metal stage clips gently onto the edges of the glass slide.", "Stage clips hold the slide steady so it does not slip while you focus."] },
];
const KEYS = ["Arrangement", "Movement", "Key idea"];

const SCOPE_TEXT: Record<Spec, { sub: string; b: string[] }> = {
  onion: { sub: "Viewing stained onion skin cells (plant tissue).", b: ["Regular, brick-like rectangular cells packed tightly side by side with a rigid cell wall.", "Start on the lowest power (4×) first, then move the stage slowly with the coarse focus knob.", "Total magnification = eyepiece (10×) × objective lens. Iodine stains the nucleus dark orange-brown."] },
  cheek: { sub: "Viewing stained human cheek cells (animal tissue).", b: ["Irregular, rounded shapes with no cell wall, held together by a flexible cell membrane.", "Start on the lowest power (4×) first, then use fine focus at higher magnifications.", "Methylene blue stain makes the central nucleus and grainy cytoplasm easy to spot."] },
};

const QUIZ = [
  { q: "Why do we lower the coverslip onto a slide at a 45° angle using a mounted needle?", options: ["To stop air bubbles getting trapped under the glass.", "To squash the cells so they break open.", "To make the microscope lamp shine brighter."], correct: 0, feedback: "Spot on! Lowering at 45° pushes air out to the side so dark air bubbles do not hide the cells." },
  { q: "A microscope has a 10× eyepiece lens and a 40× objective lens. What is the total magnification?", options: ["50×", "400×", "4×"], correct: 1, feedback: "Correct! Total magnification = eyepiece (10×) × objective lens (40×) = 400×." },
  { q: "Which objective lens should you always select first when focusing a new slide?", options: ["The highest power lens (40×) straight away.", "The lowest power lens (4×) so you can find the cells safely.", "It does not matter which lens you start with."], correct: 1, feedback: "Well done! Starting on the lowest power (4×) gives a wide view and stops the lens hitting the slide." },
];

const idealFocus = (o: number) => (o === 4 ? 50 : o === 10 ? 56 : 62);
const blurFor = (o: number, f: number) => Math.max(0, (Math.abs(f - idealFocus(o)) - 2) * (o === 40 ? 0.35 : o === 10 ? 0.26 : 0.2));
type Palette = { forest: string; cream: string; surface: string; border: string; accent: string; muted: string; glass: string; cover: string; transparent: string; plantStain: string; animalStain: string; plantSample: string; animalSample: string; plantField: string; animalField: string; plantCytoplasm: string; plantWall: string; plantNucleus: string; animalCytoplasm: string; animalMembrane: string; animalNucleus: string; font: string };
function readPalette(canvas: HTMLCanvasElement): Palette {
  const css = getComputedStyle(canvas);
  const get = (name: string) => css.getPropertyValue(name).trim();
  const mix = (colour: string, opacity: number) => `color-mix(in srgb, ${colour} ${opacity}%, transparent)`;
  const forest = get("--primary"), cream = get("--background"), surface = get("--card");
  return { forest, cream, surface, border: mix(forest, 25), accent: get("--secondary-bright"), muted: get("--muted-foreground"), glass: mix(surface, 65), cover: mix(forest, 20), transparent: mix(cream, 0),
    plantStain: get("--microscope-plant-stain"), animalStain: get("--microscope-animal-stain"), plantSample: get("--microscope-plant-sample"), animalSample: get("--microscope-animal-sample"), plantField: get("--microscope-plant-field"), animalField: get("--microscope-animal-field"), plantCytoplasm: get("--microscope-plant-cytoplasm"), plantWall: get("--microscope-plant-wall"), plantNucleus: get("--microscope-plant-nucleus"), animalCytoplasm: get("--microscope-animal-cytoplasm"), animalMembrane: get("--microscope-animal-membrane"), animalNucleus: get("--microscope-animal-nucleus"), font: css.fontFamily };
}

function label(ctx: CanvasRenderingContext2D, p: Palette, text: string, x: number, y: number) {
  ctx.font = `600 14px ${p.font}`;
  const w = ctx.measureText(text).width + 16;
  ctx.fillStyle = p.surface; ctx.strokeStyle = p.border; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - 12, w, 24, 10); ctx.fill(); ctx.stroke();
  ctx.fillStyle = p.forest; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(text, x, y);
}

function pointer(ctx: CanvasRenderingContext2D, p: Palette, cw: number, text: string, tx: number, ty: number, lx: number, ly: number) {
  ctx.strokeStyle = p.surface; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(lx, ly); ctx.stroke();
  ctx.fillStyle = p.accent; ctx.beginPath(); ctx.arc(tx, ty, 4, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = p.surface; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.font = `600 14px ${p.font}`;
  const w = ctx.measureText(text).width + 14;
  const x = Math.max(w / 2 + 6, Math.min(cw - w / 2 - 6, lx));
  ctx.fillStyle = p.surface; ctx.strokeStyle = p.accent; ctx.beginPath(); ctx.roundRect(x - w / 2, ly - 11, w, 22, 8); ctx.fill(); ctx.stroke();
  ctx.fillStyle = p.forest; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(text, x, ly);
}

function slide(ctx: CanvasRenderingContext2D, p: Palette, x: number, y: number, w: number, h: number, sample: string, stain: string, cover: boolean, showSample = true, showStain = true) {
  ctx.fillStyle = p.glass; ctx.strokeStyle = p.forest; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 3); ctx.fill(); ctx.stroke();
  const cx = x + w / 2;
  if (showSample) { ctx.fillStyle = sample; ctx.fillRect(cx - 28, y - 4, 56, 4); }
  if (showStain) { ctx.fillStyle = stain; ctx.beginPath(); ctx.roundRect(cx - 32, y - 6, 64, 6, 3); ctx.fill(); }
  if (cover) { ctx.fillStyle = p.cover; ctx.lineWidth = 1.5; ctx.fillRect(cx - 34, y - 9, 68, 3); ctx.strokeRect(cx - 34, y - 9, 68, 3); }
}

function drawPrep(ctx: CanvasRenderingContext2D, p: Palette, w: number, h: number, step: number, prog: number, spec: Spec) {
  ctx.clearRect(0, 0, w, h);
  const r = Math.min(1, prog);
  const t = r < 0.5 ? 2 * r * r : 1 - Math.pow(-2 * r + 2, 2) / 2;
  const onion = spec === "onion";
  const stain = onion ? p.plantStain : p.animalStain;
  const stainSolid = onion ? p.accent : p.animalStain;
  const sample = onion ? p.plantSample : p.animalSample;
  ctx.fillStyle = p.cream; ctx.fillRect(0, h - 46, w, 46);
  ctx.strokeStyle = p.border; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, h - 46); ctx.lineTo(w, h - 46); ctx.stroke();
  const sw = Math.min(270, w * 0.62), sh = 14, sx = (w - sw) / 2, sy = h - 62;
  if (step === 3) {
    const stW = Math.min(340, w * 0.78), stX = (w - stW) / 2, stY = h - 68;
    ctx.fillStyle = p.forest; ctx.beginPath(); ctx.roundRect(stX, stY, stW, 24, 6); ctx.fill();
    ctx.fillStyle = p.surface; ctx.fillRect(w / 2 - 22, stY, 44, 24);
    const g = ctx.createLinearGradient(w / 2, stY, w / 2, 40); g.addColorStop(0, p.glass); g.addColorStop(1, p.transparent);
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(w / 2 - 22, stY); ctx.lineTo(w / 2 + 22, stY); ctx.lineTo(w / 2 + 55, 40); ctx.lineTo(w / 2 - 55, 40); ctx.closePath(); ctx.fill();
    slide(ctx, p, sx, stY - 14 - (1 - t) * 45, sw, sh, sample, stain, true);
    const a = (1 - t) * -0.45;
    [-1, 1].forEach((d) => { ctx.save(); ctx.translate(d === -1 ? sx - 14 : sx + sw + 14, stY); ctx.rotate(d * a); ctx.strokeStyle = p.muted; ctx.lineWidth = 4; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(d * 38, -14); ctx.lineTo(d * 52, -14); ctx.stroke(); ctx.restore(); });
    label(ctx, p, "Stage clips", sx + sw + 18, stY - 28); label(ctx, p, "Light hole", w / 2, stY + 38);
    return;
  }
  slide(ctx, p, sx, sy, sw, sh, sample, stain, step === 2 && t > 0.92, step > 0 || t > 0.7, step > 1 || (step === 1 && t > 0.65));
  label(ctx, p, "Glass slide", sx + 46, sy + 30);
  if (step === 0) {
    const dy = sy - 6 - (1 - t) * 95;
    ctx.fillStyle = sample; ctx.strokeStyle = p.muted; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.roundRect(w / 2 - 28, dy, 56, 5, 2); ctx.fill(); ctx.stroke();
    const tx = w / 2 + 24, ty = dy + 2;
    ctx.strokeStyle = p.forest; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(tx + 85, ty - 75); ctx.lineTo(tx, ty - 2); ctx.moveTo(tx + 85, ty - 75); ctx.lineTo(tx + 2, ty + 4); ctx.stroke();
    label(ctx, p, onion ? "Thin onion skin" : "Cheek cell smear", w / 2 - 70, dy - 18);
  }
  if (step === 1) {
    const px = w / 2, pt = sy - 85;
    ctx.fillStyle = p.surface; ctx.strokeStyle = p.forest; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(px - 8, pt - 70); ctx.lineTo(px + 8, pt - 70); ctx.lineTo(px + 3, pt); ctx.lineTo(px - 3, pt); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = p.muted; ctx.beginPath(); ctx.roundRect(px - 11, pt - 102, 22, 34, [10, 10, 3, 3]); ctx.fill();
    if (t < 0.85) { ctx.fillStyle = stainSolid; ctx.beginPath(); ctx.arc(px, pt + 8 + (t / 0.85) * 68, 5.5, 0, Math.PI * 2); ctx.fill(); }
    label(ctx, p, onion ? "Iodine stain" : "Methylene blue stain", px + 85, pt - 40);
  }
  if (step === 2) {
    const hx = w / 2 - 34, hy = sy - 6, len = 68, a = (1 - t) * (Math.PI / 4);
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(-a); ctx.fillStyle = p.cover; ctx.strokeStyle = p.forest; ctx.lineWidth = 2; ctx.fillRect(0, -3, len, 3); ctx.strokeRect(0, -3, len, 3); ctx.restore();
    const ex = hx + Math.cos(a) * len, ey = hy - Math.sin(a) * len;
    ctx.strokeStyle = p.accent; ctx.lineWidth = 3.5; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(ex + 65, ey - 55); ctx.lineTo(ex + 2, ey - 2); ctx.stroke();
    if (a > 0.15) {
      ctx.lineWidth = 1.5; ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.arc(hx, hy, 34, -a, 0); ctx.stroke(); ctx.setLineDash([]);
      label(ctx, p, "45° angle (no air bubbles)", hx + 100, hy - 50);
    } else label(ctx, p, "Flat coverslip (no bubbles)", w / 2, hy - 26);
  }
}

function onionCells(ctx: CanvasRenderingContext2D, p: Palette) {
  const cw = 76, ch = 34;
  for (let row = -4; row <= 4; row++) {
    const off = row % 2 === 0 ? 0 : cw * 0.5;
    for (let col = -3; col <= 3; col++) {
      const x = col * cw + off - cw / 2, y = row * ch - ch / 2;
      ctx.fillStyle = p.plantCytoplasm; ctx.fillRect(x + 2, y + 2, cw - 4, ch - 4);
      ctx.strokeStyle = p.plantWall; ctx.lineWidth = 2.4; ctx.strokeRect(x, y, cw, ch);
      ctx.strokeStyle = p.border; ctx.lineWidth = 0.8; ctx.strokeRect(x + 2.5, y + 2.5, cw - 5, ch - 5);
      const n = (((row * 7 + col * 13) % 3) + 3) % 3 * 6;
      ctx.fillStyle = p.plantNucleus; ctx.beginPath(); ctx.ellipse(x + cw * 0.62 + n, y + ch * 0.48, 5.2, 4, 0.2, 0, Math.PI * 2); ctx.fill();
    }
  }
}

const CHEEK = [{ x: 0, y: 0, r: 28, rot: 0.2 }, { x: -58, y: -32, r: 26, rot: 1.1 }, { x: 62, y: -26, r: 27, rot: 2.3 }, { x: -48, y: 44, r: 25, rot: 0.7 }, { x: 54, y: 42, r: 29, rot: 1.8 }, { x: 4, y: -68, r: 24, rot: 2.9 }, { x: -6, y: 74, r: 26, rot: 0.4 }];
function cheekCells(ctx: CanvasRenderingContext2D, p: Palette) {
  CHEEK.forEach((c) => {
    ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.rot); ctx.beginPath();
    for (let a = 0; a < Math.PI * 2; a += Math.PI / 6) {
      const wb = 1 + 0.12 * Math.sin(a * 3) + 0.08 * Math.cos(a * 2);
      const px = Math.cos(a) * c.r * wb, py = Math.sin(a) * c.r * 0.84 * wb;
      if (a === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fillStyle = p.animalCytoplasm; ctx.fill(); ctx.strokeStyle = p.animalMembrane; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = p.animalNucleus; ctx.beginPath(); ctx.arc(3, 1, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  });
}

function drawScope(ctx: CanvasRenderingContext2D, p: Palette, w: number, h: number, o: { spec: Spec; obj: number; focus: number; drift: number; lamp: boolean; labels: boolean }) {
  ctx.clearRect(0, 0, w, h);
  const cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.42, blur = blurFor(o.obj, o.focus);
  ctx.fillStyle = p.forest; ctx.fillRect(0, 0, w, h);
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.clip();
  if (!o.lamp) { ctx.fillStyle = p.forest; ctx.fillRect(0, 0, w, h); ctx.restore(); label(ctx, p, "Lamp is off, switch on the light", cx, cy); return; }
  ctx.fillStyle = o.spec === "onion" ? p.plantField : p.animalField; ctx.fillRect(0, 0, w, h);
  ctx.filter = blur > 0.2 ? `blur(${blur.toFixed(1)}px)` : "none";
  const z = o.obj === 4 ? 1 : o.obj === 10 ? 1.85 : 3.35;
  ctx.save(); ctx.translate(cx + Math.cos(o.drift) * 2.5, cy + Math.sin(o.drift * 0.8) * 2.5); ctx.scale(z, z);
  if (o.spec === "onion") onionCells(ctx, p); else cheekCells(ctx, p);
  ctx.restore(); ctx.filter = "none"; ctx.restore();
  ctx.strokeStyle = p.cream; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
  if (o.labels && blur <= 1.2) {
    if (o.spec === "onion") {
      pointer(ctx, p, w, "Cell wall", cx - R * 0.35, cy - R * 0.28, cx - R - 12, cy - R * 0.55);
      pointer(ctx, p, w, "Nucleus", cx + 10, cy - 6, cx + R + 10, cy - R * 0.35);
      pointer(ctx, p, w, "Cytoplasm", cx - 12, cy + 22, cx + R + 10, cy + R * 0.38);
    } else {
      pointer(ctx, p, w, "Cell membrane", cx - 28, cy - 18, cx - R - 8, cy - R * 0.5);
      pointer(ctx, p, w, "Nucleus", cx + 4, cy + 2, cx + R + 10, cy - R * 0.3);
      pointer(ctx, p, w, "Cytoplasm", cx + 18, cy + 20, cx + R + 10, cy + R * 0.42);
    }
  }
}

export function MicroscopeSimulator({ showQuiz = true }: { showQuiz?: boolean }) {
  const [tab, setTab] = useState<"explore" | "quiz">("explore");
  const [mode, setMode] = useState<Mode>("prep");
  const [spec, setSpec] = useState<Spec>("onion");
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [slow, setSlow] = useState(false);
  const [obj, setObj] = useState(4);
  const [focus, setFocus] = useState(22);
  const [lamp, setLamp] = useState(true);
  const [labels, setLabels] = useState(true);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const live = useRef({ mode, spec, step, playing, slow, obj, focus, lamp, labels, prog: 0, drift: 0 });
  Object.assign(live.current, { mode, spec, step, playing, slow, obj, focus, lamp, labels });

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => { if (media.matches) setPlaying(false); };
    onChange(); media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (tab !== "explore") return;
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext("2d"); if (!ctx) return;
    const parent = canvas.parentElement; if (!parent) return;
    const p = readPalette(canvas);
    const size = () => { const r = parent.getBoundingClientRect(); const d = window.devicePixelRatio || 1; canvas.width = r.width * d; canvas.height = r.height * d; ctx.setTransform(d, 0, 0, d, 0, 0); };
    size();
    const ro = new ResizeObserver(size); ro.observe(parent);
    let raf = 0, previous = 0;
    const loop = (now: number) => {
      const dt = previous ? Math.min((now - previous) / (1000 / 60), 3) : 1; previous = now;
      const s = live.current, w = parent.clientWidth, h = parent.clientHeight, k = (s.slow ? 0.5 : 1) * dt;
      if (s.mode === "prep") { if (s.playing) { s.prog += 0.0075 * k; if (s.prog > 1.35) s.prog = 0; } drawPrep(ctx, p, w, h, s.step, s.prog, s.spec); }
      else { if (s.playing) s.drift += 0.015 * k; drawScope(ctx, p, w, h, { spec: s.spec, obj: s.obj, focus: s.focus, drift: s.drift, lamp: s.lamp, labels: s.labels }); }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, [tab, mode]);

  const goStep = (i: number) => { setStep(Math.max(0, Math.min(3, i))); live.current.prog = 0; };
  const stepOnce = () => { const s = live.current; if (s.mode === "prep") { s.prog += 0.18; if (s.prog > 1.25) s.prog = 0; } else s.drift += 0.35; };
  const blur = blurFor(obj, focus);
  const focusState = blur <= 0.6 ? { t: "Sharp focus", c: "border-primary/30 bg-primary/10 text-primary", hint: `Crisp image at ${10 * obj}× magnification` } : blur <= 3.5 ? { t: "Nearly focused", c: "border-primary/20 bg-background text-primary", hint: "Use fine focus (+ / −) to sharpen the edges" } : { t: "Out of focus", c: "border-secondary/40 bg-secondary/10 text-secondary", hint: "Turn the coarse focus knob until the image is crisp" };
  const data = STEPS[step];
  if (!data) return null;
  const text = mode === "prep" ? { h: "Why do we do this step?", sub: data.sub, b: data.b } : { h: "What can you see?", sub: SCOPE_TEXT[spec].sub, b: SCOPE_TEXT[spec].b };

  return (
    <div className="microscope-lab flex h-full min-h-0 flex-col gap-4">
      {showQuiz && (
        <div role="tablist" aria-label="Activity mode" className="flex flex-wrap gap-2">
          <Button variant="outline" role="tab" aria-selected={tab === "explore"} className={`${pill} ${tab === "explore" ? pillOn : pillIdle}`} onClick={() => setTab("explore")}>Microscope practical</Button>
          <Button variant="outline" role="tab" aria-selected={tab === "quiz"} className={`${pill} ${tab === "quiz" ? pillOn : pillIdle}`} onClick={() => setTab("quiz")}>Quick check (3)</Button>
        </div>
      )}

      {tab === "explore" ? (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3 py-4">
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" type="button" aria-pressed={mode === "prep"} onClick={() => setMode("prep")} className={`${pill} ${mode === "prep" ? pillOn : pillIdle}`}>Part 1: Preparing a slide</Button>
              <Button variant="outline" type="button" aria-pressed={mode === "scope"} onClick={() => setMode("scope")} className={`${pill} ${mode === "scope" ? pillOn : pillIdle}`}>Part 2: Looking down the microscope</Button>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-semibold">Specimen:</span>
              <Button variant="outline" type="button" aria-pressed={spec === "onion"} onClick={() => setSpec("onion")} className={`${pill} ${spec === "onion" ? pillOn : pillIdle}`}>Onion skin (plant)</Button>
              <Button variant="outline" type="button" aria-pressed={spec === "cheek"} onClick={() => setSpec("cheek")} className={`${pill} ${spec === "cheek" ? pillOn : pillIdle}`}>Cheek cells (animal)</Button>
            </div>
          </div>

          <div className="grid min-h-0 gap-4 lg:grid-cols-12">
            <section className="flex flex-col gap-4 self-start py-4 sm:p-5 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                {mode === "prep" ? (
                  <div className="flex flex-wrap items-center gap-3"><span className="rounded-full bg-primary px-4 py-1.5 text-sm font-bold text-primary-foreground">Step {step + 1} of 4</span><span className="text-xl font-bold">{data.title}</span></div>
                ) : (
                  <div className="flex flex-wrap items-center gap-3"><span className="rounded-full bg-primary px-4 py-1.5 text-sm font-bold text-primary-foreground">{10 * obj}× total magnification</span><span className={`rounded-full border-2 px-3 py-1 text-sm font-semibold ${focusState.c}`}>{focusState.t}</span></div>
                )}
                <div className="flex gap-2">
                  <Button variant="outline" type="button" aria-pressed={playing} onClick={() => setPlaying(!playing)} className={`${pill} border-primary bg-primary text-primary-foreground`}>{playing ? <Pause className="size-4" /> : <Play className="size-4" />}{playing ? "Pause" : "Play"}</Button>
                  <Button variant="outline" type="button" disabled={playing} onClick={stepOnce} className={`${pill} ${pillIdle} disabled:cursor-not-allowed disabled:opacity-40`}><StepForward className="size-4" />Step</Button>
                </div>
              </div>
              <div className="relative h-[320px] flex-none overflow-hidden rounded-2xl border-2 border-primary/15 bg-background">
                <canvas ref={canvasRef} className="block h-full w-full" role="img" aria-label={mode === "prep" ? `Lab bench showing step ${step + 1}: ${data.title}` : `Microscope view of ${spec === "onion" ? "onion" : "cheek"} cells at ${10 * obj}×, ${focusState.t.toLowerCase()}`} />
                {mode === "scope" && lamp && <div className="pointer-events-none absolute left-3 right-3 top-3 rounded-lg text-center border-2 border-primary/20 bg-card px-4 py-1.5 text-sm font-semibold shadow-sm">{focusState.hint}</div>}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                {mode === "prep" ? (
                  <div className="flex flex-wrap gap-2">
                    <Button variant="outline" type="button" disabled={step === 0} onClick={() => goStep(step - 1)} className={`${pill} ${pillIdle} disabled:cursor-not-allowed disabled:opacity-40`}>← Previous step</Button>
                    <Button variant="outline" type="button" onClick={() => (step === 3 ? goStep(3) : goStep(step + 1))} className={`${pill} ${pillOn}`}>{step === 3 ? "Replay step 4 ↻" : "Next step →"}</Button>
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    <Button variant="outline" type="button" aria-pressed={labels} onClick={() => setLabels(!labels)} className={`${pill} ${labels ? pillOn : pillIdle}`}>Cell labels</Button>
                    <Button variant="outline" type="button" aria-pressed={lamp} onClick={() => setLamp(!lamp)} className={`${pill} ${lamp ? pillOn : pillIdle}`}>Lamp on</Button>
                  </div>
                )}
                <Button variant="outline" type="button" aria-pressed={slow} onClick={() => setSlow(!slow)} className={`${pill} ${slow ? pillOn : pillIdle}`}>Reduced speed (0.5×)</Button>
              </div>
            </section>

            <div className="flex flex-col gap-4 lg:col-span-5">
              {mode === "prep" ? (
                <section className="space-y-3 py-4 sm:p-5">
                  <p className="font-bold">Choose a step</p>
                  <div className="grid grid-cols-2 gap-2">{STEPS.map((s, i) => <Button variant="outline" key={s.short} type="button" onClick={() => goStep(i)} className={`${pill} ${step === i ? pillOn : pillIdle}`}>{s.short}</Button>)}</div>
                </section>
              ) : (
                <section className="space-y-4 py-4 sm:p-5">
                  <div>
                    <div className="mb-2 flex items-center justify-between gap-2"><p className="font-bold">1. Objective lens</p><span className="text-sm">10× × {obj}× = {10 * obj}×</span></div>
                    <div className="grid grid-cols-3 gap-2">{[4, 10, 40].map((o) => <Button variant="outline" key={o} type="button" onClick={() => setObj(o)} className={`${pill} ${obj === o ? pillOn : pillIdle}`}>{o}×</Button>)}</div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2"><label htmlFor="coarse-focus" className="font-bold">2. Coarse focus</label><Button variant="outline" type="button" onClick={() => setFocus(idealFocus(obj))} className={`${pill} ${pillIdle}`}>Auto-focus</Button></div>
                    <input id="coarse-focus" type="range" min={0} max={100} value={focus} onChange={(e) => setFocus(Number(e.target.value))} className="microscope-focus-slider w-full" />
                    <div className="flex justify-between text-sm"><span>Stage low</span><span>Stage high</span></div>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold">3. Fine focus</span>
                    <div className="flex gap-2">
                      <Button variant="outline" type="button" onClick={() => setFocus(Math.max(0, focus - 2))} className={`${pill} ${pillIdle}`}>− Down</Button>
                      <Button variant="outline" type="button" onClick={() => setFocus(Math.min(100, focus + 2))} className={`${pill} ${pillIdle}`}>+ Up</Button>
                    </div>
                  </div>
                </section>
              )}
              <section aria-live="polite" className="flex-1 space-y-3 py-4 sm:p-5">
                <h2 className="font-bold">{text.h}</h2>
                <p className="text-muted-foreground">{text.sub}</p>
                <ul className="space-y-2">{text.b.map((b, i) => <li key={i} className="rounded-2xl border-2 border-primary/10 bg-background p-3"><strong>{KEYS[i]}:</strong> {b}</li>)}</ul>
                {mode === "prep" && <Button variant="outline" type="button" onClick={() => setMode("scope")} className={`${pill} ${pillOn} w-full`}>Ready! View the slide under the microscope →</Button>}
              </section>
            </div>
          </div>
        </>
      ) : (
        <section className="mx-auto w-full max-w-3xl space-y-4 py-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div><h2 className="font-bold">Quick check</h2><p className="text-muted-foreground">Take your time. You can switch back to the practical whenever you like.</p></div>
            <Button variant="outline" type="button" onClick={() => setAnswers({})} className={`${pill} ${pillIdle}`}>Reset answers</Button>
          </div>
          {QUIZ.map((item, qi) => {
            const picked = answers[qi];
            return <div key={qi} className="space-y-2 rounded-2xl border-2 border-primary/10 bg-background p-4">
              <p className="font-bold">{qi + 1}. {item.q}</p>
              {item.options.map((o, oi) => <Button variant="outline" key={oi} type="button" onClick={() => setAnswers({ ...answers, [qi]: oi })} className={`block w-full rounded-2xl border-2 px-4 py-3 text-left transition ${picked === oi ? (oi === item.correct ? "border-primary bg-primary text-primary-foreground" : "border-secondary bg-secondary/10") : "border-primary/15 bg-card hover:border-primary/50"}`}>{o}</Button>)}
              {picked !== undefined && <p className={`rounded-2xl px-4 py-3 font-semibold ${picked === item.correct ? "bg-primary/10" : "bg-secondary/10 text-secondary"}`}>{picked === item.correct ? item.feedback : "Not quite, have another look at the practical and try again."}</p>}
            </div>;
          })}
        </section>
      )}
    </div>
  );
}
