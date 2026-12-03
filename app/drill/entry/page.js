/* /drill/entry (3 Dec 2026, Abid's instance only): timed slip-entry practice. Faiza's instance answers 404. */
import { redirect, notFound } from "next/navigation";
import { isStudent } from "../../../lib/auth";
import { isAdult } from "../../../lib/student";
import { minutesToday } from "../../../lib/curriculum";
import Shell from "../../../components/Shell";
import EntryDrill from "../../../components/EntryDrill";

export const dynamic = "force-dynamic";

export default async function Entry() {
  if (!isAdult()) notFound();
  if (!(await isStudent())) redirect("/");
  const mins = await minutesToday().catch(() => 0);
  return (
    <Shell active="/drill" rw={null} mins={mins} cap={null}>
      <main className="wrap"><EntryDrill /></main>
    </Shell>
  );
}
