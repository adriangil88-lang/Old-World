// Oráculo 2 — Puntos de Victoria (Core p.285-286 + FAQ Core p.286 «Dead or Fled») recalculados desde el texto:
//  • unidad destruida = 100 % de su coste; huyendo al final = 50 % (redondeo arriba); reducida al 25 % o menos de su Fuerza de Unidad inicial = 50 % (FAQ)
//  • El Rey ha muerto: +100 si el General está muerto o huyendo; Portaestandarte de batalla muerto/huyendo: +50
//  • Victoria = al menos 100 PV más que el rival; el doble de PV = victoria aplastante; cualquier otro resultado = empate
import { R, DATA } from '../auto/behavior/engine.mjs';
import { game, U, cur } from '../auto/behavior/lib.mjs';
let n = 0, fallos = 0; const bad = (m) => { fallos++; if (fallos < 25) console.log('FALLO', m); };
const eq = (m, esp, got) => { n++; if (esp !== got) bad(`${m}: libro ${esp} motor ${got}`); };
// ── 1. Una unidad enemiga en distintos estados ──
const estados = [
  ['en pie intacta', (u) => {}, (p) => 0],
  ['destruida', (u) => { u.models = 0; }, (p) => p],
  ['huyendo con la unidad entera', (u) => { u.fleeing = true; }, (p) => Math.ceil(p / 2)],
  ['huyendo al 25 %', (u) => { u.fleeing = true; u.models = 5; }, (p) => Math.ceil(p / 2)],
  ['en pie con el 30 % (6/20)', (u) => { u.models = 6; }, (p) => 0],
  ['en pie justo al 25 % (5/20)', (u) => { u.models = 5; }, (p) => Math.ceil(p / 2)],
  ['en pie con el 5 % (1/20)', (u) => { u.models = 1; }, (p) => Math.ceil(p / 2)],
];
for (const [nom, set, esp] of estados) for (const type of ['state_troops', 'orc_boyz', 'empire_knights']) {
  const s = game([{ type: 'state_troops', models: 20 }], [{ type, models: 20 }], { f: ['empire', 'orcs'] });
  const e = s.units.find((u) => u.owner === 1); e.startModels = 20; e.models = 20; e.fleeing = false; set(e); cur(s);
  if (e.models > 0 && e.models < 20) { const wl = DATA.UNITS[e.type].W || 1; e.wounds = e.models * wl; }
  const p = R.unitPts({ ...e, models: e.startModels });
  eq(`${nom} (${type}, ${p} pts)`, esp(p), R.scoreVP(s, 0));
}
// ── 1b. El Rey ha muerto y Portaestandarte de batalla (Core p.286) ──
for (const [nom, set, extra] of [['General vivo', (g) => {}, 0], ['General muerto', (g) => { g.models = 0; }, 100], ['General huyendo', (g) => { g.fleeing = true; }, 100]]) {
  const s = game([{ type: 'state_troops', models: 20 }], [{ type: 'state_troops', models: 20 }, { type: 'empire_general', models: 1 }], { f: ['empire', 'empire'] });
  const g = s.units.find((u) => u.owner === 1 && u.type === 'empire_general'); if (!g) { bad('no se pudo crear el General'); continue; }
  g.fleeing = false; g.models = 1; set(g); cur(s);
  const pg = R.unitPts({ ...g, models: 1 }), base = g.models <= 0 ? pg : g.fleeing ? Math.ceil(pg / 2) : 0;
  eq(`${nom}`, base + extra, R.scoreVP(s, 0));
}
// ── 2. Resultado de la partida ──
for (let a = 0; a <= 900; a += 25) for (const b of [0, 50, 100, 150, 200, 300, 400, 600, 900]) {
  const diff = a - b; let esp; if (diff < 100) esp = 'D'; else esp = a >= 2 * b ? 'CV' : 'V';
  eq(`resultado ${a} contra ${b}`, esp, R.resultLabel(diff, 2000, 'open', a, b));
}
console.log(`Puntos de victoria: ${n} comprobaciones, ${fallos} fallos`);
if (fallos || n < 300) process.exit(1);
