// Oráculo 2 — Rasgos especiales (Core p.272-275 «Special Features», p.298 «Command & Control») recalculados desde el texto:
//  • Proximidad: una unidad a 6" o menos del rasgo, con Fuerza de Unidad 5 o más y que no huye; si hay dos o más unidades enemigas elegibles, controla la más cercana; a igual distancia está «disputado» y nadie lo controla
//  • Monolito arcano y Monumento de gloria: +50 PV al que lo controla al final de la batalla; Ruinas oscuras y Torre (ocupación): +100 PV
//  • Torre solitaria (Command & Control): el que controla el rasgo al final gana otros +200 PV (además de la bonificación normal)
import { R, DATA } from '../auto/behavior/engine.mjs';
import * as G from '../../../app/js/geom.js';
import { game, U, put, cur } from '../auto/behavior/lib3.mjs';
let n = 0, fallos = 0; const bad = (m) => { fallos++; if (fallos < 30) console.log('FALLO', m); };
const eq = (m, esp, got) => { n++; if (esp !== got) bad(`${m}: libro ${esp} motor ${got}`); };
// distancia mínima entre un polígono convexo (esquinas de la unidad) y un rectángulo alineado con los ejes: cálculo propio (muestreo fino de los bordes)
const distRect = (cs, r) => { const x0 = r.x - r.w / 2, x1 = r.x + r.w / 2, y0 = r.y - r.h / 2, y1 = r.y + r.h / 2; let best = 1e9;
  for (let i = 0; i < 4; i++) { const a = cs[i], b = cs[(i + 1) % 4]; for (let t = 0; t <= 1; t += 0.005) { const px = a.x + (b.x - a.x) * t, py = a.y + (b.y - a.y) * t; const dx = Math.max(x0 - px, 0, px - x1), dy = Math.max(y0 - py, 0, py - y1); best = Math.min(best, Math.hypot(dx, dy)); } } return best; };
const FEAT = { id: 'tf', kind: 'ruin', x: 36, y: 24, w: 6, h: 6, special: true, core: true, monolith: true };
const montar = (mine, foes, o = {}) => { const s = game(mine, foes, { f: ['empire', 'orcs'], phase: 'combat' }); s.terrain = s.terrain.filter((t) => !t.special); s.terrain.push({ ...FEAT, ...(o.feat || {}) }); return s; };
// pone la unidad al este del rasgo con el hueco (borde a borde) pedido
const aHueco = (u, g, lado = 1) => { put(u, 36 + lado * (3 + g + 2), 24, Math.PI / 2); for (let k = 0; k < 40; k++) { const d = distRect(G.corners(u), FEAT); u.x += lado * (g - d); if (Math.abs(g - d) < 1e-4) break; } return distRect(G.corners(u), FEAT); };
const quien = (s) => { const c = R.herdCtl(s, s.terrain.find((t) => t.id === 'tf')); return c ? c.owner : null; };
// ── 1. Una sola unidad: FU ≥ 5, no huye, hueco ≤ 6" ──
for (const mod of [4, 5, 20]) for (const flee of [false, true]) for (const g of [0, 3, 5.9, 6, 6.1, 9]) {
  const s = montar([{ type: 'state_troops', models: 20 }], [{ type: 'orc_boyz', models: 10 }]); const u = s.units.find((x) => x.owner === 0); u.models = u.startModels = u.wounds = mod; u.fleeing = flee; const f = s.units.find((x) => x.owner === 1); put(f, 70, 3, 0); const real = aHueco(u, g); cur(s);
  eq(`Proximidad: FU ${mod}, ${flee ? 'huyendo' : 'normal'}, hueco ${real.toFixed(2)}"`, mod >= 5 && !flee && real <= 6 + 1e-6 ? 0 : null, quien(s)); }
// ── 2. Dos unidades enemigas: manda la más cercana; empate = disputado; la huyendo o con FU < 5 no cuenta ──
for (const [gA, gB, esp] of [[2, 4, 0], [4, 2, 1], [3, 3, null], [5.9, 6.1, 0], [6.1, 5.9, 1], [7, 8, null]]) {
  const s = montar([{ type: 'state_troops', models: 20 }], [{ type: 'state_troops', models: 20 }]); const a = s.units.find((x) => x.owner === 0), b = s.units.find((x) => x.owner === 1); aHueco(a, gA, 1); aHueco(b, gB, -1); cur(s);
  const dA = distRect(G.corners(a), FEAT), dB = distRect(G.corners(b), FEAT); const e = dA > 6 + 1e-6 && dB > 6 + 1e-6 ? null : dA > 6 + 1e-6 ? 1 : dB > 6 + 1e-6 ? 0 : Math.abs(dA - dB) < 1e-3 ? null : dA < dB ? 0 : 1;
  eq(`Dos enemigas a ${dA.toFixed(2)}" y ${dB.toFixed(2)}"`, e, quien(s)); }
{ const s = montar([{ type: 'state_troops', models: 20 }], [{ type: 'state_troops', models: 20 }]); const a = s.units.find((x) => x.owner === 0), b = s.units.find((x) => x.owner === 1); aHueco(a, 2, 1); aHueco(b, 4, -1); a.fleeing = true; cur(s); eq('La más cercana huye: controla la otra', 1, quien(s)); a.fleeing = false; a.models = a.startModels = a.wounds = 4; eq('La más cercana con FU 4: controla la otra', 1, quien(s)); }
// ── 3. Puntos de Victoria al final de la batalla: +50 PV; Command & Control: +200 PV más ──
for (const scn of ['glory', 'tower']) for (const g of [2, 7]) {
  const s = montar([{ type: 'state_troops', models: 20 }], [{ type: 'orc_boyz', models: 10 }]); s.scn = scn; if (scn === 'tower') s.obj = R.SCENARIOS.tower.obj; const u = s.units.find((x) => x.owner === 0); const f = s.units.find((x) => x.owner === 1); put(f, 70, 3, 0); const real = aHueco(u, g); cur(s);
  const antes = [...s.objVP]; R.finish(s, []); const dif = s.objVP[0] - antes[0];
  eq(`PV por el rasgo (${scn}, hueco ${real.toFixed(1)}")`, real <= 6 ? 50 + (scn === 'tower' ? 200 : 0) : 0, dif); eq(`PV del rival por el rasgo (${scn})`, 0, s.objVP[1] - antes[1]); }
// ── 4. Ocupación (Torre / Ruinas oscuras): +100 PV al ocupante ──
for (const [kind, flag] of [['torre', 'tower'], ['ruinas oscuras', 'dark']]) for (const ocupa of [true, false]) {
  const s = montar([{ type: 'state_troops', models: 10 }], [{ type: 'orc_boyz', models: 10 }], { feat: { [flag]: true, monolith: false } }); const u = s.units.find((x) => x.owner === 0); put(u, 36, 30, 0); if (ocupa) u.garrison = 'tf'; cur(s);
  const antes = s.objVP[0]; R.finish(s, []); eq(`Ocupación de ${kind}: ${ocupa ? 'ocupa' : 'a las puertas'}`, ocupa ? 100 : 0, s.objVP[0] - antes); }
// ── 5. Torre solitaria con Ruinas oscuras / Torre ocupadas: +100 PV del rasgo y +200 PV del escenario ──
for (const [kind, flag] of [['torre', 'tower'], ['ruinas oscuras', 'dark']]) for (const ocupa of [true, false]) {
  const s = montar([{ type: 'state_troops', models: 10 }], [{ type: 'orc_boyz', models: 10 }], { feat: { [flag]: true, monolith: false } }); s.scn = 'tower'; s.obj = R.SCENARIOS.tower.obj; const u = s.units.find((x) => x.owner === 0); put(u, 36, 30, 0); if (ocupa) u.garrison = 'tf'; cur(s);
  const antes = s.objVP[0]; R.finish(s, []); eq(`Torre solitaria con ${kind}: ${ocupa ? 'ocupa' : 'a las puertas'}`, ocupa ? 300 : 0, s.objVP[0] - antes); }
console.log(`Rasgos especiales: ${n} comprobaciones, ${fallos} fallos`);
if (fallos || n < 60) process.exit(1);
