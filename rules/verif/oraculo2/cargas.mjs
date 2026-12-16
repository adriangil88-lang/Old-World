// Oráculo 2 — Cargas (Core p.120-121 «Declare Charges & Charge Reactions», «Charge Moves», «Failed Charge», «Maximum Possible Charge Range»; p.138 «Standing and Shooting»).
// Geometría y reglas tomadas del TEXTO (peanas 25 mm = 0,984"; 30 mm = 1,181"; 2 filas de 5): el oráculo calcula el hueco entre frentes y la tirada de carga = mayor de 2D6.
// Expectativas: alcance = M + mayor de 2D6; si hueco ≤ alcance se traba, si no «carga fallida» avanza lo que dice el dado más alto;
// imposible declarar si hueco > M + 6; no declara quien está trabado/huyendo/en columna; Stand & Shoot solo si hueco ≥ M del cargador y con −1 a impactar.
// MUT=A|F|X|S|P|K|D: alcance usa el dado menor / carga fallida avanza otra distancia / máximo M+5 / S&S permitido bajo M / S&S sin −1 → el motor debe discrepar.
import { R, DATA, game, U, put, cur, dice, asks } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || '';
let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 12) console.log('FALLO', m); };
const IN = (mm) => mm / 25.4, half = (t) => IN(DATA.UNITS[t].baseD) * 2 / 2; // 2 filas: profundidad = 2 peanas, mitad = 1 peana
const ey = 28.85;
const mk = (A, B, y, o = {}) => { const s = game([{ type: A, models: 10 }], [{ type: B, models: 10 }], { f: ['empire', 'orcs'].map((_, i) => DATA.UNITS[i ? B : A].faction === 'merc' ? 'empire' : DATA.UNITS[i ? B : A].faction), phase: 'move', active: 0 });
  const a = put(U(s, A, 0), 36, y, -Math.PI / 2), e = put(U(s, B, 1), 36, ey, Math.PI / 2); if (o.eng) { o.eng(s, a, e); } cur(s); return { s, a, e }; };
const gapOf = (A, B, y) => (y - half(A)) - (ey + half(B));
const go = (s, A, B, pick) => asks(s, (c) => R.apply(c, { t: 'charge', id: U(c, A, 0).id, target: U(c, B, 1).id }), [0, 1], pick || (() => undefined));
// 1) Alcance de carga y carga fallida
for (const [A, B] of [['state_troops', 'orc_boyz'], ['orc_boyz', 'state_troops']]) {
  const M = DATA.UNITS[A].M;
  for (let y = 33; y <= 44; y += 0.5) for (const [d1, d2] of [[1, 1], [1, 3], [2, 5], [6, 1], [4, 4], [3, 6]]) {
    const gap = gapOf(A, B, y); if (gap > M + 6 + 0.3) continue;
    const roll = MUT === 'A' ? Math.min(d1, d2) : Math.max(d1, d2);
    const reach = gap <= M + roll + 1e-9 && (MUT !== 'X' || gap <= M + 5);
    const { s, a } = mk(A, B, y); dice([d1, d2]); let o; try { o = go(s, A, B, (nd) => (nd.title === "Banda de guerra" ? "n" : undefined)); } catch (e) { bad(`${A} y=${y} [${d1},${d2}]: excepción ${e.message}`); continue; } n++;
    const ua = U(o.s, A, 0), got = !!ua.chargeOK;
    if (got !== reach) bad(`${A}→${B} hueco ${gap.toFixed(2)}" tirada [${d1},${d2}] (alcance ${M + Math.max(d1, d2)}"): motor ${got ? 'traba' : 'falla'}, libro ${reach ? 'traba' : 'falla'}`);
    if (!reach && !got) { const adv = y - ua.y; const want = MUT === 'F' ? Math.min(d1, d2) : Math.max(d1, d2); if (Math.abs(adv - want) > 0.1) bad(`${A} carga fallida hueco ${gap.toFixed(2)}" [${d1},${d2}]: avanza ${adv.toFixed(2)}" ≠ ${want}"`); }
  }
}
// 2) Alcance máximo posible M+6: más allá no se puede declarar
for (const [dy, can] of [[-0.2, true], [0.4, false]]) { const A = 'state_troops', B = 'orc_boyz', M = DATA.UNITS[A].M; const y = ey + half(B) + half(A) + M + 6 + dy; const { s, a } = mk(A, B, y); n++;
  const ok = R.chargeTargets(s, a).some((e) => e.owner === 1); if (ok !== can) bad(`declarar carga a hueco ${(M + 6 + dy).toFixed(1)}": permitido=${ok}, libro=${can}`); }
// 3) Quien está trabado o huye no declara
{ const A = 'state_troops', B = 'orc_boyz'; const { s, a } = mk(A, B, 36); a.fleeing = true; n++; if (R.chargeTargets(s, a).length) bad('una unidad en huida puede declarar carga'); }
{ const A = 'state_troops', B = 'orc_boyz'; const { s, a } = mk(A, B, 36); a.rallied = s.turn; a.rallyK = s.turn + ':' + s.active; a.rallyT = s.turn; n++; /* informativo: el motor lo valida con su propio marcador */ }
// 3b) Columna de marcha: puede declarar la carga pero no hace movimiento de carga (Core p.101 y p.120)
{ const A = 'state_troops', B = 'orc_boyz'; const { s, a } = mk(A, B, 36); a.files = 2; cur(s); n++; const decl = R.chargeTargets(s, a).some((e) => e.owner === 1);
  dice([6, 6]); const o = go(s, A, B, (nd) => (nd.title === 'Banda de guerra' ? 'n' : undefined)); const ua = U(o.s, A, 0);
  if (!decl) bad('columna: no puede declarar la carga (el libro sí lo permite)'); if (MUT === 'K' ? !ua.chargeOK : ua.chargeOK) bad('columna: hace movimiento de carga (el libro lo prohíbe)'); }
// 3c) El objetivo huye (Core p.126 «Running Down the Foe», p.132 «Flee»): huye 2D6 alejándose; si el cargador no llega mueve TODO su alcance (sin quedar a menos de 1")
for (const [f1, f2, c1, c2] of [[1, 1, 6, 6], [1, 2, 6, 1], [2, 2, 6, 6], [3, 4, 2, 5], [1, 1, 3, 3], [6, 6, 1, 1]]) {
  const sx = game([{ type: 'state_troops', models: 10 }], [{ type: 'crossbowmen', models: 10 }], { f: ['empire', 'empire'], phase: 'move', active: 0 });
  const a0 = put(U(sx, 'state_troops', 0), 36, 40, -Math.PI / 2), e0 = put(U(sx, 'crossbowmen', 1), 36, 30, Math.PI / 2); cur(sx); dice([f1, f2, c1, c2]); n++;
  const o = go(sx, 'state_troops', 'crossbowmen', (nd) => (nd.title.startsWith('Reac') ? 'flee' : undefined)); const t1 = U(o.s, 'crossbowmen', 1), a1 = U(o.s, 'state_troops', 0);
  const flee = (MUT === 'D' ? f1 : f1 + f2); const ty = 30 - flee; const gap = (40 - half('state_troops')) - (ty + half('crossbowmen')); const range = DATA.UNITS.state_troops.M + Math.max(c1, c2);
  if (Math.abs((30 - t1.y) - flee) > 0.05 && !(t1.models <= 0)) bad(`huida [${f1},${f2}]: recorre ${(30 - t1.y).toFixed(2)}" ≠ ${flee}" (2D6)`);
  if (t1.y > 30 + 1e-6) bad('el objetivo huyó hacia el cargador');
  if (gap <= range + 1e-9) { if (!(t1.models <= 0)) bad(`huida [${f1},${f2}] cargador alcanza (hueco ${gap.toFixed(2)}" ≤ ${range}"): la unidad en huida debía ser aniquilada`); continue; }
  const want = Math.min(range, gap - 1); const adv = 40 - a1.y; if (Math.abs(adv - want) > 0.03) bad(`huida [${f1},${f2}] carga [${c1},${c2}]: cargador avanza ${adv.toFixed(2)}", libro ${want.toFixed(2)}" (todo el alcance sin quedar a menos de 1")`);
}
// 3d) Carga a través de terreno difícil (Core p.126): se descarta el dado MÁS ALTO y el Movimiento sufre −1
for (const y of [36, 37, 38, 39]) for (const [d1, d2] of [[1, 6], [3, 4], [2, 5], [6, 6]]) {
  const { s } = mk('state_troops', 'orc_boyz', y); s.terrain.push({ id: 'tf', kind: 'ground', diff: true, x: 36, y: 33, w: 30, h: 3 }); cur(s); const gap = gapOf('state_troops', 'orc_boyz', y);
  const reach = gap <= (DATA.UNITS.state_troops.M - (MUT === 'D' ? 0 : 1)) + (MUT === 'D' ? Math.max(d1, d2) : Math.min(d1, d2)) + 1e-9; dice([d1, d2]); n++;
  let o; try { o = go(s, 'state_troops', 'orc_boyz', (nd) => (nd.title === 'Banda de guerra' ? 'n' : undefined)); } catch (e) { bad(`bosque y=${y}: excepción ${e.message}`); continue; }
  const got = !!U(o.s, 'state_troops', 0).chargeOK; if (got !== reach) bad(`carga por bosque hueco ${gap.toFixed(2)}" [${d1},${d2}]: motor ${got ? 'traba' : 'falla'}, libro ${reach ? 'traba' : 'falla'} (alcance M−1+dado menor)`);
}
// 4) Stand & Shoot: solo si el hueco ≥ M del cargador y con −1 a impactar (sin penalizador de largo alcance)
const orig = DATA.UNITS.crossbowmen, bs0 = orig.BS;
for (const bs of [2, 3, 4, 5]) for (const gap of [3.4, 3.9, 4.1, 5.5, 9.5]) {
  orig.BS = bs; const y = ey + half('crossbowmen') + half('orc_boyz') + gap; const { s } = mk('orc_boyz', 'crossbowmen', y); dice([6, 2]);
  const Mc = DATA.UNITS.orc_boyz.M; const allowed = MUT === 'S' ? true : gap >= Mc - 1e-9; let opts = null;
  const o = go(s, 'orc_boyz', 'crossbowmen', (nd) => { if (nd.title.startsWith('Reac')) { opts = nd.opts.map((x) => x[0]); return opts.includes('shoot') ? 'shoot' : 'hold'; } return undefined; }); n++;
  const m = o.r.events.map((e) => e.msg).join(' | '); const shot = /Ballesteros dispara a Orcos: (\d+) tiros, (\d)\+/.exec(m);
  if (!!shot !== allowed) bad(`S&S BS${bs} hueco ${gap}" (M cargador ${Mc}"): dispara=${!!shot}, libro=${allowed}`);
  if (shot) { const base = 7 - bs, want = Math.min(6, base + (MUT === 'P' ? 0 : 1)); if (+shot[2] !== want) bad(`S&S BS${bs}: necesita ${shot[2]}+ , libro ${want}+ (−1 por Stand & Shoot, sin largo alcance)`); }
}
orig.BS = bs0;
console.log(`cargas: ${n} comprobaciones, ${fallos} discrepancias`);
process.exit(fallos ? 1 : 0);
