// Oráculo 2 — contraste INFORMATIVO de los «0-N … per 1,000 points» del texto de los libros (rules/*.txt, rules/new/*.txt) con el límite que mide el motor para la unidad de ese nombre (coincidencia por nombre inglés ↔ id). No falla: lo que no se puede asociar con certeza (nombre ambiguo, regla de otra lista) se lista aparte.
import fs from 'node:fs'; import path from 'node:path';
import { DATA } from '../auto/behavior/engine.mjs';
const { UNITS, LISTS, FACTIONS, armyIssues, listAllows } = DATA;
const R = new URL('../../', import.meta.url).pathname; const files = [...fs.readdirSync(R).filter((f) => f.endsWith('.txt')).map((f) => R + f), ...fs.readdirSync(R + 'new').filter((f) => f.endsWith('.txt')).map((f) => R + 'new/' + f)];
const norm = (s) => s.toLowerCase().replace(/[^a-z]/g, '');
const sing = (s) => s.replace(/ies\b/, 'y').replace(/(ches|shes|xes)\b/, (m) => m.slice(0, -2)).replace(/s\b/, '');
const rules = []; for (const f of files) { const t = fs.readFileSync(f, 'utf8'); for (const m of t.matchAll(/0-(\d+)\s+([^\n]{3,90}?)\s+per\s+1,000\s+points/g)) rules.push({ f: path.basename(f), N: +m[1], txt: m[2] }); }
const ids = Object.keys(UNITS).filter((t) => UNITS[t].min != null);
const idn = ids.map((t) => [t, norm(t.replace(/^[a-z]{1,3}_/, ''))]);
const mk = (t) => ({ type: t, models: Math.max(UNITS[t].min || 1, 1) });
const P1K = (m) => /1\.000/.test(m) && /por/.test(m);
let conf = 0, noUnit = 0, noLim = 0, difX = 0; const sinU = [], difs = [];
for (const r of rules) {
  const names = r.txt.replace(/\b(unit|units|of|the|chosen|from|following|list|war machines)\b/gi, ' ').split(/,|\bor\b|\band\b/).map((x) => norm(sing(x.trim()))).filter((x) => x.length > 3);
  const ms = new Set(); for (const nm of names) for (const [t, n] of idn) if (n.includes(nm) || (nm.length > 5 && nm.includes(n) && n.length > 4)) ms.add(t);
  if (!ms.size) { noUnit++; sinU.push(r.f + ': ' + r.txt); continue; }
  let ok = false, lim = false;
  for (const t of ms) { const fa = UNITS[t].faction; for (const al of ['grand', ...Object.keys(LISTS[fa] || {})]) { if (al !== 'grand' && !listAllows(t, al)) continue; let X = 99; for (let k = 1; k <= 6; k++) { const iss = armyIssues([mk(Object.keys(UNITS).find((g) => UNITS[g].faction === fa && UNITS[g].cat === 'char' && g !== t) ? Object.keys(UNITS).find((g) => UNITS[g].faction === fa && UNITS[g].cat === 'char' && g !== t) : t), ...Array.from({ length: k }, () => mk(t))], 1000, 'open', al).filter(P1K); if (iss.length) { X = k - 1; break; } } if (X < 99) { lim = true; if (X === r.N) ok = true; } } }
  if (ok) conf++; else if (!lim) { noLim++; difs.push('SIN LÍMITE ' + r.f + ' 0-' + r.N + ' ' + r.txt + ' → ' + [...ms].slice(0, 3).join(',')); } else { difX++; difs.push('X≠ ' + r.f + ' 0-' + r.N + ' ' + r.txt + ' → ' + [...ms].slice(0, 3).join(',')); }
}
console.log({ total: rules.length, conf, noUnit, noLim, difX }); console.log(difs.slice(0, 25).join('\n')); console.log('--- sin unidad:\n' + sinU.slice(0, 15).join('\n'));
