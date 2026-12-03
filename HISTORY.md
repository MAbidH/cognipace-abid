
- 22 Nov 2026 (later): two modules added to this instance. FLIP1 (Flipper Zero I - the device and its seven subsystems,
  the law (sanctioned targets, Criminal Code s.342.1/430(1.1), Radiocommunication Act transmit/jamming), official-vs-
  custom firmware and the region/TX-power legal line, infrared learn/replay on his own appliances, GPIO/UART reading his
  own Arduino; 7 steps, phase "Hardware"; builder-defender, own gear only; radio/RFID/NFC and BadUSB deferred to FLIP2
  until after the crypto phase - outline in docs/SEQUENCE.md). IFC1 (CSI Investment Funds in Canada - the real 18
  chapters consolidated into 12 recall passes + a 25-question mock weighted like the exam + teach-back; 14 steps; active
  recall for the exam Abid is about to sit - 1 proctored exam, 100 MCQ, 3h, 60% pass, 85% Honours; house rule kept:
  suitability is a skill for advising a client, not personal advice to him). Order now SETUP1, IFC1, PY1, FIN1, PY2,
  LNX1, FLIP1, FIN2 = 83 steps (IFC1 placed early so it serves his imminent exam; one-line reorder if he wants it
  elsewhere). test-curriculum passed in the container against the adult overlay (8 modules, 83 steps, well-formed);
  modules.json md5 b4edbc74 committed to instances/abid/curriculum/. Still needs the normal the-school push + sync into
  cognipace-abid. LIVE CHECK (IFC1-L11): his Sept-2026 IFC textbook may still name MFDA/IIROC; CIRO replaced them in 2023.

## 28 Nov 2026 - CRA1: CRA-ready before day one
- What happened: after his CRA interview (SP-03 Assessment Processing Clerk, req. 62649327) Abid asked to be fluent in everything the job uses before he starts, without going back to school (full-time work, expenses).
- What changed: new module CRA1 (17 steps, ~30 min each), placed right after SETUP1, before IFC1. Covers the tax-centre flow and how a clerk is judged; confidentiality (ITA s.241, need-to-know, CRA values); the T1 from 15000 to 48400/48500; number pad KPH + the Tax Centre Clerical Test number checking; T4 and other slips; deductions vs credits and NL428; Excel I and II; his own return line by line (SIN masked); NOA, Change my return/ReFILE/T1-ADJ, adjustment vs objection; shortcuts and the four-part case note; benefits and CRA scams; the WST (106 MCQ, 90 min) and SJT-R (102 Q, 2h20); the first 90 days. Reward a-cra1: register for CVITP. Generator: curriculum/src/cra1.mjs. All links checked against canada.ca search results 28 Nov.
- Rule learned: never put real taxpayer data (SIN, account numbers, someone else's figures) into the tutor - practise with made-up numbers or his own return on paper. Free only; no school.

## 28 Nov 2026 - one focus: career (CRA + finance); tech becomes a hobby track
- What happened: Abid said the programme felt scattered ("trying to achieve everything at once") and copied from Faiza's school. His answers: focus CRA job + finance; cyber/tech = optional hobby; short and direct; 3-5 h/week.
- What changed: modules.json order CRA1, IFC1 (career) then SETUP1, PY1, FIN1, PY2, LNX1, FLIP1, FIN2 with track "hobby" (FIN1/FIN2 moved to hobby: they need Python). New adult-only home page (components/AdultHome.js): current step + Continue, career list, hobby list with "Work on this" (app/api/track switches the current module and keeps the old one's step), what-I-can-do list. Adult guards: no warm-up (components/warmup.js), no school day (state route day=null), top bar only Home/Room/Logbook, no XP/streak pills, no wonder banner. Tutor prompt (lib/tutorSystemAdult.js) now names the career focus and 30-minute steps. Daily cap 120 min. Faiza's instance: every change is behind isAdult(); server checks 427/427; eslint clean.
- Rule learned: his instance is his - adult guards only, nothing of Faiza's changed or discussed here.

## 2 Dec 2026 - no file-saving busywork
- Abid: the tutor made him save files about how CRA works - unnecessary. CRA1 rewritten: every step closes on what he does or says in chat (no cra/ binder, logs or README); Excel practice sheets stay as practice, nothing to save. Adult tutor prompt now forbids asking him to create/save/log notes or files outside hobby-track code steps.

## 2 Dec 2026 (later) - Restart this step
- The tutor kept insisting on the old .md step because the step's chat history still had it. Added an adult-only "Restart this step" button on the home page (POST /api/track {restart:true} deletes the current step's lesson chat only); the adult prompt now says the current brief beats earlier messages.

## 3 Dec 2026 - QS1: quantum-safe cryptography migration (hobby track, first on the list)
- What happened: his crypto-linked holdings fell and the quantum news worried him; he asked to turn it into a skill ("prepare me for this future").
- What changed: new module QS1 (src/qs1.mjs, 12 lessons + checkpoint + teach-back, ~30 min each, chat answers, phase Security, track hobby, placed first in the hobby list). It teaches the migration, not physics: what breaks (Shor) and what stays (AES-256, SHA-256), harvest now decrypt later, hashes/keys/signatures/TLS by hand on the Dell, PQC already on his machine, FIPS 203/204/205, Mosca's inequality, Canada's roadmap ITSM.40.001 (plans Apr 2026, high-priority end 2031, rest end 2035) and OSFI's five phases, an inventory of his own systems, reading qubit headlines and Bitcoin's exposure (BIP-360 a draft), a manager's brief. Tutor prompt names QS1 and allows throwaway /tmp terminal practice. CRA1 stays the career path (he starts 14 Dec).
- Rule learned: facts in QS1 are dated 3 Dec 2026 (qubit estimates and standards move) - re-check the linked official pages when revising. Never probe an employer's systems; no investment advice; no key or passphrase in the chat, practice ones included.

## 3 Dec 2026 (later) - TCCT drill
- What happened: Abid asked how to prepare for CRA's Tax Centre Clerical Test (Version C2: six subtests, 259 questions, 60 minutes, score out of 83, no penalty for wrong answers).
- What changed: new adult-only page /drill (app/drill/page.js, components/TcctDrill.js) with generators in lib/tcct.js - fresh made-up questions in the six official shapes (not CRA's items), the real counts and time limits, full test or one subtest or a 3-minute sprint, keys 1-5, review of every miss with the reason. History via /api/drill (scores only, stored as 'TCCT {json}' student notes; 404 on Faiza's instance). Home page card links it. CRA1-L4 now uses two sprints; new CRA1-L16 "all six subtests, timed" (one full mock + a method per subtest) before the checkpoint. Generators fuzz-tested: 24,000 questions, every answer key right.
- Rule learned: CRA publishes no pass mark and no raw-to-83 conversion - the drill shows raw scores and calls its goals suggestions, never official.

## 3 Dec 2026 (evening) - Excel and Office modules; slip-entry drill
- What happened: Abid wants to learn Excel properly and the Windows/Microsoft 365 tools of a CRA desk, practising on his Windows laptop (CogniPace is a website - nothing to move; same sign-in link).
- What changed: XL1 "Excel, properly" (12 lessons + check + teach: keyboard grid, clean data, tables, references/ROUND/IF, COUNTIFS/SUMIFS, XLOOKUP vs VLOOKUP, dates and overdue flags, validation and comparing two lists, pivots, FILTER/SORT/UNIQUE and one chart, build+audit a tracker, speed check) and OFF1 "Windows and Microsoft 365, fast" (9 lessons + check + teach: Windows by keyboard, typing, Outlook rules/Quick Steps/search, short emails and calendar, Teams, Word styles and track changes, scanned PDFs and the screenshot rule, Power Automate for desktop AT HOME, automation proposals). Career order now CRA1 -> XL1 -> OFF1 -> IFC1. New /drill/entry: made-up T4-style slips typed into a Tab/number-pad form, every box checked, KPH and accuracy saved via /api/drill (mode "entry"). Home page card links both drills. Tutor prompt: Office practice on the Windows ASUS; never tools/macros/AI on a work computer.
- Rule learned: automation is learned at home on made-up files and brought to work only as a proposal to the team leader; nothing of his own runs on CRA computers.
