// Oráculo 2 — Pánico «Fled Through» (Core p.160 «Panic Tests» + p.133 «Fleeing Through Friendly Units» + p.145 «Skirmishers & Panic»):
//  • Una unidad debe hacer un chequeo de Pánico si una unidad amiga se mueve a través de ella huyendo o retrocediendo en buen orden
//  • Si lo falla huye directamente alejándose de la unidad enemiga más cercana que NO esté huyendo; puede encadenarse (la que huye atraviesa a otra)
//  • Excepciones del texto: las unidades que ya huyen o están trabadas no hacen el chequeo; los Escaramuzadores que huyen a través de unidades en formación no causan Pánico (sí a otros Escaramuzadores)
//  • El chequeo es de Liderazgo: 2D6 ≤ Ld, doble 6 siempre falla, doble 1 siempre pasa
import { R, DATA } from '../auto/behavior/engine.mjs';
import { game, U, put, cur, dice, diceAll, msgs, engage } from '../auto/behavior/lib3.mjs';
let n = 0, fallos = 0; const bad = (m) => { fallos++; if (fallos < 30) console.log('FALLO', m); };
const eq = (m, esp, got) => { n++; if (esp !== got) bad(`${m}: libro ${esp} motor ${got}`); };
const pasaLd = (a, b, ld) => (a === 1 && b === 1) ? true : (a === 6 && b === 6) ? false : a + b <= ld;
const Ld0 = DATA.UNITS.state_troops.Ld;
// X (amigo que huye) atraviesa a Y; el enemigo más cercano que no huye está al este; un enemigo que huye está más cerca, al sur
const montar = (o = {}) => {
  const s = game([{ type: o.xSk ? 'emp_archers' : 'state_swords', models: 20 }, { type: o.ySk ? 'emp_archers' : 'state_troops', models: 20 }, { type: 'state_troops', models: 20 }], [{ type: 'orc_boyz', models: 20 }, { type: 'orc_boyz', models: 10 }], { f: ['empire', 'orcs'], phase: 'move' });
  const [X, Y, Z] = s.units.filter((u) => u.owner === 0), [E1, E2] = s.units.filter((u) => u.owner === 1);
  for (const u of [X, Y, Z, E1, E2]) { u.champ = 0; u.mus = 0; u.std = 0; }
  put(X, 36, 22, Math.PI / 2); put(Y, o.yx ?? 36, 32, Math.PI / 2); put(Z, o.zx ?? 23, 32, Math.PI / 2); put(E1, 62, 32, -Math.PI / 2); put(E2, 36, 44, -Math.PI / 2); E2.fleeing = true; X.startModels = 20; Y.startModels = o.yStart ?? 20; Y.models = 20;
  if (o.xFlee !== false) X.fleeing = true; if (o.yFlee) Y.fleeing = true;
  cur(s); return { s, X, Y, Z, E1, E2 };
};
const tipo = (u) => u.type;
const TIPOS = ['state_troops', 'state_swords', 'emp_archers']; const Ld00 = TIPOS.map((t) => DATA.UNITS[t].Ld); const setLd = (ld) => TIPOS.forEach((t, i) => { DATA.UNITS[t].Ld = ld ?? Ld00[i]; });
const correr = (o, ld, a, b) => { setLd(ld); try { const { s, X, Y, Z, E1 } = montar(o); if (o.enganchada) { engage(s, Y, E1, 'front'); put(X, Y.x, Y.y - 12, Math.PI / 2); } dice(a, b, ...(o.extra || [])); diceAll(3); const y0 = { x: Y.x, y: Y.y }, ev = []; R.pushAway(s, X, o.dir ?? Math.PI / 2, 10, ev); return { t: msgs(ev), Y, Z, y0, ev }; } finally { setLd(null); } };
const hizoTest = (t) => /pánico/.test(t) && /(retrocede|huyendo)/.test(t) || /supera el pánico/.test(t);
const falla = (t) => /(retrocede en buen orden|sale huyendo) por el pánico \(atravesado/.test(t);
// ── 1. Ld 3-10 × 36 tiradas: chequeo de Liderazgo de la unidad atravesada ──
for (let ld = 3; ld <= 10; ld++) for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) {
  const r = correr({}, ld, a, b);
  eq(`atravesada Ld${ld} dados ${a}+${b}: falla y se aleja`, !pasaLd(a, b, ld) ? 'huye' : 'aguanta', falla(r.t) ? 'huye' : 'aguanta');
}
// ── 2. Dirección: huye alejándose del enemigo más cercano que NO huye (E1 al este); el que huye (E2, más cerca, al sur) no cuenta ──
{ const r = correr({}, 7, 6, 5); eq('huye hacia el oeste (lejos de E1, que no huye)', 'oeste', r.Y.x < r.y0.x - 1 ? 'oeste' : 'otro'); eq('no se aparta del enemigo que huye (sin deriva vertical)', 'sí', Math.abs(r.Y.y - r.y0.y) < 1 ? 'sí' : 'no'); }
// ── 3. Quién hace el chequeo: sí/no ──
const caso = (nom, o, esp) => { const r = correr(o, 7, 6, 5); eq(nom, esp ? 'sí' : 'no', falla(r.t) ? 'sí' : 'no'); };
caso('unidad en el camino: sí', {}, true);
caso('unidad fuera del camino (x=50): no', { yx: 50 }, false);
caso('unidad que ya huye: no', { yFlee: true }, false);
caso('unidad trabada en combate: no', { enganchada: true }, false);
caso('quien se mueve no huye: no hay Pánico', { xFlee: false }, false);
caso('Escaramuzador que huye a través de unidad en formación: no', { xSk: true }, false);
caso('Escaramuzador que huye a través de Escaramuzadores: sí', { xSk: true, ySk: true }, true);
caso('unidad en formación huye a través de Escaramuzadores: sí', { ySk: true }, true);
// ── 4. Retroceder o huir según los modelos que le quedan (más de la mitad de los iniciales = retrocede en buen orden) ──
{ const a = correr({ yStart: 20 }, 7, 6, 5); eq('conserva > mitad: retrocede en buen orden', 'sí', /retrocede en buen orden por el pánico/.test(a.t) ? 'sí' : 'no'); const b = correr({ yStart: 50 }, 7, 6, 5); eq('conserva ≤ mitad: sale huyendo', 'sí', /sale huyendo por el pánico/.test(b.t) ? 'sí' : 'no'); }
// ── 5. Encadenado: Y huye (pasa a 10") y atraviesa a Z, que también debe hacer su chequeo (Y no estaba huyendo antes: sale huyendo) ──
{ setLd(7); try { const { s, X, Y, Z } = montar({ yStart: 50 }); dice(6, 5, 6, 4, 6, 5); diceAll(3); const ev = []; R.pushAway(s, X, Math.PI / 2, 10, ev); const t = msgs(ev); const cuentan = (t.match(/por el pánico \(atravesado/g) || []).length; eq('cadena: Y y Z hacen chequeo', 2, cuentan); const y1 = Y.x; eq('cadena: Y se aleja del enemigo', 'sí', y1 < 36 - 1 ? 'sí' : 'no'); } finally { setLd(null); } }
// ── 6. Un solo chequeo por fase aunque la atraviesen dos huidas (Core: «immediately make a Panic test» por cada unidad que la atraviesa) ──
console.log(`Pánico por unidad atravesada («Fled Through»): ${n} comprobaciones, ${fallos} fallos`);
if (fallos || n < 280) process.exit(1);
