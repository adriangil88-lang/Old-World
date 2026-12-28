// Oráculo 106 (independiente) — Ceder terreno y Retroceder en buen orden (Core p.134 «Give Ground / Fall Back In Good Order»).
// Libro: ceder terreno = mover 2" directamente alejándose del enemigo sin girar ni pivotar; retroceder = mover como una unidad en huida pero con tirada de huida de «dos D6 descartando la más baja»
// (= el mayor de los dos) y reagrupándose automáticamente al final (sin poder cargar ese turno). La huida normal = 2D6 (Core p.132).
// MUT=D: el retroceso suma ambos dados / G: ceder terreno 3" / R: no se reagrupa → el oráculo debe fallar.
import { R, DATA, game, U, engage, charged, fight, dice, diceAll, msgs, cur } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || '';
let nR = 0, nC = 0, n = 0, fallos = 0, vacios = 0; const bad = (m) => { if (fallos++ < 20) console.log('FALLO', m); };
const O = DATA.UNITS.orc_boyz, Ld0 = O.Ld, sr0 = O.sr; O.sr = sr0.filter((x) => x !== 'warband');
const montar = (ld, nW, nL) => { O.Ld = ld; const s = game([{ type: 'state_troops', models: nW, std: true }], [{ type: 'orc_boyz', models: nL }], { f: ['empire', 'orcs'] }); const a = U(s, 'state_troops'), d = U(s, 'orc_boyz'); engage(s, a, d, 'front'); charged(s, a, d); return { s, a, d }; };
// calibrar el número de dados anteriores a la tirada de ruptura
let K = -1; for (let k = 0; k <= 80 && K < 0; k++) { const { s } = montar(7, 10, 10); cur(s); dice(...Array(k).fill(1), 3, 4); diceAll(1); if (/ruptura 7\+/.test(msgs(fight(s)))) K = k; }
if (K < 0) { console.log('sin calibrar'); process.exit(2); }
for (const ld of [7, 9]) for (const nat of [[3, 4], [4, 4], [5, 3]]) { if (nat[0] + nat[1] > ld) continue; for (let a2 = 1; a2 <= 6; a2++) for (let b2 = 1; b2 <= 6; b2++) {
  const { s, a, d } = montar(ld, 10, 10); cur(s); const y0 = d.y, x0 = d.x, f0 = d.face; dice(...Array(K).fill(1), nat[0], nat[1], a2, b2); diceAll(1);
  const t = msgs(fight(s)), r = /ruptura (\d+)\+(-?\d+) contra Ld (\d+)/.exec(t), m = /Combate: .*? (\d+) – (\d+) /.exec(t); if (!r || !m || +m[1] <= +m[2]) { vacios++; continue; }
  const diff = +m[1] - +m[2], resultado = /retrocede en buen orden/.test(t) ? 'retrocede' : /cede terreno/.test(t) ? 'cede' : /→ rompe|huye/.test(t) ? 'rompe' : '?'; if (nat[0] + nat[1] + diff <= ld) { // debe ceder terreno
    nC++; n++; const u = U(s, 'orc_boyz'); const dist = Math.hypot(u.x - x0, u.y - y0), want = MUT === 'G' ? 3 : 2; if (resultado !== 'cede') bad(`cede: resultado ${resultado}`); else { if (Math.abs(dist - want) > 0.05) bad(`ceder terreno: se mueve ${dist.toFixed(2)}", libro ${want}"`); if (Math.abs(u.face - f0) > 0.01) bad('ceder terreno: la unidad gira (el libro: sin pivotar)'); } continue; }
  if (resultado !== 'retrocede') { vacios++; continue; }
  nR++; n += 4; const u = U(s, 'orc_boyz'); const want = MUT === 'D' ? a2 + b2 : Math.max(a2, b2), dist = Math.hypot(u.x - x0, u.y - y0);
  if (Math.abs(dist - want) > 0.1 && !(u.fleeing === undefined)) bad(`retroceso con dados ${a2},${b2}: recorre ${dist.toFixed(2)}", libro ${want}" (el mayor)`);
  if (u.fleeing === (MUT !== 'R') || (MUT === 'R' && !u.fleeing)) bad('retroceso: la unidad sigue huyendo (el libro: se reagrupa automáticamente)');
  if (!u.noCharge) bad('retroceso: puede cargar tras reagruparse (el libro: no)');
  if (Math.abs(u.x - x0) > 0.01 && Math.sign(u.y - y0) === Math.sign(y0 - a.y) === false) bad('retroceso: no se aleja del enemigo');
} }
O.Ld = Ld0; O.sr = sr0;
console.log('Cubierto: ceder terreno (2" sin pivotar) y retroceder en buen orden (mayor de dos D6, reagrupa sin poder cargar) en 6 tiradas de ruptura × 36 pares de dados.');
console.log(`Oráculo 106 (retroceso): ${n} comprobaciones · ${fallos} fallos (${nC} cesiones, ${nR} retrocesos, ${vacios} no aplicables)`); process.exit(fallos ? 1 : 0);
