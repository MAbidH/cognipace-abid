/* Slip-entry practice (3 Dec 2026, Abid's instance). Made-up slips in the shape of a T4 (employer, year and the key
   boxes 14, 16, 18, 22, 24, 26, 44, 46, 52) for timed data entry: read the slip, type each box into a screen-style form
   with Tab and the number pad, get every field checked. The amounts are invented - not real rates, not real people. */

export const BOXES = [
  ["14", "Employment income"], ["16", "Employee's CPP contributions"], ["18", "Employee's EI premiums"],
  ["22", "Income tax deducted"], ["24", "EI insurable earnings"], ["26", "CPP pensionable earnings"],
  ["44", "Union dues"], ["46", "Charitable donations"], ["52", "Pension adjustment"],
];
// Where each box sits on the made-up slip (two columns, like a real slip): the eyes must hop, as at work.
export const SLIP_LAYOUT = [["14", "16", "18", "44"], ["22", "24", "26", "46", "52"]];

const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const EMPLOYERS = ["Harbourview Seafoods Ltd.", "Avalon Home Hardware", "Signal Hill Dental Clinic", "Northern Lights Bakery Inc.", "Gander Freight Services", "Topsail Road Pharmacy", "Bay Bulls Marine Supply", "Kenmount Auto Centre", "Quidi Vidi Hospitality Group", "Water Street Accounting LLP"];

/** One made-up slip: values in cents (integers) or null for an empty box. */
export function genSlip() {
  const b14 = ri(1800000, 7800000) + ri(0, 99);
  const cap24 = 6500000, cap26 = 7000000; // invented caps, only to make 24/26 differ from 14 sometimes
  const b24 = Math.min(b14, cap24), b26 = Math.min(b14, cap26);
  const v = {
    "14": b14,
    "16": Math.round((b26 - 350000) * 0.0595),
    "18": Math.round(b24 * 0.0164),
    "22": Math.round(b14 * (ri(80, 200) / 1000)),
    "24": b24,
    "26": b26,
    "44": Math.random() < 0.3 ? ri(30000, 120000) : null,
    "46": Math.random() < 0.2 ? ri(5000, 90000) : null,
    "52": Math.random() < 0.25 ? ri(100000, 600000) : null,
  };
  return { employer: pick(EMPLOYERS), year: 2025, values: v };
}

/** "41,236.50" as printed on a slip. */
export const fmt = (cents) => (cents == null ? "" : `${Math.floor(cents / 100).toLocaleString("en-CA")}.${String(cents % 100).padStart(2, "0")}`);

/** What he typed -> cents, or null for blank, or NaN for something that is not an amount. Commas are allowed. */
export function parseAmount(s) {
  const t = String(s ?? "").replace(/[\s,]/g, "");
  if (t === "") return null;
  if (!/^\d+(\.\d{1,2})?$/.test(t)) return NaN;
  const [d, c = ""] = t.split(".");
  return Number(d) * 100 + Number((c + "00").slice(0, 2));
}

/** Check one slip: [{ box, want, got, ok }]. A blank box must be left blank. */
export function checkSlip(slip, typed) {
  return BOXES.map(([box]) => {
    const want = slip.values[box], got = parseAmount(typed[box]);
    return { box, want, got, raw: String(typed[box] ?? ""), ok: want === null ? got === null : got === want };
  });
}
