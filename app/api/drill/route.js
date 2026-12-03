/* TCCT and slip-entry drill history (3 Dec 2026, Abid's instance only). POST saves one run's scores; GET returns the last runs, so the
   Dell and the PC show the same history. Scores only - no answers, nothing personal. Faiza's instance answers 404. */
import { NextResponse } from "next/server";
import { isStudent } from "../../../lib/auth";
import { q } from "../../../lib/db";
import { sameOrigin, safeError } from "../../../lib/guard";
import { isAdult } from "../../../lib/student";
import { SUBTESTS } from "../../../lib/tcct";

export const runtime = "nodejs";
const PREFIX = "TCCT ";
const int = (x, lo, hi) => { const n = Math.round(Number(x)); return Number.isFinite(n) && n >= lo && n <= hi ? n : null; };

export async function GET() {
  try {
    if (!isAdult()) return NextResponse.json({ error: "not available" }, { status: 404 });
    if (!(await isStudent())) return NextResponse.json({ error: "not signed in" }, { status: 401 });
    const rows = await q("SELECT body, created_at FROM notes WHERE author='student' AND body LIKE 'TCCT {%' ORDER BY id DESC LIMIT 30");
    const history = rows.map((r) => {
      try { return { ...JSON.parse(String(r.body).slice(PREFIX.length)), at: new Date(r.created_at).toLocaleDateString("en-CA", { timeZone: "America/St_Johns" }) }; }
      catch { return null; }
    }).filter(Boolean);
    return NextResponse.json({ history });
  } catch (e) { return safeError(e); }
}

export async function POST(req) {
  try {
    if (!isAdult()) return NextResponse.json({ error: "not available" }, { status: 404 });
    if (!sameOrigin(req)) return NextResponse.json({ error: "bad origin" }, { status: 403 });
    if (!(await isStudent())) return NextResponse.json({ error: "not signed in" }, { status: 401 });
    const b = await req.json().catch(() => ({}));
    // Slip-entry runs (/drill/entry): counts only.
    if (b?.mode === "entry") {
      const e = b.entry || {};
      const fields = int(e.fields, 1, 20000), correct = int(e.correct, 0, fields ?? 0), keystrokes = int(e.keystrokes, 0, 500000), slips = int(e.slips, 1, 2000), seconds = int(e.seconds, 1, 3600);
      if ([fields, correct, keystrokes, slips, seconds].includes(null)) return NextResponse.json({ error: "bad run" }, { status: 400 });
      await q("INSERT INTO notes (author, body) VALUES ('student', $1)", [PREFIX + JSON.stringify({ mode: "entry", entry: { slips, fields, correct, keystrokes, seconds } })]);
      return NextResponse.json({ ok: true });
    }
    const mode = /^(full|subtest [1-6]|sprint [1-6])$/.test(String(b?.mode || "")) ? b.mode : null;
    if (!mode || !Array.isArray(b.results) || !b.results.length || b.results.length > 6) return NextResponse.json({ error: "bad run" }, { status: 400 });
    const results = [];
    for (const r of b.results) {
      const sub = int(r?.sub, 1, 6), max = SUBTESTS.find((s) => s.id === sub)?.count;
      const total = int(r?.total, 1, max || 0), correct = int(r?.correct, 0, total ?? 0), answered = int(r?.answered, 0, total ?? 0), seconds = int(r?.seconds, 0, 3600);
      if ([sub, total, correct, answered, seconds].includes(null)) return NextResponse.json({ error: "bad run" }, { status: 400 });
      results.push({ sub, correct, answered, total, seconds });
    }
    await q("INSERT INTO notes (author, body) VALUES ('student', $1)", [PREFIX + JSON.stringify({ mode, results })]);
    return NextResponse.json({ ok: true });
  } catch (e) { return safeError(e); }
}
