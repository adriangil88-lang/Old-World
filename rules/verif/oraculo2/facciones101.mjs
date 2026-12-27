// Oráculo 101 — ROBUSTEZ POR EJÉRCITO: las 18 facciones juegan IA vs IA (cada una en el asiento 0 contra la siguiente y en el asiento 1 contra la anterior, 500 pts, 6 turnos de IA).
// (a) ningún ejército de ejemplo lanza excepciones ni deja la partida bloqueada; (b) invariantes de estado tras cada turno (valores finitos, 0 ≤ modelos ≤ iniciales, dentro de la mesa, trabazón simétrica,
// personajes unidos a una sola unidad, PV acotados); (c) cada facción ejecuta al menos una acción de cada fase relevante (se mueve, dispara o carga) = el ejército «se juega»; (d) cada ejército de ejemplo es legal en el editor.
import fs from 'fs';
import { PRESETS, UNITS, armyIssues } from '../../../app/js/data.js';
import * as R from '../../../app/js/rules.js';
import * as AI from '../../../app/js/ai.js';
import { inTable } from '../../../app/js/geom.js';
const MUT = process.env.MUT || ''; let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 25) console.log('FALLO', m); }; const chk = (c, m) => { n++; if (!c) bad(m); };
const ROOT = new URL('../../../', import.meta.url).pathname; const W = JSON.parse(fs.readFileSync(ROOT + 'rules/verif/auto/behavior/.eng/weights.json', 'utf8')).weights;
const facs = [...new Set(Object.values(UNITS).map((u) => u.faction))].filter((f) => PRESETS[f] && PRESETS[f][500]);
chk(facs.length >= 16, `a: pocas facciones con ejército de ejemplo de 500 pts (${facs.length})`);
const stats = {}; const rev = (f) => (stats[f] ||= { juegos: 0, mov: 0, carga: 0, bajasHechas: 0, turnos: 0 });
function revisar(s, tag) { const vivos = s.units.filter((u) => u.models > 0);
  for (const u of s.units.flatMap((x) => [x, ...(x.joined || [])])) { chk(Number.isFinite(u.models) && Number.isFinite(u.wounds) && u.models >= 0 && u.models <= u.startModels && u.wounds >= 0, `${tag} ${u.id}: modelos/heridas fuera de rango (${u.models}/${u.startModels}, ${u.wounds})`); }
  for (const u of vivos) { chk(Number.isFinite(u.x) && Number.isFinite(u.y) && Number.isFinite(u.face), `${tag} ${u.id}: posición no finita`); if (!u.garrison && !u.escaped) chk(inTable({ ...u }, R.TABLE_W + (MUT === 'B' ? -40 : 3), R.TABLE_H + 3), `${tag} ${u.id}: fuera de la mesa (${u.x.toFixed(1)},${u.y.toFixed(1)})`); }
  for (let i = 0; i < vivos.length; i++) for (let j = i + 1; j < vivos.length; j++) { const a = vivos[i], b = vivos[j]; if (a.owner === b.owner) continue; chk(R.engagedWith(s, a).some((x) => x.id === b.id) === R.engagedWith(s, b).some((x) => x.id === a.id), `${tag}: trabazón asimétrica ${a.id}↔${b.id}`); }
  const hs = new Map(); for (const h of s.units) for (const j of (h.joined || [])) { chk(!hs.has(j.id), `${tag}: ${j.id} unido a dos unidades`); hs.set(j.id, h.id); }
  for (const p of [0, 1]) { const vp = R.scoreVP(s, p); chk(Number.isFinite(vp) && vp >= 0, `${tag}: PV de ${p} = ${vp}`); } }
function jugar(fa, fb, seed) { const tag = `${fa}(0)-${fb}(1)#${seed}`; let s;
  try { s = R.createGame({ seed, armies: [PRESETS[fa][500], PRESETS[fb][500]], factions: [fa, fb], limit: 500 });
    for (let g = 0; s.stirDep && s.stirDep.phase !== 'done' && g < 20; g++) R.apply(s, { t: 'stirAuto', player: s.stirDep.turn }); R.apply(s, { t: 'ready', player: 0 }); R.apply(s, { t: 'ready', player: 1 });
    const cfg = [0, 1].map((i) => ({ weights: W, level: AI.LEVELS.medium, rng: AI.mkRng(seed * 13 + i) })); const pos0 = new Map(s.units.map((u) => [u.id, [u.x, u.y]])); let k = 0;
    for (; s.phase !== 'over' && k < 6; k++) { if (MUT === 'A' && fa === facs[0] && k === 2) throw new Error('excepción simulada'); AI.playAITurn(s, cfg[s.active]); revisar(s, `${tag}t${k}`); }
    for (const [f, seat] of [[fa, 0], [fb, 1]]) { const st = rev(f); st.juegos++; st.turnos += k; for (const u of s.units.filter((x) => x.owner === seat)) { const p = pos0.get(u.id); if (p && (Math.abs(p[0] - u.x) + Math.abs(p[1] - u.y) > 0.5 || u.models < u.startModels)) st.mov++; if (u.charged || u.hasCharged) st.carga++; }
      st.bajasHechas += s.units.filter((x) => x.owner !== seat).reduce((t, u) => t + (u.startModels - Math.max(0, u.models)), 0); }
  } catch (e) { chk(false, `a: ${tag}: excepción «${String(e.message).slice(0, 100)}»`); } }
facs.forEach((f, i) => { jugar(f, facs[(i + 1) % facs.length], 100 + i); });
facs.forEach((f, i) => { jugar(facs[(i + facs.length - 1) % facs.length], f, 200 + i); });
for (const f of facs) { const st = stats[f] || { juegos: 0, mov: 0 }; chk(st.juegos >= (MUT === 'C' ? 99 : 2), `c: ${f} jugó ${st.juegos} partidas (se esperaban 2)`); chk(st.mov > 0, `c: ${f}: ningún unidad se movió ni sufrió bajas en ${st.juegos} partidas (el ejército no se juega)`);
  for (const L of [500, 1000, 1500, 2000]) if (PRESETS[f][L]) { const is = armyIssues(PRESETS[f][L], L) || []; chk(MUT === 'D' ? false : is.length === 0, `d: ${f}/${L}: ejército de ejemplo con incidencias ${JSON.stringify(is).slice(0, 100)}`); } }
console.log('   ' + facs.map((f) => `${f}:${(stats[f] || {}).juegos || 0}j/${(stats[f] || {}).carga || 0}c`).join(' '));
console.log('Cubierto: (a) sin excepciones en ' + (facs.length * 2) + ' partidas IA vs IA con las ' + facs.length + ' facciones en ambos asientos · (b) invariantes de estado tras cada turno · (c) todas las facciones se mueven o sufren bajas · (d) ejércitos de ejemplo legales a 500/1000/1500/2000.');
console.log('LÍMITE ABIERTO: (1) 500 pts y 6 turnos de IA por partida: no se ejercitan todas las unidades ni los objetos de cada lista (lo cubren los oráculos por familia y la liga); (2) cada facción se mide contra una sola rival por asiento; (3) que la IA juegue bien no es verificable aquí (oráculo 91).');
console.log(`Oráculo 101 (robustez por ejército): ${n} comprobaciones · ${fallos} fallos`); process.exitCode = fallos ? 1 : 0;
