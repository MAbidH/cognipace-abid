/* TCCT practice generators (3 Dec 2026, Abid's instance). Fresh questions in the shape of CRA's Tax Centre Clerical
   Test, Version C2: six subtests with the real question counts and time limits (canada.ca, "Tax Centre Clerical Test -
   Version C2"). Every item is made up here - not CRA's samples. The coding-and-comprehension forms are invented rule
   sets that train the same skill (read rules once, apply all of them to one person). Pure functions, no DOM, so the
   server checks can run them. One point per right answer and no penalty for a wrong one - same as the real test. */

export const SUBTESTS = [
  { id: 1, name: "Number checking", minutes: 15, count: 48, n: 5, how: "Each question shows five pairs of seven-digit numbers. How many pairs are exactly the same? At least one pair always is." },
  { id: 2, name: "Arithmetic", minutes: 10, count: 15, n: 5, how: "Pick the right answer. Choice 5 is \"none of the above\". No calculator - pen and paper only." },
  { id: 3, name: "Coding and comprehension", minutes: 5, count: 7, n: 5, how: "Read the rules for the four forms. For each person, pick the choice that lists ALL the forms that person must complete." },
  { id: 4, name: "Name and number checking", minutes: 7, count: 19, n: 5, how: "Compare the LIST TO BE CHECKED with the ORIGINAL LIST. Every word, abbreviation or digit that differs is one error. How many errors?" },
  { id: 5, name: "Number checking: same or different", minutes: 10, count: 150, n: 2, how: "Is the pair exactly the SAME (1) or DIFFERENT (2)?" },
  { id: 6, name: "Mathematical reasoning", minutes: 13, count: 20, n: 5, how: "Six numbers follow one rule, except one of the first five. Which one does not belong? The sixth number is always correct." },
];
export const TOTAL_QUESTIONS = SUBTESTS.reduce((a, s) => a + s.count, 0); // 259

const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const shuffle = (arr) => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const digits = (n) => { let s = String(ri(1, 9)); while (s.length < n) s += ri(0, 9); return s; };
const where = (a, b) => [...a].map((c, i) => (c === b[i] ? null : i + 1)).filter(Boolean);

/** Make a digit string differ the way the test does: swap two neighbouring digits, or change one digit. */
export function alterDigits(s) {
  for (let t = 0; t < 30; t++) {
    if (Math.random() < 0.55) {
      const i = ri(0, s.length - 2);
      if (s[i] !== s[i + 1] && !(i === 0 && s[1] === "0")) return s.slice(0, i) + s[i + 1] + s[i] + s.slice(i + 2);
    } else {
      const i = ri(0, s.length - 1);
      let d; do { d = String(ri(i === 0 ? 1 : 0, 9)); } while (d === s[i]);
      return s.slice(0, i) + d + s.slice(i + 1);
    }
  }
  return s.slice(0, -1) + String((Number(s[s.length - 1]) + 1) % 10);
}

/* ---------- 1. Number checking: five pairs of seven-digit numbers, count the identical pairs ---------- */
export function genNumberChecking() {
  const same = ri(1, 5);
  const idx = shuffle([0, 1, 2, 3, 4]).slice(0, same);
  const pairs = [0, 1, 2, 3, 4].map((i) => { const a = digits(7); return idx.includes(i) ? [a, a] : [a, alterDigits(a)]; });
  const diffs = pairs.map(([a, b], i) => (a === b ? null : `pair ${i + 1} differs at digit ${where(a, b).join(" and ")}`)).filter(Boolean);
  return { sub: 1, pairs, choices: ["one pair", "two pairs", "three pairs", "four pairs", "five pairs"], answer: same,
    explain: `${same} identical. ${diffs.length ? diffs.join("; ") + "." : "All five pairs are identical."}` };
}

/* ---------- 2. Arithmetic: + - x / and percentages; choice 5 is "none of the above" ---------- */
function arithmeticItem() {
  for (;;) {
    const t = pick(["add", "add", "sub", "mul", "div", "pct"]);
    if (t === "add") { const n = Array.from({ length: ri(3, 4) }, () => ri(5, 99)); return { text: n.join(" + "), v: n.reduce((a, b) => a + b, 0) }; }
    if (t === "sub") { const a = ri(3000, 9999), b = ri(1000, a - 500); return { text: `${a} − ${b}`, v: a - b }; }
    if (t === "mul") { const a = ri(12, 389), b = ri(3, 9); return { text: `${a} × ${b}`, v: a * b }; }
    if (t === "div") { const b = ri(3, 9), v = ri(14, 199); return { text: `${b * v} ÷ ${b}`, v }; }
    const p = pick([5, 10, 15, 20, 25, 30, 40, 50, 60, 75, 80]), base = pick([40, 60, 80, 120, 160, 200, 240, 300, 400, 480, 500, 640, 800, 900]);
    const v = (p * base) / 100;
    if (Number.isInteger(v)) return { text: `${p}% of ${base}`, v };
  }
}
export function genArithmetic() {
  const { text, v } = arithmeticItem();
  const s = String(v);
  const swap = s.length > 1 ? Number(s.slice(0, -2) + s[s.length - 1] + s[s.length - 2]) : v + 2;
  const pool = shuffle([...new Set([v + 1, v - 1, v + 10, v - 10, v + 9, v - 9, v + 100, v - 100, swap, v + 2])].filter((x) => x > 0 && x !== v));
  const none = Math.random() < 0.2;
  let choices, answer;
  if (none) { choices = pool.slice(0, 4).map(String); answer = 5; }
  else { const c = pool.slice(0, 3); const at = ri(0, 3); c.splice(at, 0, v); choices = c.map(String); answer = at + 1; }
  choices.push("none of the above");
  return { sub: 2, text: `${text} =`, choices, answer, explain: `${text} = ${v}.${none ? " It is not among choices 1-4, so the answer is 5 (none of the above)." : ""}` };
}

/* ---------- 3. Coding and comprehension: invented forms, apply every rule to one person ---------- */
export const CURRENT_YEAR = 2026;
const FRENCH = (p) => p.lang === "French only" || p.lang === "English and French";
const works = (p) => p.work !== "none";
export const CODING_SETS = [
  { id: "S1", rules: [
    ["A", "Everyone aged 18 or over who owns property.", (p) => p.age >= 18 && p.owns],
    ["B", "Everyone aged 16 or over who works (full time or part time).", (p) => p.age >= 16 && works(p)],
    ["C", "Men born outside Canada who have lived in Canada fewer than 3 years, and women born outside Canada who have lived in Canada fewer than 5 years.", (p) => p.born !== "Canada" && p.years < (p.female ? 5 : 3)],
    ["D", "Everyone who has a child under 18.", (p) => p.kid],
  ] },
  { id: "S2", rules: [
    ["A", "Everyone aged 65 or over.", (p) => p.age >= 65],
    ["B", "Everyone aged 14 or over who speaks French (French only, or English and French).", (p) => p.age >= 14 && FRENCH(p)],
    ["C", "Everyone aged 18 or over who rents their home.", (p) => p.age >= 18 && !p.owns],
    ["D", "People born outside Canada who have lived in Canada 2 years or more and work full time.", (p) => p.born !== "Canada" && p.years >= 2 && p.work === "full time"],
  ] },
  { id: "S3", rules: [
    ["A", "Everyone aged 18 or over who was born in Canada.", (p) => p.age >= 18 && p.born === "Canada"],
    ["B", "Everyone aged 16 or over who does not work.", (p) => p.age >= 16 && !works(p)],
    ["C", "Women aged 18 or over who have a child under 18, and men aged 25 or over who have a child under 18.", (p) => p.kid && p.age >= (p.female ? 18 : 25)],
    ["D", "Everyone aged 14 or over who speaks English only.", (p) => p.age >= 14 && p.lang === "English only"],
  ] },
];
const COUNTRIES = ["France", "India", "the Philippines", "Lebanon", "Nigeria", "Mexico", "Ireland", "China", "Brazil", "Syria", "the United States", "Bangladesh", "Vietnam", "Jamaica"];
const OTHER_LANG = ["Tagalog and English", "Arabic and English", "Spanish and English", "Hindi and English", "Mandarin and English", "Bangla and English"];
const FIRST_M = ["Daniel", "Ravi", "Omar", "Luc", "Peter", "Ahmed", "Kevin", "José", "Brian", "Tariq"];
const FIRST_F = ["Sharon", "Priya", "Marie", "Fatima", "Helen", "Ana", "Grace", "Leila", "Denise", "Mei"];
const LAST = ["Walsh", "Patel", "Tremblay", "Okafor", "Murphy", "Nguyen", "Rahman", "Silva", "Hickey", "Power", "Kelly", "Haddad"];
function person() {
  const female = Math.random() < 0.5;
  const born = Math.random() < 0.45 ? "Canada" : pick(COUNTRIES);
  const age = ri(13, 84);
  const years = born === "Canada" ? age : ri(0, Math.min(age, 9));
  const owns = age >= 18 && Math.random() < 0.45;
  const work = age < 15 ? "none" : pick(["full time", "part time", "none"]);
  const lang = pick(["English only", "English only", "English and French", "French only", "other"]);
  const kid = age >= 19 && age <= 62 && Math.random() < 0.5;
  const name = `${female ? pick(["Ms.", "Mrs."]) : "Mr."} ${pick(female ? FIRST_F : FIRST_M)} ${pick(LAST)}`;
  const langText = lang === "other" ? pick(OTHER_LANG) : lang;
  const moved = born === "Canada" ? "" : `; moved to Canada ${years === 0 ? "this year" : years === 1 ? "1 year ago" : `${years} years ago`}`;
  const text = `${name}: born in ${born} in ${CURRENT_YEAR - age}${moved}; ${owns ? "owns a house" : age < 18 ? "lives with parents" : "rents an apartment"}; ${work === "none" ? "does not work" : `works ${work}`}; speaks ${langText}; ${kid ? `has a ${pick(["son", "daughter"])} aged ${ri(1, 17)}` : "no children under 18"}.`;
  return { female, born, age, years, owns, work, lang, kid, text };
}
const fmtSet = (s) => (s.length === 1 ? `${s[0]} only` : s.length === 4 ? "A, B, C and D" : `${s.slice(0, -1).join(", ")} and ${s[s.length - 1]} only`);
function subsets() { const L = ["A", "B", "C", "D"], out = []; for (let m = 1; m < 16; m++) out.push(L.filter((_, i) => m & (1 << i))); return out; }
export function genCoding(set = CODING_SETS[0]) {
  let p, yes;
  for (let t = 0; t < 80; t++) {
    p = person();
    yes = set.rules.filter(([, , f]) => f(p)).map(([k]) => k);
    if (yes.length) break;
  }
  const key = yes.join("");
  const close = subsets().filter((s) => s.join("") !== key).sort((a, b) => {
    const d = (s) => ["A", "B", "C", "D"].filter((k) => s.includes(k) !== yes.includes(k)).length;
    return d(a) - d(b) + (Math.random() - 0.5) * 1.5;
  });
  const opts = shuffle([yes, ...close.slice(0, 4)]);
  const answer = opts.findIndex((s) => s.join("") === key) + 1;
  const why = set.rules.map(([k, , f]) => `${k} ${f(p) ? "yes" : "no"}`).join(", ");
  return { sub: 3, set: set.id, text: p.text, age: p.age, choices: opts.map(fmtSet), answer, explain: `Age ${p.age} (${CURRENT_YEAR} − ${CURRENT_YEAR - p.age}). ${why} → ${fmtSet(yes)}.` };
}

/* ---------- 4. Name and number checking: count every differing word, abbreviation or digit ---------- */
const TITLES = ["Mr.", "Mrs.", "Ms.", "Dr."];
const FIRSTN = ["Jack", "Margaret", "Louise", "Patrick", "Denise", "Gerald", "Colleen", "Martin", "Sandra", "Wayne", "Brenda", "Roland", "Eileen", "Carl"];
const LASTN = ["Lalonde", "Sabourin", "Brennan", "Quade", "Fitzgerald", "Hennessey", "Gallant", "Pelletier", "Doucette", "MacKinnon", "Oliveira", "Kowalski", "Abernathy", "Thibodeau"];
const CITIES = ["Regina", "Moncton", "Gander", "Halifax", "Corner Brook", "Saskatoon", "Kingston", "Sudbury", "Kamloops", "Fredericton", "Brandon", "Lethbridge", "Charlottetown", "Sherbrooke", "Grand Falls"];
const VOW = "aeiou";
export function misspell(w) {
  for (let t = 0; t < 40; t++) {
    const k = ri(0, 3), i = ri(1, w.length - 1);
    let out = w;
    if (k === 0 && VOW.includes(w[i])) out = w.slice(0, i) + pick(VOW.replace(w[i], "")) + w.slice(i + 1); // Lalonde -> Lalande
    else if (k === 1 && w.length > 4) out = w.slice(0, i) + w.slice(i + 1); // Sabourin -> Saborin
    else if (k === 2) out = w.slice(0, i) + pick("aeinr") + w.slice(i); // Quade -> Quaide
    else if (k === 3 && i < w.length - 1 && w[i] !== w[i + 1]) out = w.slice(0, i) + w[i + 1] + w[i] + w.slice(i + 2);
    if (out !== w && /^[A-Z]/.test(out)) return out;
  }
  return w + "e";
}
const money = (cents) => { const d = Math.floor(cents / 100), c = String(cents % 100).padStart(2, "0"); return `$${d.toLocaleString("en-CA")}.${c}`; };
export function genNameNumber() {
  const rec = { title: pick(TITLES), first: pick(FIRSTN), last: pick(LASTN), city: pick(CITIES), salary: money(ri(1200, 9899) * 100 + ri(0, 99)) };
  const errors = ri(1, 5);
  const nWord = ri(Math.max(0, errors - 6), Math.min(4, errors));
  const nDigit = errors - nWord;
  const chk = { ...rec };
  const notes = [];
  for (const f of shuffle(["title", "first", "last", "city"]).slice(0, nWord)) {
    if (f === "title") chk.title = pick(TITLES.filter((x) => x !== rec.title));
    else if (f === "city" && rec.city.includes(" ")) { const parts = rec.city.split(" "); const j = ri(0, parts.length - 1); parts[j] = misspell(parts[j]); chk.city = parts.join(" "); }
    else chk[f] = misspell(rec[f]);
    notes.push(`"${rec[f]}" → "${chk[f]}"`);
  }
  const ds = [...rec.salary].map((c, i) => (/\d/.test(c) ? i : -1)).filter((i) => i >= 0);
  const chars = [...rec.salary];
  for (const i of shuffle(ds).slice(0, nDigit)) {
    let d; do { d = String(ri(i === ds[0] ? 1 : 0, 9)); } while (d === chars[i]);
    notes.push(`salary digit ${chars[i]} → ${d}`);
    chars[i] = d;
  }
  chk.salary = chars.join("");
  return { sub: 4, orig: rec, check: chk, choices: ["one error", "two errors", "three errors", "four errors", "five errors"], answer: errors, explain: `${errors} error${errors > 1 ? "s" : ""}: ${notes.join("; ")}.` };
}

/* ---------- 5. Same or different: a pair of five-digit numbers ---------- */
export function genSameDiff() {
  const a = digits(5), same = Math.random() < 0.5, b = same ? a : alterDigits(a);
  return { sub: 5, a, b, choices: ["SAME", "DIFFERENT"], answer: same ? 1 : 2, explain: same ? "Identical." : `Different at digit ${where(a, b).join(" and ")}.` };
}

/* ---------- 6. Mathematical reasoning: six numbers, one of the first five breaks the rule ---------- */
export function genReasoning() {
  for (;;) {
    const kind = pick(["ap", "mult", "diffs", "parity", "double", "down", "ap"]);
    let seq, rule, step = 2;
    if (kind === "ap") { const a = ri(1, 40), d = ri(2, 12); seq = [0, 1, 2, 3, 4, 5].map((i) => a + i * d); rule = `add ${d} each time`; step = d; }
    else if (kind === "mult") { const m = ri(3, 12), k = ri(1, 6); seq = [0, 1, 2, 3, 4, 5].map((i) => m * (k + i)); rule = `multiples of ${m}, in order`; step = m; }
    else if (kind === "diffs") { const a = ri(1, 10), d0 = ri(1, 4); seq = [a]; for (let i = 1; i < 6; i++) seq.push(seq[i - 1] + d0 + i - 1); rule = `the gap grows by 1 each time (${d0}, ${d0 + 1}, ${d0 + 2}, ...)`; }
    else if (kind === "parity") { const even = Math.random() < 0.5; seq = Array.from({ length: 6 }, () => { let x = ri(10, 97); if ((x % 2 === 0) !== even) x++; return x; }); rule = even ? "all numbers are even" : "all numbers are odd"; }
    else if (kind === "double") { const a = ri(1, 6); seq = [0, 1, 2, 3, 4, 5].map((i) => a * 2 ** i); rule = "each number doubles"; }
    else { const d = ri(2, 9), a = ri(5 * d + 5, 99); seq = [0, 1, 2, 3, 4, 5].map((i) => a - i * d); rule = `subtract ${d} each time`; step = d; }
    const p = ri(0, 4), right = seq[p];
    let wrong;
    if (kind === "parity") wrong = right + (Math.random() < 0.5 ? 1 : -1);
    else if (kind === "double") wrong = right + (Math.random() < 0.5 ? 1 : -1) * ri(1, Math.max(1, Math.floor(right / 2)));
    else if (kind === "diffs") wrong = right + (Math.random() < 0.5 ? 1 : -1) * ri(1, 2);
    else wrong = right + (Math.random() < 0.5 ? 1 : -1) * ri(1, Math.max(1, step - 1));
    if (wrong <= 0 || seq.includes(wrong)) continue;
    const shown = [...seq]; shown[p] = wrong;
    if (kind === "parity" && shown.filter((x, i) => i < 5 && x % 2 !== shown[5] % 2).length !== 1) continue;
    return { sub: 6, nums: shown, choices: shown.slice(0, 5).map((x, i) => `number ${i + 1} (${x})`), answer: p + 1, explain: `Rule: ${rule}. Number ${p + 1} should be ${right}, not ${wrong}.` };
  }
}

export const GEN = { 1: genNumberChecking, 2: genArithmetic, 3: genCoding, 4: genNameNumber, 5: genSameDiff, 6: genReasoning };
/** A run of one subtest: `count` fresh questions (coding: one rule set for the whole run, as in the real test). */
export function buildRun(sub, count) {
  const set = pick(CODING_SETS);
  return Array.from({ length: count }, () => (sub === 3 ? genCoding(set) : GEN[sub]()));
}
