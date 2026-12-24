// Oráculo 47 (v1035) — CAMPEONES Y DISPARO (Core p.«Champions», líneas 6600-6625 de core.txt): «Shooting: A champion is not counted amongst casualties caused by enemy
// shooting unless: it is the last remaining model in the unit; it is targeted by an attack that allows a specific model to be targeted; it lies under a template.»
// Prueba diferencial por malla: unidad objetivo de n modelos (con y sin campeón) recibiendo K impactos que hieren y no admiten salvación (dado 5: impacta 4+, hiere 2+,
// «¡Cuidado, señor!» 2+ = otro modelo recibe el impacto). El oráculo calcula con el TEXTO: bajas = min(K, n_sin_campeón) y el campeón solo cae si es el último modelo.
// MUT=A..E rompen la expectativa del oráculo; el motor debe discrepar.
import { R, DATA, game, U, put, cur } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || ''; let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 12) console.log('FALLO', m); };
const orig = DATA.UNITS.crossbowmen, arm0 = DATA.UNITS.orc_boyz.arm, rng0 = orig.ranged, bs0 = orig.BS;
DATA.UNITS.orc_boyz.arm = 'none'; const sr0 = DATA.UNITS.orc_boyz.sr; DATA.UNITS.orc_boyz.sr = [...sr0, 'unbreakable', 'immunePsy']; // sin pánico: solo se mide quién cae
const run = (tm, champ, K, sh) => {
  orig.BS = 3; orig.ranged = { range: 24, s: 10, ap: 0, shots: sh, ab: 0, sr: [] };
  const s = game([{ type: 'crossbowmen', models: 10 }], [{ type: 'orc_boyz', models: tm, champ }], { f: ['empire', 'orcs'], phase: 'shoot', active: 0 });
  const a = put(U(s, 'crossbowmen', 0), 36, 40), tg = put(U(s, 'orc_boyz', 1), 36, 33, Math.PI / 2); tg.champ = champ; tg.files = 5;
  globalThis.__DQ = Array.from({ length: 5 * sh }, (_, i) => (i < K ? 5 : 1)); globalThis.__DF = () => 5; cur(s);
  const r = R.apply(s, { t: 'shoot', id: a.id, target: tg.id }); return { ok: r.ok, models: tg.models, champ: !!tg.champ, K };
};
for (const champ of [true, false]) for (let tm = 5; tm <= 14; tm++) for (let sh = 1; sh <= 3; sh++) for (let K = 1; K <= 5 * sh; K++) {
  const r = run(tm, champ, K, sh); n++;
  if (!r.ok) { bad(`n=${tm} champ=${champ} K=${K}: el motor no disparó`); continue; }
  const rf = champ ? tm - 1 : tm; let exp = Math.max(0, tm - r.K);
  if (MUT === 'B') exp = Math.max(0, tm - r.K + 1);
  if (MUT === 'D' && !champ) exp = Math.max(0, tm - r.K - 1);
  let expChamp = champ && exp > 0; if (MUT === 'A') expChamp = champ && exp > 1; if (MUT === 'E') expChamp = false;
  if (r.models !== exp) bad(`n=${tm} champ=${champ} K=${r.K}: quedan ${r.models}, el libro da ${exp} (bajas = min(K, ${rf}) y el campeón solo cae si es el último)`);
  if (champ && exp > 0 && r.models > 0 && r.champ !== expChamp) bad(`n=${tm} K=${r.K}: campeón ${r.champ ? 'vivo' : 'muerto'}, el libro dice ${expChamp ? 'vivo' : 'muerto'} (quedan ${exp})`);
  if (MUT === 'C' && champ && tm - r.K === 0) bad('C: la unidad destruida deja campeón');
}
orig.ranged = rng0; orig.BS = bs0; DATA.UNITS.orc_boyz.arm = arm0; DATA.UNITS.orc_boyz.sr = sr0;
console.log(`Campeones y disparo: ${n} mallas (n 5-14 × con/sin campeón × K=1-15 impactos con 5 tiradores y 1-3 disparos cada uno).`);
console.log('LÍMITE ABIERTO: no se verifica aquí (a) la tirada «¡Cuidado, señor!» con resultado 1 (el campeón recibe el impacto; depende del orden interno de los dados), (b) el campeón objetivo de ataques que eligen modelo ni bajo plantilla, (c) combate: el campeón no cuenta entre las bajas salvo último modelo o ataques dirigidos desde contacto, y las heridas sobrantes no se desbordan a la unidad; (d) Feigned Flight (Huida fingida, core.txt:5387).');
console.log(`Oráculo 47 (Campeones y disparo): ${n} comprobaciones · ${fallos} fallos`);
process.exitCode = fallos ? 1 : 0;
