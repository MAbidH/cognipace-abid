/* The Lab (29 Nov 2026, Abid: "students understand better by seeing 3D versions and doing virtual practicals - why
   can't we do it for her?"). Small interactive models she can change with her own hands: predict first, then do,
   then say what she saw. Built inside the app on purpose: nothing is framed from another site (the security headers
   stay as they are), they work on her laptop and iPad, and the words are B1.
   This file is the plain list (no React) so the curriculum test and the server can read it.
   A step in modules.json shows one with  "lab": "<id>". */
export const LABS = {
  loop: { title: "The loop machine", subject: "Python", icon: "🔁", color: "violet", blurb: "Change range(), guess the total, then watch every pass happen." },
  fraction: { title: "The fraction cutter", subject: "Maths", icon: "🍫", color: "amber", blurb: "Cut two bars into the same size pieces - then add them or take away." },
  molecule: { title: "Molecules in 3D", subject: "Chemistry", icon: "⚛️", color: "cyan", blurb: "Turn real molecules with your finger. See which atoms are inside and how they hold on." },
  atom: { title: "Build an atom", subject: "Chemistry", icon: "🔬", color: "rose", blurb: "Add protons, neutrons and electrons one by one. Watch which element you made and whether it has a charge." },
  balance: { title: "The reaction balancer", subject: "Chemistry", icon: "⚖️", color: "lime", blurb: "Atoms are never lost in a reaction. Change the numbers until both sides hold the same atoms." },
  place: { title: "The decimal square", subject: "Maths", icon: "🔟", color: "cyan", blurb: "Build two decimals digit by digit and SEE which is bigger - tenths are columns, hundredths are small squares." },
};
export const labIds = () => Object.keys(LABS);
