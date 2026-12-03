import { redirect } from "next/navigation";
import { isStudent } from "../../lib/auth";
import { computeRewards } from "../../lib/rewards";
import { minutesToday } from "../../lib/curriculum";
import { dailyCap } from "../../lib/calendar";
import { isAdult } from "../../lib/student";
import Shell from "../../components/Shell";
import LabRoom from "../../components/Labs";

export const dynamic = "force-dynamic";

/** The Lab (29 Nov 2026): models she can change with her own hands - see lib/labs.js. Free play, no score, no timer. */
export default async function LabPage() {
  if (!(await isStudent()) || isAdult()) redirect("/");
  const [rw, mins] = await Promise.all([computeRewards().catch(() => null), minutesToday()]);
  return (
    <Shell active="/lab" rw={rw} mins={mins} cap={dailyCap()}>
      <main className="wrap">
        <div className="eyebrow">the lab · see it, change it, explain it</div>
        <h1 style={{ marginTop: 4 }}>The Lab</h1>
        <LabRoom />
      </main>
    </Shell>
  );
}
