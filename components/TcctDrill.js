"use client";
/* The TCCT drill (3 Dec 2026, Abid's instance): timed practice for CRA's Tax Centre Clerical Test, Version C2.
   Real counts and time limits per subtest, fresh made-up questions every run (lib/tcct.js), keyboard-first (keys 1-5
   answer and move on, Backspace goes back), a review of every miss with the reason, and a history saved on the server
   (/api/drill) so the Dell and the PC show the same scores. No penalty for wrong answers - so never leave one blank. */
import { useEffect, useMemo, useRef, useState } from "react";
import { SUBTESTS, TOTAL_QUESTIONS, CODING_SETS, buildRun } from "../lib/tcct";

const pad = (n) => String(n).padStart(2, "0");
const clock = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${pad(s % 60)}`; };
// Suggested goals for practice - NOT official pass marks (CRA does not publish one; it reports a score out of 83).
const GOAL = { 1: 40, 2: 13, 3: 7, 4: 16, 5: 130, 6: 16 };

function Rules({ setId }) {
  const set = CODING_SETS.find((s) => s.id === setId) || CODING_SETS[0];
  return (
    <div className="card" style={{ padding: "10px 14px", marginBottom: 10 }}>
      <div className="eyebrow">the forms · take the year as 2026; everyone has had their birthday</div>
      {set.rules.map(([k, text]) => <div key={k} className="small" style={{ marginTop: 4 }}><b>Form {k}:</b> {text}</div>)}
    </div>
  );
}

function Question({ q }) {
  const big = { fontFamily: "var(--mono)", fontSize: 26, letterSpacing: "0.08em" };
  if (q.sub === 1) return (
    <table style={{ ...big, fontSize: 22, borderSpacing: "28px 6px", marginLeft: -28 }}><tbody>
      {q.pairs.map(([a, b], i) => <tr key={i}><td className="soft" style={{ fontSize: 13 }}>{i + 1}</td><td>{a}</td><td>{b}</td></tr>)}
    </tbody></table>
  );
  if (q.sub === 2) return <div style={big}>{q.text}</div>;
  if (q.sub === 3) return (<><Rules setId={q.set} /><p style={{ fontSize: 17, lineHeight: 1.5 }}>{q.text}</p></>);
  if (q.sub === 4) {
    const row = (r) => [`${r.title} ${r.first} ${r.last}`, r.city, r.salary];
    return (
      <table style={{ fontFamily: "var(--mono)", fontSize: 17, borderSpacing: "18px 8px", marginLeft: -18 }}>
        <thead><tr className="small soft"><td /><td>name</td><td>city</td><td>monthly salary</td></tr></thead>
        <tbody>
          <tr><td className="small soft">ORIGINAL</td>{row(q.orig).map((c, i) => <td key={i}>{c}</td>)}</tr>
          <tr><td className="small soft">TO BE CHECKED</td>{row(q.check).map((c, i) => <td key={i}>{c}</td>)}</tr>
        </tbody>
      </table>
    );
  }
  if (q.sub === 5) return <div style={{ ...big, fontSize: 32 }}>{q.a}<span style={{ display: "inline-block", width: 60 }} />{q.b}</div>;
  return (
    <div style={{ ...big, display: "flex", gap: 22 }}>
      {q.nums.map((x, i) => <div key={i} style={{ textAlign: "center", opacity: i === 5 ? 0.6 : 1 }}>{x}<div className="small soft" style={{ fontSize: 12 }}>{i === 5 ? "always right" : i + 1}</div></div>)}
    </div>
  );
}

export default function TcctDrill() {
  const [screen, setScreen] = useState("menu"); // menu | intro | run | sub | final
  const [plan, setPlan] = useState([]);          // [{ sub, count, ms }]
  const [mode, setMode] = useState("");
  const [part, setPart] = useState(0);
  const [qs, setQs] = useState([]);
  const [ans, setAns] = useState([]);
  const [i, setI] = useState(0);
  const [end, setEnd] = useState(0);
  const [now, setNow] = useState(0);
  const [results, setResults] = useState([]);    // [{ sub, correct, answered, total, seconds, misses }]
  const [history, setHistory] = useState([]);
  const [saveMsg, setSaveMsg] = useState("");
  const started = useRef(0);
  const finished = useRef(false);

  const loadHistory = () => fetch("/api/drill").then((r) => r.json()).then((j) => setHistory(j.history || [])).catch(() => {});
  useEffect(() => { loadHistory(); }, []);

  const start = (m, p) => { setMode(m); setPlan(p); setPart(0); setResults([]); setSaveMsg(""); setScreen("intro"); };
  const fullTest = () => start("full", SUBTESTS.map((s) => ({ sub: s.id, count: s.count, ms: s.minutes * 60000 })));
  const oneSub = (s) => start(`subtest ${s.id}`, [{ sub: s.id, count: s.count, ms: s.minutes * 60000 }]);
  const sprint = (s) => start(`sprint ${s.id}`, [{ sub: s.id, count: Math.max(3, Math.round((s.count * 3) / s.minutes)), ms: 180000 }]);

  const begin = () => {
    const p = plan[part];
    setQs(buildRun(p.sub, p.count)); setAns(Array(p.count).fill(0)); setI(0);
    started.current = Date.now(); finished.current = false; setEnd(Date.now() + p.ms); setNow(Date.now()); setScreen("run");
  };

  const finishPart = (answers = ans) => {
    if (finished.current) return;
    finished.current = true;
    const p = plan[part];
    const correct = qs.filter((q, k) => answers[k] === q.answer).length;
    const answered = answers.filter(Boolean).length;
    const misses = qs.map((q, k) => ({ q, given: answers[k] })).filter((x) => x.given !== x.q.answer);
    const r = { sub: p.sub, correct, answered, total: p.count, seconds: Math.round((Date.now() - started.current) / 1000), misses };
    const all = [...results, r];
    setResults(all);
    if (part + 1 < plan.length) setScreen("sub");
    else {
      setScreen("final");
      fetch("/api/drill", { method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ mode, results: all.map(({ sub, correct, answered, total, seconds }) => ({ sub, correct, answered, total, seconds })) }) })
        .then((x) => x.json()).then((j) => { setSaveMsg(j.ok ? "Saved to your history." : "Could not save this run."); loadHistory(); })
        .catch(() => setSaveMsg("Could not save this run."));
    }
  };

  // The clock: ends the subtest at zero, like the real test.
  useEffect(() => {
    if (screen !== "run") return;
    const t = setInterval(() => { const n = Date.now(); setNow(n); if (n >= end) { clearInterval(t); finishPart(); } }, 250);
    return () => clearInterval(t);
  });

  const answer = (c) => {
    const q = qs[i]; if (!q || c < 1 || c > q.choices.length) return;
    const a = [...ans]; a[i] = c; setAns(a);
    if (i + 1 < qs.length) return setI(i + 1);
    const blank = a.findIndex((x) => !x);
    if (blank >= 0) setI(blank); else finishPart(a);
  };

  useEffect(() => {
    const onKey = (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (screen === "run") {
        if (/^[1-5]$/.test(e.key)) { e.preventDefault(); answer(Number(e.key)); }
        else if (e.key === "Backspace" || e.key === "ArrowLeft") { e.preventDefault(); setI((x) => Math.max(0, x - 1)); }
        else if (e.key === "ArrowRight") { e.preventDefault(); setI((x) => Math.min(qs.length - 1, x + 1)); }
      } else if (e.key === "Enter" && (screen === "intro" || screen === "sub")) {
        e.preventDefault();
        if (screen === "sub") { setPart((x) => x + 1); setScreen("intro"); } else begin();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const meta = (id) => SUBTESTS.find((s) => s.id === id);
  const raw = results.reduce((a, r) => a + r.correct, 0);
  const totalAsked = results.reduce((a, r) => a + r.total, 0);
  const best = useMemo(() => {
    const b = {};
    for (const h of history) for (const r of h.results || []) if (r.total === meta(r.sub)?.count) b[r.sub] = Math.max(b[r.sub] || 0, r.correct);
    return b;
  }, [history]);

  /* ---------- screens ---------- */
  if (screen === "menu") return (
    <>
      <section className="card lit rise" style={{ marginTop: 20 }}>
        <div className="eyebrow">practice · tax centre clerical test, version C2</div>
        <h2 style={{ marginTop: 6 }}>TCCT drill</h2>
        <p className="soft">Six subtests, {TOTAL_QUESTIONS} questions, 60 minutes, the real limits. Fresh questions every run. Keys <kbd>1</kbd>–<kbd>5</kbd> answer and move on; <kbd>Backspace</kbd> goes back. No penalty for wrong answers - never leave one blank.</p>
        <button className="btn primary" onClick={fullTest}>Full test (60 min)</button>{" "}
        <a className="btn" href="/drill/entry">Slip-entry drill</a>
      </section>
      <section className="card rise" style={{ marginTop: 16 }}>
        <div className="eyebrow">one subtest at a time</div>
        {SUBTESTS.map((s) => (
          <div key={s.id} style={{ display: "flex", gap: 10, alignItems: "center", padding: "9px 0", borderTop: "1px solid var(--line)", flexWrap: "wrap" }}>
            <div style={{ flex: 1, minWidth: 220 }}>
              <div style={{ fontWeight: 600 }}>{s.id}. {s.name}</div>
              <div className="small soft">{s.count} questions · {s.minutes} min · goal {GOAL[s.id]}{best[s.id] != null ? ` · your best ${best[s.id]}` : ""}</div>
            </div>
            <button className="btn quiet" onClick={() => sprint(s)}>3-min sprint</button>
            <button className="btn" onClick={() => oneSub(s)}>Real ({s.minutes} min)</button>
          </div>
        ))}
        <p className="small soft" style={{ marginTop: 8 }}>Goals are my suggestion for a strong result, not an official pass mark. CRA reports a score out of 83 and does not publish how answers convert to it - track your raw score and accuracy.</p>
      </section>
      {history.length > 0 && (
        <section className="card rise" style={{ marginTop: 16 }}>
          <div className="eyebrow">your last runs</div>
          <table className="small" style={{ width: "100%", borderSpacing: "0 4px", marginTop: 6 }}><tbody>
            {history.slice(0, 12).map((h, k) => (
              <tr key={k}><td className="soft">{h.at}</td><td>{h.mode}</td>
                <td className="mono">{h.entry ? `${Math.round((h.entry.keystrokes / h.entry.seconds) * 3600).toLocaleString("en-CA")} KPH · ${Math.round((h.entry.correct / h.entry.fields) * 1000) / 10}% · ${h.entry.slips} slips`
                  : (h.results || []).map((r) => `S${r.sub} ${r.correct}/${r.total}`).join(" · ")}</td></tr>
            ))}
          </tbody></table>
        </section>
      )}
    </>
  );

  if (screen === "intro") {
    const p = plan[part], s = meta(p.sub);
    return (
      <section className="card lit rise" style={{ marginTop: 20 }}>
        <div className="eyebrow">{mode === "full" ? `subtest ${part + 1} of ${plan.length}` : mode}</div>
        <h2 style={{ marginTop: 6 }}>{s.id}. {s.name}</h2>
        <p>{s.how}</p>
        <p className="small soft">{p.count} questions · {clock(p.ms)} · keys 1–{s.n}{s.id === 5 ? " (1 = same, 2 = different)" : ""} · about {Math.round(p.ms / 1000 / p.count)} seconds a question</p>
        <button className="btn primary" onClick={begin}>Start <kbd>Enter</kbd></button>
      </section>
    );
  }

  if (screen === "run") {
    const q = qs[i], left = end - now, p = plan[part];
    const done = ans.filter(Boolean).length;
    return (
      <section className="card rise" style={{ marginTop: 20 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
          <div className="eyebrow">{meta(p.sub).name} · question {i + 1} of {qs.length} · answered {done}</div>
          <div className="mono" style={{ fontSize: 22, color: left < 60000 ? "var(--amber)" : "var(--ink)" }}>{clock(left)}</div>
        </div>
        <div style={{ margin: "18px 0" }}><Question q={q} /></div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {q.choices.map((c, k) => (
            <button key={k} className={`btn ${ans[i] === k + 1 ? "primary" : ""}`} onClick={() => answer(k + 1)}><kbd>{k + 1}</kbd> {c}</button>
          ))}
        </div>
        <div className="small soft" style={{ marginTop: 12 }}>
          <button className="btn quiet" onClick={() => setI(Math.max(0, i - 1))}>← back</button>{" "}
          <button className="btn quiet" onClick={() => finishPart()}>End this subtest</button>
        </div>
      </section>
    );
  }

  const Summary = ({ r }) => {
    const s = meta(r.sub), acc = r.answered ? Math.round((r.correct / r.answered) * 100) : 0;
    return (
      <tr><td>{s.id}. {s.name}</td><td className="mono">{r.correct}/{r.total}</td><td className="mono">{r.answered} answered</td>
        <td className="mono">{acc}% right</td><td className="mono">{r.total === s.count ? `goal ${GOAL[s.id]}` : "sprint"}</td></tr>
    );
  };
  const Review = ({ list }) => list.length === 0 ? <p className="small">No misses. Clean.</p> : (
    <div>
      {list.slice(0, 40).map(({ q, given }, k) => (
        <div key={k} style={{ padding: "8px 0", borderTop: "1px solid var(--line)" }}>
          <div className="small soft">{given ? `you said ${given} (${q.choices[given - 1]}) · right: ${q.answer} (${q.choices[q.answer - 1]})` : `blank · right: ${q.answer} (${q.choices[q.answer - 1]})`}</div>
          <div className="small mono" style={{ marginTop: 2 }}>
            {q.sub === 1 && q.pairs.map(([a, b]) => `${a}/${b}`).join("  ")}
            {q.sub === 2 && q.text}
            {q.sub === 3 && q.text}
            {q.sub === 4 && `${q.orig.title} ${q.orig.first} ${q.orig.last}, ${q.orig.city}, ${q.orig.salary}  ↔  ${q.check.title} ${q.check.first} ${q.check.last}, ${q.check.city}, ${q.check.salary}`}
            {q.sub === 5 && `${q.a} / ${q.b}`}
            {q.sub === 6 && q.nums.join(" ")}
          </div>
          <div className="small">{q.explain}</div>
        </div>
      ))}
      {list.length > 40 && <p className="small soft">…and {list.length - 40} more.</p>}
    </div>
  );

  if (screen === "sub") {
    const r = results[results.length - 1];
    return (
      <section className="card rise" style={{ marginTop: 20 }}>
        <div className="eyebrow">subtest done</div>
        <table className="small" style={{ width: "100%", marginTop: 8 }}><tbody><Summary r={r} /></tbody></table>
        {r.answered < r.total && <p className="small" style={{ color: "var(--amber)" }}>{r.total - r.answered} left blank. Wrong answers cost nothing - in the last 30 seconds, answer everything that is left.</p>}
        <button className="btn primary" onClick={() => { setPart(part + 1); setScreen("intro"); }}>Next subtest <kbd>Enter</kbd></button>
        <details style={{ marginTop: 14 }}><summary className="small">Review misses ({r.misses.length})</summary><Review list={r.misses} /></details>
      </section>
    );
  }

  return (
    <section className="card lit rise" style={{ marginTop: 20 }}>
      <div className="eyebrow">{mode === "full" ? "full test done" : "done"} · {saveMsg}</div>
      <h2 style={{ marginTop: 6 }}>{raw} / {totalAsked} right</h2>
      <table className="small" style={{ width: "100%", marginTop: 8, borderSpacing: "0 6px" }}><tbody>{results.map((r, k) => <Summary key={k} r={r} />)}</tbody></table>
      <div style={{ marginTop: 10 }}>
        <button className="btn primary" onClick={() => setScreen("menu")}>Back to the drill menu</button>
      </div>
      {results.map((r, k) => (
        <details key={k} style={{ marginTop: 12 }}><summary className="small">Review misses · {meta(r.sub).name} ({r.misses.length})</summary><Review list={r.misses} /></details>
      ))}
    </section>
  );
}
