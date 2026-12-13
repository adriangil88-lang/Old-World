// v914 H7 (reconstruida) — Alzar a los Muertos (Legacy Vampiros, rules/new/leg_vampires.txt:1230-1245): «Place a unit of 2D3 Risen Zombies on the battlefield anywhere completely within 12" of this model, but not within 1" of any enemy models. This unit cannot declare a charge during the turn in which it was raised.»
import { GEOM } from '../lib.mjs';
import { T, R, DATA, game, U, ok, eq, dice, diceAll, put, cur, msgs } from '../lib2.mjs';
const SRC = 'rules/new/leg_vampires.txt:1230-1245';
const mk = (enemyAt) => {
  const s = game([{ type: 'vc_necromancer', models: 1 }], [{ type: 'orc_boyz', models: 10 }], { f: ['vc', 'empire'.replace('empire', 'orcs')], phase: 'strategy', active: 0 });
  const n = U(s, 'vc_necromancer', 0), e = U(s, 'orc_boyz', 1); n.spells = ['raise_dead']; put(n, 36, 40); put(e, enemyAt?.x ?? 36, enemyAt?.y ?? 26, Math.PI / 2); cur(s); return { s, n, e };
};
const cast = (s, n) => { s.units.filter((u) => u.owner === 0).forEach((u) => { u.casted = []; }); n.mp = n.mp || 0; return R.apply(s, { t: 'cast', id: n.id, spell: 'raise_dead', target: n.id }); };
const risen = (s) => s.units.filter((u) => u.type === 'vc_risen');
T('v914-alzar-2d3-zombis', SRC, 'Alzar a los Muertos coloca una unidad de 2D3 Zombis Resucitados (con dados 2+3 = 5 modelos)', () => {
  const { s, n } = mk(); dice(6, 6, 2, 3); diceAll(6); const r = cast(s, n); ok(r.ok !== false, 'no se lanzó: ' + JSON.stringify(r).slice(0, 160));
  const z = risen(s); if (!z.length) { ok(false, 'no apareció ninguna unidad: ' + msgs(r.events || [])); return; } eq(z[0].models, 5, 'D3 (2) + D3 (3) = 5 modelos');
});
T('v914-alzar-completamente-a-12', SRC, 'La unidad queda COMPLETAMENTE a 12" o menos del lanzador (todas las esquinas de su peana de unidad)', () => {
  for (const sd of [[1, 2], [3, 4], [5, 6]]) { const { s, n } = mk(); dice(6, 6, ...sd); diceAll(6); cast(s, n); const z = risen(s)[0]; ok(!!z, 'sin unidad'); if (!z) continue;
    const P = R.modelPts(z), bw = z.baseW / 25.4 / 2; for (const p of P) ok(Math.hypot(p.x - n.x, p.y - n.y) - bw * Math.SQRT2 <= 12 + 0.3, `modelo a ${Math.hypot(p.x - n.x, p.y - n.y).toFixed(1)}" del lanzador`); }
});
T('v914-alzar-no-a-1-pulgada-de-enemigos', SRC, 'Ningún modelo de la unidad queda a menos de 1" de un enemigo, aunque el enemigo esté pegado al lanzador', () => {
  const { s, n, e } = mk({ x: 36, y: 36 }); dice(6, 6, 3, 3); diceAll(6); cast(s, n); const z = risen(s)[0]; ok(!!z, 'debería encontrar hueco a >1" del enemigo');
  if (z) { const A = R.modelPts(z), B = R.modelPts(e), ba = z.baseW / 25.4 / 2, bb = e.baseW / 25.4 / 2; for (const a of A) for (const b of B) ok(Math.hypot(a.x - b.x, a.y - b.y) - ba - bb >= 1 - 0.01, 'distancia entre peanas < 1"'); }
});
T('v914-alzar-no-puede-cargar', SRC, '«This unit cannot declare a charge during the turn in which it was raised»', () => {
  const { s, n } = mk(); dice(6, 6, 3, 3); diceAll(6); cast(s, n); const z = risen(s)[0]; ok(!!z, 'sin unidad'); if (z) ok(z.noCharge === true, 'la unidad resucitada puede cargar');
});
// «not within 1" of any enemy models»: «within 1"» incluye exactamente 1" (a X" o menos) → a 1,00" del enemigo NO es legal; a más de 1" sí.
T('v914-alzar-exactamente-1-pulgada-no-es-legal', SRC, 'Manual: a 1" o menos del enemigo la colocación se rechaza («within 1"» = 1" o menos); a más de 1" se acepta', () => {
  const { s, n, e } = mk({ x: 36, y: 22 }); put(n, 36, 31); cur(s); s.manualReloc = [true, false]; dice(6, 6, 2, 3); diceAll(6); cast(s, n); const z = risen(s)[0]; ok(!!z, 'sin unidad'); if (!z) throw new Error('sin unidad');
  const dist = (y) => GEOM.unitDist({ ...z, x: 36, y, face: z.face }, e);
  let lo = 22, hi = 36; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (dist(m) > 1) hi = m; else lo = m; } // hi: primera y con distancia > 1; lo: última con distancia ≤ 1 (justo 1,00")
  ok(Math.abs(dist(lo) - 1) < 1e-6, 'montaje: distancia exacta 1,00": ' + dist(lo));
  const rBad = R.apply(s, { t: 'relocate', id: z.id, x: 36, y: lo, face: z.face }); ok(rBad.ok === false, 'a justo 1,00" se aceptó');
  const rOk = R.apply(s, { t: 'relocate', id: z.id, x: 36, y: hi + 0.02, face: z.face }); ok(rOk.ok !== false, 'a >1" se rechazó: ' + (rOk.error || ''));
});
T('v914-alzar-auto-a-justo-1-pulgada-se-descarta', SRC, 'Colocación automática: el primer hueco candidato a justo 1,00" del enemigo se descarta y la unidad queda a más de 1"', () => {
  const run = (enemyY) => { const { s, n, e } = mk({ x: 36, y: enemyY }); dice(6, 6, 2, 3); diceAll(6); cast(s, n); return { s, n, e, z: risen(s)[0] }; };
  const a = run(5); ok(!!a.z, 'sin unidad (control)'); if (!a.z) throw new Error('sin unidad (control)'); const P = { x: a.z.x, y: a.z.y, face: a.z.face };
  // coloca al enemigo (peana por el eje y) a distancia exacta 1" de la unidad en P
  const probe = mk({ x: 36, y: 5 }); const zz = { ...a.z, ...P }; const ee = probe.e; let lo = P.y - 20, hi = P.y; // enemigo por debajo de P en y
  const dd = (ey) => GEOM.unitDist(zz, { ...ee, x: P.x, y: ey }); for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (dd(m) > 1) lo = m; else hi = m; }
  const ey = hi; ok(Math.abs(dd(ey) - 1) < 1e-6, 'montaje: enemigo a 1,00" del hueco candidato (' + dd(ey).toFixed(6) + ')');
  const b = run(ey); ok(!!b.z, 'debe encontrar otro hueco'); if (b.z) { ok(Math.hypot(b.z.x - P.x, b.z.y - P.y) > 0.01, 'colocó la unidad justo a 1" del enemigo'); ok(GEOM.unitDist(b.z, b.e) > 1, 'distancia final ' + GEOM.unitDist(b.z, b.e).toFixed(4)); }
});
