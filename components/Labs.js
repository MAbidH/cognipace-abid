"use client";
/* The Lab: interactive models she changes with her own hands (see lib/labs.js for why and the list).
   Every lab has the same shape: a thing to play with, and three missions that tick themselves when she has really
   done them. No timer, no score, nothing is ever lost. Colours follow the lab palette; each lab has its own accent. */
import { useEffect, useMemo, useRef, useState } from "react";
import { LABS } from "../lib/labs";

const mem = {
  get(k) { try { return JSON.parse(window.localStorage.getItem(k) || "null"); } catch { return null; } },
  set(k, v) { try { window.localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode: keep going */ } },
};

/** Missions that stay ticked on this device. Read after mount, so the server and the browser draw the same first page. */
function useMissions(id, n) {
  const [done, setDone] = useState(() => Array(n).fill(false));
  const [fresh, setFresh] = useState(-1);
  useEffect(() => {
    const s = mem.get(`lab:${id}`); if (Array.isArray(s)) setDone(Array.from({ length: n }, (_, i) => !!s[i]));
    // the server's list wins nothing away: a tick from either device stays (so the iPad shows what the laptop did)
    fetch("/api/lab").then((r) => (r.ok ? r.json() : null)).then((j) => {
      const got = j?.done?.[id]; if (!Array.isArray(got) || !got.length) return;
      setDone((d) => { const x = d.map((v, i) => v || got.includes(i)); mem.set(`lab:${id}`, x); return x; });
    }).catch(() => {});
  }, [id, n]);
  const mark = (i) => setDone((d) => {
    if (d[i]) return d; const x = d.slice(); x[i] = true; mem.set(`lab:${id}`, x); setFresh(i);
    fetch("/api/lab", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ lab: id, mission: i }) }).catch(() => {});
    return x;
  });
  return [done, mark, fresh];
}

function Missions({ list, done, fresh }) {
  const all = done.every(Boolean);
  return (
    <div className="lab-missions">
      <div className="lab-eyebrow">missions · {done.filter(Boolean).length} of {list.length}</div>
      <ol>
        {list.map((m, i) => (
          <li key={i} className={(done[i] ? "done" : "") + (fresh === i ? " fresh" : "")}>
            <span className="tick" aria-hidden="true">{done[i] ? "✓" : i + 1}</span><span>{m}</span>
          </li>
        ))}
      </ol>
      {all && <div className="lab-all">All three done. Now tell the tutor, in your own words, what you found out.</div>}
    </div>
  );
}

function Stepper({ label, value, set, min, max }) {
  return (
    <span className="lab-stepper">
      <span className="lbl">{label}</span>
      <button type="button" aria-label={`${label} down`} disabled={value <= min} onClick={() => set(value - 1)}>−</button>
      <b className="num" aria-live="polite">{value}</b>
      <button type="button" aria-label={`${label} up`} disabled={value >= max} onClick={() => set(value + 1)}>+</button>
    </span>
  );
}

/* ------------------------------------------------ 1. The loop machine ------------------------------------------------ */
const LOOP_MISSIONS = [
  "Make the loop run exactly 4 times.",
  "Make the last line print 30.",
  "Use a jump of 2 or more, type your guess FIRST, and get it right.",
];
export function LoopLab() {
  const [a, setA] = useState(1), [b, setB] = useState(4), [c, setC] = useState(1);
  const [evens, setEvens] = useState(false);
  const [pos, setPos] = useState(0);            // passes finished
  const [guess, setGuess] = useState(""), [locked, setLocked] = useState(null); // her guess, frozen at the first pass
  const [playing, setPlaying] = useState(false);
  const [done, mark, fresh] = useMissions("loop", 3);
  const values = useMemo(() => { const v = []; for (let i = a; i < b && v.length < 12; i += c) v.push(i); return v; }, [a, b, c]);
  const rows = useMemo(() => { let t = 0; return values.map((i, k) => { const add = !evens || i % 2 === 0; const before = t; if (add) t += i; return { pass: k + 1, i, add, before, total: t }; }); }, [values, evens]);
  const total = pos > 0 ? rows[pos - 1].total : 0;
  const finished = pos >= values.length;
  const reset = () => { setPos(0); setPlaying(false); setLocked(null); };
  const change = (fn) => (v) => { fn(v); setPos(0); setPlaying(false); setLocked(null); setGuess(""); };
  const step = () => { if (finished) return; if (pos === 0) setLocked(guess.trim() === "" ? null : Number(guess)); setPos((p) => p + 1); };
  useEffect(() => {
    if (!playing) return; if (finished) { setPlaying(false); return; }
    const t = setTimeout(() => setPos((p) => p + 1), 750); return () => clearTimeout(t);
  }, [playing, pos, finished]);
  useEffect(() => {
    if (!finished || (values.length && pos === 0)) return;
    const end = rows.length ? rows[rows.length - 1].total : 0;
    if (values.length === 4) mark(0);
    if (end === 30) mark(1);
    if (c >= 2 && locked != null && locked === end) mark(2);
  }, [finished]);
  const line = finished ? "print" : pos === 0 ? "start" : "body";
  const cur = pos > 0 ? rows[pos - 1] : null;
  const end = rows.length ? rows[rows.length - 1].total : 0;
  const maxT = Math.max(1, end);
  return (
    <div className="lab lab-violet">
      <div className="lab-grid">
        <div>
          <div className="lab-controls">
            <Stepper label="start" value={a} set={change(setA)} min={0} max={10} />
            <Stepper label="stop" value={b} set={change(setB)} min={1} max={20} />
            <Stepper label="jump" value={c} set={change(setC)} min={1} max={5} />
            <label className="lab-check"><input type="checkbox" checked={evens} onChange={(e) => change(setEvens)(e.target.checked)} /> only even numbers</label>
          </div>
          <pre className="lab-code" aria-label="the program">
            <span className={line === "start" ? "on" : ""}>total = 0{"\n"}</span>
            <span className={pos > 0 && !finished ? "on dim" : ""}>for i in range({a}, {b}{c !== 1 ? `, ${c}` : ""}):{"\n"}</span>
            {evens && <span className={cur && !finished ? "on dim" : ""}>{"    "}if i % 2 == 0:{"\n"}</span>}
            <span className={cur && !finished && cur.add ? "on" : ""}>{evens ? "        " : "    "}total = total + i{"\n"}</span>
            <span className={line === "print" ? "on" : ""}>print(total)</span>
          </pre>
          <div className="lab-guess">
            <label>Your guess for the last line: <input inputMode="numeric" value={guess} disabled={pos > 0} onChange={(e) => setGuess(e.target.value.replace(/[^0-9]/g, "").slice(0, 4))} placeholder="?" aria-label="your guess" /></label>
            <span className="lab-btns">
              <button type="button" className="btn primary" disabled={finished} onClick={step}>{pos === 0 ? "First pass ▸" : "Next pass ▸"}</button>
              <button type="button" className="btn" disabled={finished} onClick={() => { if (pos === 0) setLocked(guess.trim() === "" ? null : Number(guess)); setPlaying((p) => !p); }}>{playing ? "Pause" : "Run all"}</button>
              <button type="button" className="btn quiet" onClick={reset}>Again</button>
            </span>
          </div>
        </div>
        <div>
          <div className="lab-eyebrow">the values of i</div>
          <div className="lab-belt" role="img" aria-label={`i takes the values ${values.join(", ") || "nothing"}; stop is ${b} and is never used`}>
            {values.length === 0 && <span className="soft small">No values: start is not smaller than stop, so the loop runs 0 times.</span>}
            {values.map((v, k) => <span key={k} className={"tok" + (k < pos - 1 ? " past" : k === pos - 1 ? " now" : "") + (k < pos && evens && v % 2 !== 0 ? " skip" : "")}>{v}</span>)}
            <span className="tok stop" title="stop is where the loop ends - it is never used">{b}<i>stop</i></span>
          </div>
          <div className="lab-eyebrow" style={{ marginTop: 12 }}>the box called total</div>
          <div className="lab-total"><div className="fill" style={{ width: `${Math.min(100, (total / maxT) * 100)}%` }} /><b className="num">{total}</b></div>
          <table className="lab-trace">
            <thead><tr><th>pass</th><th>i</th><th>total before</th><th>total after</th></tr></thead>
            <tbody>
              {rows.slice(0, pos).map((r) => <tr key={r.pass} className={r.pass === pos ? "new" : ""}><td>{r.pass}</td><td>{r.i}</td><td>{r.before}</td><td>{r.add ? r.total : <span className="soft">{r.total} (skipped)</span>}</td></tr>)}
              {pos === 0 && <tr><td colSpan={4} className="soft">Nothing yet. Guess, then press First pass.</td></tr>}
            </tbody>
          </table>
          {finished && (
            <div className={"lab-verdict" + (locked != null && locked === end ? " good" : "")}>
              Python prints <b className="num">{end}</b> after <b>{values.length}</b> {values.length === 1 ? "pass" : "passes"}.
              {locked == null ? " Next time, type your guess before you start." : locked === end ? ` You said ${locked}. Exactly right.` : ` You said ${locked}. Find the first row of the table where your count and Python's are different.`}
            </div>
          )}
        </div>
      </div>
      <Missions list={LOOP_MISSIONS} done={done} fresh={fresh} />
    </div>
  );
}

/* ------------------------------------------------ 2. The fraction cutter ------------------------------------------------ */
const gcd = (x, y) => (y ? gcd(y, x % y) : Math.abs(x));
const lcm = (x, y) => (x / gcd(x, y)) * y;
const FRACTION_MISSIONS = [
  "Show two fractions that are the SAME amount but have different size pieces.",
  "Add two fractions with different size pieces and get exactly 1 whole.",
  "Make an answer bigger than 1 whole, and read it as wholes and a piece.",
];
function Bar({ pieces, filled, tone, label }) {
  return (
    <div className="lab-barrow">
      <div className={"lab-bar " + tone + (pieces > 30 ? " fine" : "")} role="img" aria-label={label}>
        {Array.from({ length: pieces }, (_, i) => <span key={i} className={i < filled ? "f" : ""} />)}
      </div>
    </div>
  );
}
const Frac = ({ n, d, tone }) => <span className={"lab-frac " + (tone || "")}><b>{n}</b><i /><b>{d}</b></span>;
export function FractionLab() {
  const [n1, setN1] = useState(1), [d1, setD1] = useState(2), [n2, setN2] = useState(1), [d2, setD2] = useState(3);
  const [minus, setMinus] = useState(false), [cut, setCut] = useState(false), [joined, setJoined] = useState(false);
  const [done, mark, fresh] = useMissions("fraction", 3);
  const L = lcm(d1, d2), p1 = n1 * (L / d1), p2 = n2 * (L / d2);
  const num = minus ? p1 - p2 : p1 + p2;
  const touch = (fn, isDen, other, setOther) => (v) => { fn(v); if (isDen && other > v) setOther(v); setCut(false); setJoined(false); };
  useEffect(() => { if (n1 > 0 && d1 !== d2 && n1 * d2 === n2 * d1) mark(0); }, [n1, d1, n2, d2]);
  useEffect(() => {
    if (!joined || minus) return;
    if (num === L && d1 !== d2) mark(1);
    if (num > L && num % L !== 0) mark(2);
  }, [joined]);
  const g = gcd(Math.abs(num), L) || 1, sn = num / g, sd = L / g;
  const wholes = Math.floor(num / L), rest = num - wholes * L, rg = gcd(rest, L) || 1;
  const cmp = n1 * d2 === n2 * d1 ? "the same amount" : n1 * d2 > n2 * d1 ? "the first is bigger" : "the second is bigger";
  return (
    <div className="lab lab-amber">
      <div className="lab-controls">
        <span className="lab-group v"><Stepper label="pieces taken" value={n1} set={touch(setN1)} min={0} max={d1} /><Stepper label="cut into" value={d1} set={touch(setD1, true, n1, setN1)} min={2} max={10} /></span>
        <span className="lab-op">
          <button type="button" className={!minus ? "on" : ""} aria-pressed={!minus} onClick={() => { setMinus(false); setJoined(false); }}>+ add</button>
          <button type="button" className={minus ? "on" : ""} aria-pressed={minus} onClick={() => { setMinus(true); setJoined(false); }}>− take away</button>
        </span>
        <span className="lab-group a"><Stepper label="pieces taken" value={n2} set={touch(setN2)} min={0} max={d2} /><Stepper label="cut into" value={d2} set={touch(setD2, true, n2, setN2)} min={2} max={10} /></span>
      </div>
      <div className="lab-fracline">
        <Frac n={n1} d={d1} tone="v" />{cut && d1 !== L && <><span className="eq">=</span><Frac n={p1} d={L} tone="v" /></>}
        <span className="eq">{minus ? "−" : "+"}</span>
        <Frac n={n2} d={d2} tone="a" />{cut && d2 !== L && <><span className="eq">=</span><Frac n={p2} d={L} tone="a" /></>}
        {joined && num >= 0 && <><span className="eq">=</span><Frac n={num} d={L} tone="l" />{(g > 1 && sd > 1) && <><span className="eq">=</span><Frac n={sn} d={sd} tone="l" /></>}{num >= L && <span className="lab-mixed">= <b>{wholes}</b> whole{wholes === 1 ? "" : "s"}{rest ? <> and <Frac n={rest / rg} d={L / rg} tone="l" /></> : null}</span>}</>}
      </div>
      <Bar pieces={cut ? L : d1} filled={cut ? p1 : n1} tone="v" label={`${n1} of ${d1} pieces`} />
      <Bar pieces={cut ? L : d2} filled={cut ? p2 : n2} tone="a" label={`${n2} of ${d2} pieces`} />
      <div className="lab-note">{cut ? (d1 === d2 ? "The pieces were already the same size." : <>Both bars are now cut into <b>{L}</b> equal pieces. The coloured amount did not change - only the size of the pieces.</>) : <>Look only at the colour: <b>{cmp}</b>. The pieces are {d1 === d2 ? "the same size, so you can count them together." : "different sizes, so you cannot count them together yet."}</>}</div>
      <div className="lab-btns" style={{ margin: "10px 0" }}>
        <button type="button" className="btn primary" disabled={cut} onClick={() => setCut(true)}>✂ Cut into same-size pieces</button>
        <button type="button" className="btn" disabled={!cut || joined} onClick={() => setJoined(true)}>{minus ? "Take away" : "Put together"}</button>
        <button type="button" className="btn quiet" onClick={() => { setCut(false); setJoined(false); }}>Again</button>
      </div>
      {joined && (num < 0
        ? <div className="lab-verdict">You cannot take away more than you have. Make the first bar the bigger one.</div>
        : <>
          <div className="lab-eyebrow">the answer</div>
          {Array.from({ length: Math.max(1, Math.ceil(num / L)) }, (_, k) => <Bar key={k} pieces={L} filled={Math.max(0, Math.min(L, num - k * L))} tone="l" label="answer" />)}
        </>)}
      <Missions list={FRACTION_MISSIONS} done={done} fresh={fresh} />
    </div>
  );
}

/* ------------------------------------------------ 3. Molecules in 3D ------------------------------------------------ */
/* Real shapes (bond angles to the degree that matters at her level), drawn as lit spheres on a plain canvas: no
   3D library, so nothing new to load and it runs on the iPad. Colours are the ones chemists use everywhere. */
const ATOM = {
  H: { name: "hydrogen", c: "#f8fafc", d: "#64748b", r: 0.30 }, O: { name: "oxygen", c: "#fb7185", d: "#9f1239", r: 0.42 }, C: { name: "carbon", c: "#94a3b8", d: "#1e293b", r: 0.44 },
  N: { name: "nitrogen", c: "#60a5fa", d: "#1e3a8a", r: 0.42 }, Na: { name: "sodium", c: "#c4b5fd", d: "#5b21b6", r: 0.40 }, Cl: { name: "chlorine", c: "#86efac", d: "#166534", r: 0.50 },
};
const t = 0.63;
const salt = (() => { const a = [], b = []; const id = (x, y, z) => (x + 1) * 9 + (y + 1) * 3 + (z + 1);
  for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) {
    a.push([(x + y + z) % 2 === 0 ? "Na" : "Cl", x, y, z]);
    if (x < 1) b.push([id(x, y, z), id(x + 1, y, z)]); if (y < 1) b.push([id(x, y, z), id(x, y + 1, z)]); if (z < 1) b.push([id(x, y, z), id(x, y, z + 1)]);
  } return { a, b }; })();
const MOLS = [
  { id: "h2o", name: "Water", formula: "H₂O", atoms: [["O", 0, 0.12, 0], ["H", 0.76, -0.47, 0], ["H", -0.76, -0.47, 0]], bonds: [[0, 1], [0, 2]], fact: "Bent, not straight. That bend is why water is so good at dissolving things - like salt and sugar." },
  { id: "co2", name: "Carbon dioxide", formula: "CO₂", atoms: [["C", 0, 0, 0], ["O", 1.16, 0, 0], ["O", -1.16, 0, 0]], bonds: [[0, 1], [0, 2]], fact: "A straight line. You breathe it out; plants take it in." },
  { id: "o2", name: "Oxygen", formula: "O₂", atoms: [["O", 0.6, 0, 0], ["O", -0.6, 0, 0]], bonds: [[0, 1]], fact: "Two oxygen atoms holding on to each other. This is the oxygen you breathe." },
  { id: "ch4", name: "Methane", formula: "CH₄", atoms: [["C", 0, 0, 0], ["H", t, t, t], ["H", t, -t, -t], ["H", -t, t, -t], ["H", -t, -t, t]], bonds: [[0, 1], [0, 2], [0, 3], [0, 4]], fact: "The gas in a kitchen stove. The four hydrogens sit as far from each other as they can." },
  { id: "nh3", name: "Ammonia", formula: "NH₃", atoms: [["N", 0, 0.2, 0], ["H", 0.94, -0.2, 0], ["H", -0.47, -0.2, 0.81], ["H", -0.47, -0.2, -0.81]], bonds: [[0, 1], [0, 2], [0, 3]], fact: "A low pyramid. Farmers use it to make fertiliser." },
  { id: "nacl", name: "Table salt", formula: "NaCl", atoms: salt.a, bonds: salt.b, scale: 0.62, crystal: true, fact: "Not a single molecule: a crystal. Sodium and chlorine take turns in every direction, on and on." },
];
const MOLECULE_MISSIONS = [
  "Find the one with four hydrogen atoms.",
  "Turn any model all the way round with your finger or the mouse.",
  "Find the one that is a crystal, not a single molecule.",
];
export function MoleculeLab() {
  const [k, setK] = useState(0);
  const [done, mark, fresh] = useMissions("molecule", 3);
  const cv = useRef(null), rot = useRef({ x: -0.35, y: 0.6, drag: null, turned: 0, idle: 0 });
  const mol = MOLS[k];
  useEffect(() => { if (mol.id === "ch4") mark(0); if (mol.crystal) mark(2); }, [k]);
  useEffect(() => {
    const c = cv.current; if (!c) return; const ctx = c.getContext("2d");
    const still = typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0, alive = true;
    const draw = () => {
      if (!alive) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1), w = c.clientWidth, h = c.clientHeight;
      if (c.width !== Math.round(w * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
      const R = rot.current; if (!R.drag && !still) { R.idle++; if (R.idle > 60) R.y += 0.006; }
      const sx = Math.sin(R.x), cx = Math.cos(R.x), sy = Math.sin(R.y), cy = Math.cos(R.y);
      const S = Math.min(w, h) * 0.3 * (mol.scale || 1);
      const pts = mol.atoms.map(([el, x, y, z]) => {
        const x1 = x * cy + z * sy, z1 = -x * sy + z * cy, y1 = y * cx - z1 * sx, z2 = y * sx + z1 * cx;
        const p = 3.2 / (3.2 - z2 * 0.35);
        return { el, x: w / 2 + x1 * S * p, y: h / 2 - y1 * S * p, z: z2, r: ATOM[el].r * S * p };
      });
      const items = [...pts.map((p, i) => ({ z: p.z, atom: i })), ...mol.bonds.map(([i, j]) => ({ z: (pts[i].z + pts[j].z) / 2 - 0.01, bond: [i, j] }))].sort((p, q) => p.z - q.z);
      for (const it of items) {
        if (it.bond) {
          const A = pts[it.bond[0]], B = pts[it.bond[1]];
          ctx.strokeStyle = "rgba(203,213,225,0.55)"; ctx.lineWidth = Math.max(2, S * 0.07); ctx.lineCap = "round";
          ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.stroke();
        } else {
          const p = pts[it.atom], col = ATOM[p.el].c;
          const gr = ctx.createRadialGradient(p.x - p.r * 0.35, p.y - p.r * 0.4, p.r * 0.1, p.x, p.y, p.r);
          gr.addColorStop(0, "#ffffff"); gr.addColorStop(0.3, col); gr.addColorStop(1, ATOM[p.el].d);
          ctx.shadowColor = col; ctx.shadowBlur = p.r * 0.5; ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
          if (!mol.crystal && p.r > 14) { ctx.fillStyle = p.el === "H" ? "#0b0f17" : "#ffffff"; ctx.font = `700 ${Math.round(p.r * 0.7)}px system-ui, sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(p.el, p.x, p.y + 1); }
        }
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => { alive = false; cancelAnimationFrame(raf); };
  }, [mol]);
  const down = (e) => { rot.current.drag = { x: e.clientX, y: e.clientY }; rot.current.idle = 0; e.currentTarget.setPointerCapture?.(e.pointerId); };
  const move = (e) => {
    const R = rot.current; if (!R.drag) return;
    const dx = (e.clientX - R.drag.x) * 0.011, dy = (e.clientY - R.drag.y) * 0.011;
    R.y += dx; R.x = Math.max(-1.5, Math.min(1.5, R.x + dy)); R.turned += Math.abs(dx); R.drag = { x: e.clientX, y: e.clientY };
    if (R.turned > Math.PI * 2) mark(1);
  };
  const up = () => { rot.current.drag = null; rot.current.idle = 0; };
  const count = {}; for (const [el] of mol.atoms) count[el] = (count[el] || 0) + 1;
  return (
    <div className="lab lab-cyan">
      <div className="lab-chips" role="tablist" aria-label="choose a model">
        {MOLS.map((m, i) => <button key={m.id} type="button" role="tab" aria-selected={i === k} className={i === k ? "on" : ""} onClick={() => setK(i)}>{m.name} <span className="soft">{m.formula}</span></button>)}
      </div>
      <div className="lab-grid mol">
        <canvas ref={cv} className="lab-canvas" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} aria-label={`${mol.name}, a 3D model you can turn`} />
        <div>
          <h3 style={{ margin: "0 0 2px" }}>{mol.name} <span className="lab-formula">{mol.formula}</span></h3>
          <p className="small soft" style={{ margin: "0 0 10px" }}>Drag the model to turn it.</p>
          <div className="lab-eyebrow">{mol.crystal ? "atoms in this small piece" : "atoms inside"}</div>
          <div className="lab-key">
            {Object.entries(count).map(([el, n]) => <span key={el}><i style={{ background: ATOM[el].c }} /><b className="num">{n}</b> {ATOM[el].name} <span className="soft">({el})</span></span>)}
          </div>
          <p style={{ margin: "12px 0 0" }}>{mol.fact}</p>
        </div>
      </div>
      <Missions list={MOLECULE_MISSIONS} done={done} fresh={fresh} />
    </div>
  );
}

/* ------------------------------------------------ 4. Build an atom ------------------------------------------------ */
const ELEMENTS = ["", "Hydrogen", "Helium", "Lithium", "Beryllium", "Boron", "Carbon", "Nitrogen", "Oxygen", "Fluorine", "Neon", "Sodium", "Magnesium", "Aluminium", "Silicon", "Phosphorus", "Sulfur", "Chlorine", "Argon"];
const SYMBOLS = ["", "H", "He", "Li", "Be", "B", "C", "N", "O", "F", "Ne", "Na", "Mg", "Al", "Si", "P", "S", "Cl", "Ar"];
const ATOM_MISSIONS = [
  "Build a carbon atom with no charge.",
  "Build an atom with no charge whose outside shell is completely full.",
  "Make sodium lose one electron. What is its charge now?",
];
const shellsOf = (e) => { const caps = [2, 8, 8], out = []; let left = e; for (const c of caps) { const k = Math.min(c, left); out.push(k); left -= k; } return out; };
export function AtomLab() {
  const [p, setP] = useState(1), [n, setN] = useState(0), [e, setE] = useState(1);
  const [done, mark, fresh] = useMissions("atom", 3);
  const shells = shellsOf(e), charge = p - e;
  const outer = shells.filter((k) => k > 0).length - 1;
  const outerFull = outer >= 0 && shells[outer] === [2, 8, 8][outer];
  useEffect(() => {
    if (p === 6 && e === 6) mark(0);
    if (charge === 0 && outerFull) mark(1);
    if (p === 11 && e === 10) mark(2);
  }, [p, e]);
  // nucleus: protons and neutrons packed on a small spiral so every one can be seen
  const nuc = []; const total = p + n;
  for (let i = 0; i < total; i++) { const a = i * 2.4, r = 5.2 * Math.sqrt(i); nuc.push({ x: 150 + r * Math.cos(a), y: 150 + r * Math.sin(a), proton: false }); }
  let pLeft = p; nuc.forEach((d, i) => { const want = Math.round(((i + 1) * p) / Math.max(1, total)) - Math.round((i * p) / Math.max(1, total)); d.proton = want > 0 && pLeft > 0; if (d.proton) pLeft--; });
  const R = [58, 92, 126];
  return (
    <div className="lab lab-rose">
      <div className="lab-grid mol">
        <svg viewBox="0 0 300 300" className="lab-atom" role="img" aria-label={`an atom with ${p} protons, ${n} neutrons and ${e} electrons`}>
          <defs>
            <radialGradient id="gp" cx="35%" cy="30%"><stop offset="0" stopColor="#fff" /><stop offset="0.35" stopColor="#fb7185" /><stop offset="1" stopColor="#9f1239" /></radialGradient>
            <radialGradient id="gn" cx="35%" cy="30%"><stop offset="0" stopColor="#fff" /><stop offset="0.35" stopColor="#94a3b8" /><stop offset="1" stopColor="#334155" /></radialGradient>
            <radialGradient id="ge" cx="35%" cy="30%"><stop offset="0" stopColor="#fff" /><stop offset="0.4" stopColor="#22d3ee" /><stop offset="1" stopColor="#0e7490" /></radialGradient>
          </defs>
          {R.map((r, i) => <circle key={i} cx="150" cy="150" r={r} fill="none" stroke={shells[i] ? "rgba(34,211,238,0.55)" : "rgba(148,163,184,0.18)"} strokeWidth="1.5" strokeDasharray={shells[i] ? "0" : "4 6"} />)}
          {nuc.map((d, i) => <circle key={i} cx={d.x} cy={d.y} r="6.2" fill={d.proton ? "url(#gp)" : "url(#gn)"} />)}
          {shells.map((k, i) => (
            <g key={i} className={"orbit o" + i}>
              {Array.from({ length: k }, (_, j) => { const a = (j / k) * Math.PI * 2; return <circle key={j} cx={150 + R[i] * Math.cos(a)} cy={150 + R[i] * Math.sin(a)} r="6" fill="url(#ge)" />; })}
            </g>
          ))}
        </svg>
        <div>
          <div className="lab-controls" style={{ flexDirection: "column", alignItems: "flex-start" }}>
            <span className="lab-row"><i className="dot p" /><Stepper label="protons (+)" value={p} set={setP} min={1} max={18} /></span>
            <span className="lab-row"><i className="dot n" /><Stepper label="neutrons (0)" value={n} set={setN} min={0} max={22} /></span>
            <span className="lab-row"><i className="dot e" /><Stepper label="electrons (−)" value={e} set={setE} min={0} max={18} /></span>
          </div>
          <div className="lab-element">
            <div className="tile"><small>{p}</small><b>{SYMBOLS[p]}</b><span>{ELEMENTS[p]}</span></div>
            <div>
              <div>The number of <b>protons</b> decides the element: {p} {p === 1 ? "proton" : "protons"} is always <b>{ELEMENTS[p]}</b>.</div>
              <div style={{ marginTop: 6 }}>Mass number (protons + neutrons): <b className="num">{p + n}</b></div>
              <div style={{ marginTop: 6 }}>Charge: <b className={"lab-charge " + (charge === 0 ? "zero" : charge > 0 ? "pos" : "neg")}>{charge === 0 ? "0 - no charge (an atom)" : `${charge > 0 ? "+" : "−"}${Math.abs(charge)} (an ion)`}</b></div>
              <div className="small soft" style={{ marginTop: 6 }}>Shells fill from the inside: {shells.filter((k, i) => k > 0 || i === 0).join(", ")}{outerFull && e > 0 ? " - the outside shell is full." : ""}</div>
            </div>
          </div>
        </div>
      </div>
      <Missions list={ATOM_MISSIONS} done={done} fresh={fresh} />
    </div>
  );
}

/* ------------------------------------------------ 5. The reaction balancer ------------------------------------------------ */
const EL_COL = { H: "#f8fafc", O: "#fb7185", C: "#94a3b8", N: "#60a5fa", Na: "#c4b5fd", Cl: "#86efac", Mg: "#fbbf24", Fe: "#fb923c" };
const REACTIONS = [
  { id: "water", name: "Making water", left: [["H₂", { H: 2 }], ["O₂", { O: 2 }]], right: [["H₂O", { H: 2, O: 1 }]] },
  { id: "salt", name: "Making salt", left: [["Na", { Na: 1 }], ["Cl₂", { Cl: 2 }]], right: [["NaCl", { Na: 1, Cl: 1 }]] },
  { id: "mgo", name: "Burning magnesium", left: [["Mg", { Mg: 1 }], ["O₂", { O: 2 }]], right: [["MgO", { Mg: 1, O: 1 }]] },
  { id: "ammonia", name: "Making ammonia", left: [["N₂", { N: 2 }], ["H₂", { H: 2 }]], right: [["NH₃", { N: 1, H: 3 }]] },
  { id: "methane", name: "Burning stove gas", left: [["CH₄", { C: 1, H: 4 }], ["O₂", { O: 2 }]], right: [["CO₂", { C: 1, O: 2 }], ["H₂O", { H: 2, O: 1 }]] },
  { id: "rust", name: "Iron rusting", left: [["Fe", { Fe: 1 }], ["O₂", { O: 2 }]], right: [["Fe₂O₃", { Fe: 2, O: 3 }]] },
];
const BALANCE_MISSIONS = [
  "Balance 'Making water'.",
  "Balance 'Burning stove gas'.",
  "Balance three different reactions.",
];
export function BalanceLab() {
  const [k, setK] = useState(0);
  const [co, setCo] = useState({});
  const [won, setWon] = useState([]);
  const [done, mark, fresh] = useMissions("balance", 3);
  const rx = REACTIONS[k], parts = [...rx.left, ...rx.right];
  const c = (i) => co[`${rx.id}:${i}`] || 1;
  const count = (side, off) => { const t = {}; side.forEach(([, atoms], i) => { for (const [el, m] of Object.entries(atoms)) t[el] = (t[el] || 0) + m * c(i + off); }); return t; };
  const L = count(rx.left, 0), Rt = count(rx.right, rx.left.length);
  const els = Object.keys(L);
  const balanced = els.every((el) => L[el] === Rt[el]);
  useEffect(() => {
    if (!balanced) return;
    if (rx.id === "water") mark(0);
    if (rx.id === "methane") mark(1);
    setWon((w) => { const x = w.includes(rx.id) ? w : [...w, rx.id]; if (x.length >= 3) mark(2); return x; });
  }, [balanced, k]);
  const side = (list, off) => list.map(([f], i) => (
    <span key={i} className="lab-term">
      {i > 0 && <span className="eq">+</span>}
      <span className="lab-coef">
        <button type="button" aria-label={`more ${f}`} disabled={c(i + off) >= 6} onClick={() => setCo({ ...co, [`${rx.id}:${i + off}`]: c(i + off) + 1 })}>▲</button>
        <b className="num">{c(i + off)}</b>
        <button type="button" aria-label={`fewer ${f}`} disabled={c(i + off) <= 1} onClick={() => setCo({ ...co, [`${rx.id}:${i + off}`]: c(i + off) - 1 })}>▼</button>
      </span>
      <span className="lab-formula big">{f}</span>
    </span>
  ));
  return (
    <div className="lab lab-lime">
      <div className="lab-chips" role="tablist" aria-label="choose a reaction">
        {REACTIONS.map((r, i) => <button key={r.id} type="button" role="tab" aria-selected={i === k} className={i === k ? "on" : ""} onClick={() => setK(i)}>{won.includes(r.id) ? "✓ " : ""}{r.name}</button>)}
      </div>
      <div className="lab-equation">{side(rx.left, 0)}<span className="arrow">→</span>{side(rx.right, rx.left.length)}</div>
      <div className="lab-scale">
        {els.map((el) => (
          <div key={el} className={"row" + (L[el] === Rt[el] ? " ok" : "")}>
            <div className="dots left">{Array.from({ length: Math.min(L[el], 24) }, (_, i) => <i key={i} style={{ background: EL_COL[el] }} />)}</div>
            <div className="mid"><b className="num">{L[el]}</b> <span style={{ color: EL_COL[el] }}>{el}</span> <b className="num">{Rt[el]}</b><small>{L[el] === Rt[el] ? "same" : L[el] > Rt[el] ? "more before" : "more after"}</small></div>
            <div className="dots">{Array.from({ length: Math.min(Rt[el], 24) }, (_, i) => <i key={i} style={{ background: EL_COL[el] }} />)}</div>
          </div>
        ))}
      </div>
      <div className={"lab-verdict" + (balanced ? " good" : "")}>{balanced ? "Balanced. Every atom that went in comes out - only the partners changed." : "Not balanced yet. Change only the big numbers in front; the small numbers inside a formula never change."}</div>
      <Missions list={BALANCE_MISSIONS} done={done} fresh={fresh} />
    </div>
  );
}

/* ------------------------------------------------ 6. The decimal square ------------------------------------------------ */
const PLACE_MISSIONS = [
  "Make the first number bigger than 0.3 but smaller than 0.4.",
  "Make the first number LONGER (more digits) but SMALLER than the second.",
  "Make the first number exactly 1.25.",
];
function Digits({ d, set, tone }) {
  const names = ["ones", "tenths", "hundredths", "thousandths"];
  return (
    <div className={"lab-digits " + tone}>
      {d.map((v, i) => (
        <span key={i} className="col">
          <button type="button" aria-label={`${tone === "v" ? "first" : "second"} ${names[i]} up`} disabled={v >= (i === 0 ? 2 : 9)} onClick={() => set(d.map((x, j) => (j === i ? x + 1 : x)))}>▲</button>
          <b>{v}</b>
          <button type="button" aria-label={`${tone === "v" ? "first" : "second"} ${names[i]} down`} disabled={v <= 0} onClick={() => set(d.map((x, j) => (j === i ? x - 1 : x)))}>▼</button>
          <small>{names[i]}</small>
          {i === 0 && <em>.</em>}
        </span>
      ))}
    </div>
  );
}
function Square({ d, tone }) {
  const cells = d[1] * 10 + d[2];
  return (
    <div className="lab-sqwrap">
      {Array.from({ length: d[0] }, (_, i) => <div key={i} className={"lab-sq whole " + tone} title="one whole" />)}
      <div className={"lab-sq " + tone} role="img" aria-label={`${d[1]} tenths, ${d[2]} hundredths, ${d[3]} thousandths`}>
        {Array.from({ length: 100 }, (_, i) => { const col = Math.floor(i / 10), row = i % 10, idx = col * 10 + row; return <span key={i} style={{ gridColumn: col + 1, gridRow: row + 1 }} className={idx < cells ? "f" : ""}>{idx === cells && d[3] > 0 ? <i style={{ height: `${d[3] * 10}%` }} /> : null}</span>; })}
      </div>
    </div>
  );
}
export function PlaceLab() {
  const [a, setA] = useState([0, 5, 0, 0]), [b, setB] = useState([0, 4, 5, 0]);
  const [done, mark, fresh] = useMissions("place", 3);
  const val = (d) => d[0] * 1000 + d[1] * 100 + d[2] * 10 + d[3];
  const show = (d) => { const s = `${d[1]}${d[2]}${d[3]}`.replace(/0+$/, ""); return `${d[0]}${s ? "." + s : ""}`; };
  const len = (d) => `${d[1]}${d[2]}${d[3]}`.replace(/0+$/, "").length;
  const va = val(a), vb = val(b);
  useEffect(() => {
    if (va > 300 && va < 400) mark(0);
    if (len(a) > len(b) && va < vb) mark(1);
    if (va === 1250) mark(2);
  }, [va, vb]);
  return (
    <div className="lab lab-cyan">
      <div className="lab-grid">
        <div><Digits d={a} set={setA} tone="v" /><Square d={a} tone="v" /></div>
        <div><Digits d={b} set={setB} tone="a" /><Square d={b} tone="a" /></div>
      </div>
      <div className="lab-compare"><b className="v">{show(a)}</b><span>{va === vb ? "=" : va > vb ? ">" : "<"}</span><b className="a">{show(b)}</b></div>
      <div className="lab-note">A full column is one <b>tenth</b>. One small square is one <b>hundredth</b>. Ten slices of a small square are ten <b>thousandths</b>. {va === vb ? "The same amount is coloured." : <>Look at the colour, not at how long the number is: <b>{va > vb ? "the first" : "the second"}</b> has more coloured.</>}</div>
      <Missions list={PLACE_MISSIONS} done={done} fresh={fresh} />
    </div>
  );
}

/* ------------------------------------------------ frames ------------------------------------------------ */
const PARTS = { loop: LoopLab, fraction: FractionLab, place: PlaceLab, molecule: MoleculeLab, atom: AtomLab, balance: BalanceLab };

/** One lab inside a lesson step (modules.json: "lab": "loop"). Folded shut so the chat stays in view; one tap opens it. */
export function StepLab({ id }) {
  const meta = LABS[id], Part = PARTS[id];
  if (!meta || !Part) return null;
  return (
    <details className={"steplab lab-" + meta.color}>
      <summary><span className="ic" aria-hidden="true">{meta.icon}</span> <b>Lab: {meta.title}</b> <span className="soft small">- try it with your own hands. Guess first, then do.</span> <span className="go">Open the lab ▸</span></summary>
      <Part />
    </details>
  );
}

/** The Lab page: every lab, free to play with at any time. */
export default function LabRoom() {
  const ids = Object.keys(LABS);
  const [id, setId] = useState(ids[0]);
  useEffect(() => { const h = window.location.hash.slice(1); if (LABS[h]) setId(h); }, []);
  const Part = PARTS[id], meta = LABS[id];
  return (
    <>
      <div className="lab-tabs" role="tablist" aria-label="labs">
        {ids.map((x) => (
          <button key={x} type="button" role="tab" aria-selected={x === id} className={"lab-tab lab-" + LABS[x].color + (x === id ? " on" : "")} onClick={() => { setId(x); try { window.history.replaceState(null, "", "#" + x); } catch { /* fine */ } }}>
            <span className="ic" aria-hidden="true">{LABS[x].icon}</span>
            <span><b>{LABS[x].title}</b><span className="small soft">{LABS[x].subject}</span></span>
          </button>
        ))}
      </div>
      <p className="soft" style={{ margin: "4px 0 12px" }}>{meta.blurb}</p>
      <Part key={id} />
    </>
  );
}
