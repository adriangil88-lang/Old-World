// Oráculo 2 (v957) — PV extra al final de la batalla de los escenarios de Dawn of the Storm Dragon (rules/new/cathay_dawn.txt, «Victory!» de cada escenario):
//  A Timely Arrival (L779-790): atacante +100 por cada personaje del ejército del defensor muerto; defensor +100 por cada personaje del ejército de la Guarnición vivo al final.
//  Assault on Leonen (L886-896): atacante +50 por cada una de SUS unidades enteramente en la zona de despliegue del defensor con FU ≥ 10; defensor +50 por cada unidad con tipo Máquina de guerra muerta.
//  Reclamation of Hollum (L1006-1016): atacante +50 por cada personaje de su ejército vivo y sin huir; defensor +50 por cada personaje atacante muerto en desafío.
import { R, DATA, put, cur } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || '';
let n = 0, fallos = 0; const bad = (m) => { fallos++; console.log('FALLO', m); };
const eq = (m, esp, got) => { n++; if (esp !== got) bad(`${m}: libro ${esp} motor ${got}`); };
const mk = (scn, A, B, fa, fb, lim, extra = {}) => { globalThis.__DF = undefined; globalThis.__DQ = []; const s = R.createGame({ seed: 4, armies: [A, B], factions: [fa, fb], limit: lim, scn, ...extra }); cur(s); if (s.alt) R.altRun(s); s.units.forEach((u) => { u.reserved = false; }); cur(s); return s; };
const vp = (s, mut) => { s.phase = 'over'; mut?.(s); cur(s); return [R.scoreVP(s, 0), R.scoreVP(s, 1)]; };
// --- Leonen: atacante Jade (cathay), defensor Caos
{ const A = [{ type: 'ct_miaoying', models: 1, gen: true }, { type: 'ct_jade_warriors', models: 20 }, { type: 'ct_grand_cannon', models: 1 }], B = [{ type: 'woc_frydaal', models: 1, gen: true }, { type: 'woc_marauders', models: 20 }];
  const ok = Object.keys(DATA.UNITS).filter((k) => DATA.UNITS[k].faction === 'ct');
  const infT = ok.find((k) => DATA.UNITS[k].cat === 'inf' && DATA.UNITS[k].min >= 10), machT = ok.find((k) => DATA.UNITS[k].cat === 'mach'), genT = ok.find((k) => DATA.UNITS[k].cat === 'char' && DATA.UNITS[k].general);
  const AA = [{ type: genT, models: 1, gen: true }, { type: infT, models: DATA.UNITS[infT].min >= 10 ? DATA.UNITS[infT].min : 10 }, { type: machT, models: 1 }];
  const s0 = mk('leonen', AA, B, 'ct', 'woc', 3000); const Z = s0.zones[1]; const inf = s0.units.find((u) => u.owner === 0 && u.type === infT), mach = s0.units.find((u) => u.owner === 0 && u.type === machT);
  const base = vp(s0, (s) => { put(inf, (Z.x0 + Z.x1) / 2, Z.y0 - 6); }); // fuera de la zona del defensor
  const dentro = vp(s0, (s) => { put(inf, 14, 4); }); // dentro del triángulo del defensor (mapa p.36: (0,0)-(72,0)-(0,24))
  eq('leonen: atacante +50 por unidad (FU ≥ 10) entera en la zona del defensor', 50 + (MUT === 'A' ? 1 : 0), dentro[0] - base[0]); eq('leonen: el defensor no cobra por eso', 0, dentro[1] - base[1]);
  const pts = R.unitPts(mach); const muerta = vp(s0, (s) => { put(inf, (Z.x0 + Z.x1) / 2, Z.y0 - 6); mach.models = 0; mach.wounds = 0; });
  eq('leonen: defensor +50 por máquina muerta (además de los PV normales por destruir la unidad)', 50 + pts, muerta[1] - base[1]); eq('leonen: el atacante no cobra por su propia máquina muerta', 0, muerta[0] - base[0]);
}
// --- Hollum: atacante Jade, defensor Caos
{ const ct = Object.keys(DATA.UNITS).filter((k) => DATA.UNITS[k].faction === 'ct'), genT = ct.find((k) => DATA.UNITS[k].cat === 'char' && DATA.UNITS[k].general), chT = ct.filter((k) => DATA.UNITS[k].cat === 'char' && k !== genT && !DATA.UNITS[k].mount)[0], infT = ct.find((k) => DATA.UNITS[k].cat === 'inf' && DATA.UNITS[k].min >= 10);
  const AA = [{ type: genT, models: 1, gen: true }, { type: chT, models: 1 }, { type: infT, models: 10 }], B = [{ type: 'woc_frydaal', models: 1, gen: true }, { type: 'woc_marauders', models: 20 }];
  const s = mk('hollum', AA, B, 'ct', 'woc', 3500); const chars = s.units.filter((u) => u.owner === 0 && DATA.UNITS[u.type].cat === 'char');
  const a = vp(s); const b = vp(s, () => { chars[0].fleeing = true; });
  eq('hollum: atacante +50 por cada personaje vivo y sin huir', 50 + (MUT === 'C' ? 1 : 0), a[0] - b[0]);
  const c = vp(s, () => { chars[0].fleeing = false; s.ss = [{}, { chKills: 2 }]; }); eq('hollum: defensor +50 por cada personaje atacante muerto en desafío (2 → 100)', 100, c[1] - a[1]); }
// --- Timely Arrival: atacante Caos, defensor Cathay (Guarnición = force 0, Fuerza de socorro = force 1)
{ const ct = Object.keys(DATA.UNITS).filter((k) => DATA.UNITS[k].faction === 'ct'), chs = ct.filter((k) => DATA.UNITS[k].cat === 'char' && !DATA.UNITS[k].mount && !DATA.UNITS[k].hidden).sort((x, y) => (DATA.UNITS[y].general ? 1 : 0) - (DATA.UNITS[x].general ? 1 : 0)), infT = ct.find((k) => DATA.UNITS[k].cat === 'inf' && DATA.UNITS[k].min >= 10);
  const hers = chs.filter((k) => !DATA.UNITS[k].general); const B = [{ type: chs[0], models: 1, gen: true }, { type: hers[0], models: 1 }, { type: chs[1], models: 1 }, { type: hers[1], models: 1 }, { type: infT, models: 10 }], A = [{ type: 'woc_frydaal', models: 1, gen: true }, { type: 'woc_marauders', models: 20 }];
  const s = mk('timely', A, B, 'woc', 'ct', 2500); const dch = [...s.units, ...(s.reserves || [])].filter((u) => u.owner === 1).flatMap((u) => [u, ...(u.joined || [])]).filter((u) => DATA.UNITS[u.type].cat === 'char' && !DATA.UNITS[u.type].general); if (dch.length < 2) bad('timely: faltan personajes defensores ' + dch.length);
  else { dch.sort((a, b) => R.unitPts(a) - R.unitPts(b)); dch[0].force = 0; dch[1].force = 1; for (const u of [...s.units, ...(s.reserves || [])].filter((x) => x.owner === 1)) if (DATA.UNITS[u.type].general) u.force = u.type === chs[0] ? 0 : 1; // cada fuerza lleva su Señor como General: el que muere es un Héroe (no el General)
    if (0) console.log('DCH', chs.slice(0,3), dch.map((u) => [u.type, u.scnGen, u.markedGen, R.D(u).general, u.force]));
    const vivo = vp(s); const muerto0 = vp(s, () => { dch[0].models = 0; dch[0].wounds = 0; });
    eq('timely: atacante +100 por personaje del defensor muerto (más los PV por destruirlo)', 100 + R.unitPts(dch[0]) + (MUT === 'T' ? 1 : 0), muerto0[0] - vivo[0]);
    eq('timely: defensor pierde su +100 si muere un personaje de la Guarnición', 100, vivo[1] - muerto0[1]);
    dch[0].models = dch[0].startModels; dch[0].wounds = dch[0].startModels * DATA.UNITS[dch[0].type].W;
    const muerto1 = vp(s, () => { dch[1].models = 0; dch[1].wounds = 0; }); eq('timely: la muerte de un personaje de la Fuerza de socorro no quita PV al defensor', 0, vivo[1] - muerto1[1]); } }
console.log(`PV extra de Dawn of the Storm Dragon: ${n} comprobaciones, ${fallos} fallos`);
process.exit(fallos ? 1 : 0);
