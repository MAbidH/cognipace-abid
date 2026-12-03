/* /drill (3 Dec 2026, Abid's instance only): timed practice for CRA's Tax Centre Clerical Test, Version C2.
   Faiza's instance answers 404 - this page is his. */
import { redirect, notFound } from "next/navigation";
import { isStudent } from "../../lib/auth";
import { isAdult } from "../../lib/student";
import { minutesToday } from "../../lib/curriculum";
import Shell from "../../components/Shell";
import TcctDrill from "../../components/TcctDrill";

export const dynamic = "force-dynamic";

export default async function Drill() {
  if (!isAdult()) notFound();
  if (!(await isStudent())) redirect("/");
  const mins = await minutesToday().catch(() => 0);
  return (
    <Shell active="/drill" rw={null} mins={mins} cap={null}>
      <main className="wrap narrow"><TcctDrill /></main>
    </Shell>
  );
}
