import { NextResponse } from "next/server";
import { isStudent } from "../../../lib/auth";
import { q } from "../../../lib/db";
import { sameOrigin, safeError } from "../../../lib/guard";
import { LABS } from "../../../lib/labs";

export const runtime = "nodejs";

/* The Lab (29 Nov 2026). GET -> the missions she has done (so the laptop and the iPad show the same ticks).
   POST { lab, mission } -> one mission done. The first time counts; nothing is ever taken away. Abid sees the list on
   /guardian. No model call, no XP: the lab is for understanding, not for points. */
export async function GET() {
  try {
    if (!(await isStudent())) return NextResponse.json({ error: "not signed in" }, { status: 401 });
    const rows = await q("SELECT lab, mission FROM lab_missions");
    const done = {}; for (const r of rows) (done[r.lab] ||= []).push(Number(r.mission));
    return NextResponse.json({ done });
  } catch (e) { return NextResponse.json(safeError(e, "lab"), { status: 500 }); }
}

export async function POST(req) {
  try {
    if (!(await isStudent())) return NextResponse.json({ error: "not signed in" }, { status: 401 });
    if (!sameOrigin(req)) return NextResponse.json({ error: "forbidden" }, { status: 403 });
    let b; try { b = await req.json(); } catch { return NextResponse.json({ error: "bad request" }, { status: 400 }); }
    const lab = String(b.lab || ""), mission = Number(b.mission);
    if (!LABS[lab] || !Number.isInteger(mission) || mission < 0 || mission > 2) return NextResponse.json({ error: "bad request" }, { status: 400 });
    await q("INSERT INTO lab_missions (lab, mission) VALUES ($1,$2) ON CONFLICT (lab, mission) DO NOTHING", [lab, mission]);
    return NextResponse.json({ ok: true });
  } catch (e) { return NextResponse.json(safeError(e, "lab"), { status: 500 }); }
}
