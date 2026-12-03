"use client";
/* Slip-entry drill (3 Dec 2026, Abid's instance): timed data entry from made-up T4-style slips. Read the slip on the
   left, type each box into the form on the right - Tab moves on, Enter on the last box (or Ctrl+Enter anywhere)
   submits - and every field is checked. Measures keystrokes per hour (KPH) and field accuracy, the two numbers
   data-entry work is judged on. Amounts are typed without $ (commas are fine); an empty box stays empty. */
import { useEffect, useRef, useState } from "react";
import { BOXES, SLIP_LAYOUT, genSlip, fmt, checkSlip } from "../lib/entry";

const LEN = [["3", 180000], ["5", 300000], ["10", 600000]];
const clock = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
const label = Object.fromEntries(BOXES);

export default function EntryDrill() {
  const [screen, setScreen] = useState("menu");
  const [ms, setMs] = useState(300000);
  const [slip, setSlip] = useState(null);
  const [typed, setTyped] = useState({});
  const [done, setDone] = useState([]);   // [{ slip, rows }]
  const [last, setLast] = useState(null);
  const [end, setEnd] = useState(0);
  const [now, setNow] = useState(0);
  const [saveMsg, setSaveMsg] = useState("");
  const startedAt = useRef(0);
  const first = useRef(null);
  const over = useRef(false);

  const nextSlip = () => { setSlip(genSlip()); setTyped({}); setTimeout(() => first.current?.focus(), 0); };
  const begin = (len) => { setMs(len); setDone([]); setLast(null); setSaveMsg(""); over.current = false; startedAt.current = Date.now(); setEnd(Date.now() + len); setNow(Date.now()); setScreen("run"); nextSlip(); };

  const stats = (list) => {
    const rows = list.flatMap((d) => d.rows);
    const keystrokes = rows.reduce((a, r) => a + r.raw.replace(/\s/g, "").length, 0) + rows.length; // characters + one Tab/Enter per field
    const correct = rows.filter((r) => r.ok).length;
    const seconds = Math.max(1, Math.round((Math.min(Date.now(), end || Date.now()) - startedAt.current) / 1000));
    return { slips: list.length, fields: rows.length, correct, keystrokes, seconds, kph: Math.round((keystrokes / seconds) * 3600), acc: rows.length ? Math.round((correct / rows.length) * 1000) / 10 : 0 };
  };

  const finish = (list = done) => {
    if (over.current) return;
    over.current = true;
    setScreen("final");
    const s = stats(list);
    if (!s.slips) return;
    fetch("/api/drill", { method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ mode: "entry", entry: { slips: s.slips, fields: s.fields, correct: s.correct, keystrokes: s.keystrokes, seconds: s.seconds } }) })
      .then((r) => r.json()).then((j) => setSaveMsg(j.ok ? "Saved to your history." : "Could not save this run.")).catch(() => setSaveMsg("Could not save this run."));
  };

  const submit = () => {
    if (!slip || screen !== "run") return;
    const rows = checkSlip(slip, typed);
    const list = [...done, { slip, rows }];
    setDone(list); setLast(rows);
    if (Date.now() >= end) finish(list); else nextSlip();
  };

  useEffect(() => {
    if (screen !== "run") return;
    const t = setInterval(() => { const n = Date.now(); setNow(n); if (n >= end) { clearInterval(t); finish(); } }, 250);
    return () => clearInterval(t);
  });

  const onKey = (e, k) => {
    if (e.key === "Enter" && (e.ctrlKey || k === BOXES.length - 1)) { e.preventDefault(); submit(); }
    else if (e.key === "Enter") { e.preventDefault(); e.currentTarget.form?.elements[k + 1]?.focus(); }
  };

  if (screen === "menu") return (
    <section className="card lit rise" style={{ marginTop: 20 }}>
      <div className="eyebrow">practice · slip entry</div>
      <h2 style={{ marginTop: 6 }}>Slip-entry drill</h2>
      <p className="soft">Read a made-up T4-style slip and type its boxes into a form, like processing data entry. <kbd>Tab</kbd> or <kbd>Enter</kbd> moves to the next box; <kbd>Enter</kbd> on the last box (or <kbd>Ctrl</kbd>+<kbd>Enter</kbd>) submits. Type amounts without $ - commas are optional. An empty box on the slip stays empty. Eyes on the slip, fingers on the number pad.</p>
      <p className="small soft">Judged like the job: keystrokes per hour (KPH) and accuracy. Accuracy first - a first target of 98%+, then speed. The amounts are invented, not real rates or people.</p>
      {LEN.map(([m, len]) => <span key={m}><button className={`btn ${m === "5" ? "primary" : ""}`} onClick={() => begin(len)}>{m} minutes</button>{" "}</span>)}
      <p className="small" style={{ marginTop: 10 }}><a href="/drill">← TCCT drill</a></p>
    </section>
  );

  if (screen === "run") {
    const left = end - now, s = stats(done);
    return (
      <section className="card rise" style={{ marginTop: 20 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
          <div className="eyebrow">slip {done.length + 1} · {s.fields ? `${s.acc}% right so far` : "go"}</div>
          <div className="mono" style={{ fontSize: 22, color: left < 30000 ? "var(--amber)" : "var(--ink)" }}>{clock(left)}</div>
        </div>
        {last && <div className="small" style={{ marginTop: 6, color: last.every((r) => r.ok) ? "var(--lime)" : "var(--amber)" }}>
          Last slip: {last.filter((r) => r.ok).length}/{last.length}{last.some((r) => !r.ok) ? ` · wrong: ${last.filter((r) => !r.ok).map((r) => `box ${r.box}`).join(", ")}` : " ✓"}
        </div>}
        <div style={{ display: "flex", gap: 20, marginTop: 14, flexWrap: "wrap" }}>
          <div style={{ flex: "1 1 300px", border: "1px solid var(--line-2)", borderRadius: 10, padding: 14, background: "var(--panel-2)" }}>
            <div className="small soft">STATEMENT OF REMUNERATION PAID (practice - made up) · year {slip.year}</div>
            <div style={{ fontWeight: 700, margin: "4px 0 10px" }}>{slip.employer}</div>
            <div style={{ display: "flex", gap: 18 }}>
              {SLIP_LAYOUT.map((col, c) => (
                <div key={c} style={{ flex: 1 }}>
                  {col.map((b) => (
                    <div key={b} style={{ borderTop: "1px solid var(--line)", padding: "5px 0" }}>
                      <div className="small soft" style={{ fontSize: 11 }}>{b} · {label[b]}</div>
                      <div className="mono" style={{ fontSize: 18, minHeight: 24 }}>{fmt(slip.values[b])}</div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
          <form style={{ flex: "1 1 260px" }} onSubmit={(e) => { e.preventDefault(); submit(); }} autoComplete="off">
            {BOXES.map(([b, name], k) => (
              <label key={b} style={{ display: "flex", alignItems: "center", gap: 10, padding: "3px 0" }}>
                <span className="mono small" style={{ width: 26 }}>{b}</span>
                <span className="small soft" style={{ flex: 1 }}>{name}</span>
                <input ref={k === 0 ? first : null} className="mono" inputMode="decimal" value={typed[b] || ""} onKeyDown={(e) => onKey(e, k)}
                  onChange={(e) => setTyped({ ...typed, [b]: e.target.value })} style={{ width: 120, textAlign: "right", fontSize: 16, padding: "4px 8px" }} />
              </label>
            ))}
            <button className="btn primary" type="submit" style={{ marginTop: 8 }}>Submit slip <kbd>Enter</kbd></button>{" "}
            <button className="btn quiet" type="button" onClick={() => finish()}>Stop</button>
          </form>
        </div>
      </section>
    );
  }

  const s = stats(done);
  const wrong = done.flatMap((d, i) => d.rows.filter((r) => !r.ok).map((r) => ({ ...r, n: i + 1 })));
  return (
    <section className="card lit rise" style={{ marginTop: 20 }}>
      <div className="eyebrow">done · {saveMsg}</div>
      <h2 style={{ marginTop: 6 }}>{s.kph.toLocaleString("en-CA")} KPH · {s.acc}% accurate</h2>
      <p className="small soft">{s.slips} slips · {s.fields} boxes · {s.correct} right · {s.keystrokes} keystrokes in {clock(s.seconds * 1000)}. A first target: 8,000 KPH at 98%+, then beat your own last week.</p>
      {wrong.length > 0 && (
        <details open={wrong.length <= 8}><summary className="small">Wrong boxes ({wrong.length})</summary>
          {wrong.slice(0, 40).map((r, k) => (
            <div key={k} className="small mono" style={{ padding: "3px 0", borderTop: "1px solid var(--line)" }}>
              slip {r.n} · box {r.box}: typed "{r.raw}" · slip says "{fmt(r.want) || "(empty)"}"
            </div>
          ))}
        </details>
      )}
      <div style={{ marginTop: 10 }}><button className="btn primary" onClick={() => setScreen("menu")}>Again</button>{" "}<a className="btn quiet" href="/drill">TCCT drill</a></div>
    </section>
  );
}
