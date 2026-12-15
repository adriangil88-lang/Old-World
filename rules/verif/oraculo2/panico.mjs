// Oráculo 2 — Pánico, Miedo y Terror (Core p.160-161 «Panic Tests», Fear y Terror de las reglas especiales; FAQ Core) recalculados desde el texto:
//  • Bajas graves (fase que no sea el Combate): más del 25 % de la Fuerza de Unidad que tenía al empezar la fase; fallar = retrocede en buen orden si queda MÁS de la mitad de los modelos iniciales, huye si queda la mitad o menos
//  • Amigo destruido (FU ≥ 5) → todas las unidades amigas a 6" o menos hacen Pánico (no las trabadas ni las que ya huyen)
//  • Miedo: para cargar contra un enemigo con Miedo y mayor FU hay que superar un chequeo de Ld; Terror: el cargado debe superar un chequeo de Ld o huye
//  • Chequeo de Ld: 2D6 ≤ Ld; doble 6 siempre falla, doble 1 siempre pasa
import { R, DATA } from '../auto/behavior/engine.mjs';
import * as G from '../../../app/js/geom.js';
import { game, U, put, cur, dice, diceAll, msgs, engage } from '../auto/behavior/lib3.mjs';
let n = 0, fallos = 0; const bad = (m) => { fallos++; if (fallos < 30) console.log('FALLO', m); };
const eq = (m, esp, got) => { n++; if (esp !== got) bad(`${m}: libro ${esp} motor ${got}`); };
const pasaLd = (a, b, ld) => (a === 1 && b === 1) ? true : (a === 6 && b === 6) ? false : a + b <= ld;
const Ld0 = DATA.UNITS.state_troops.Ld;
const nuevo = (m, ini) => { const s = game([{ type: 'state_troops', models: 20 }], [{ type: 'orc_boyz', models: 20 }], { f: ['empire', 'orcs'], phase: 'shoot' }); const u = U(s, 'state_troops', 0), e = U(s, 'orc_boyz', 1); put(u, 36, 20); put(e, 36, 40, Math.PI / 2); u.champ = 0; u.mus = 0; u.std = 0; u.startModels = ini; u.models = m; u.wounds = m; return { s, u, e }; };
// ── 1. Bajas graves por disparo ──
for (const ini of [20, 30]) for (const perd of [0, 1, 4, 5, 6, 7, 10, 14, 15, 16, 19]) for (const par of [[1, 2], [6, 5]]) {
  const fase = ini; // modelos al empezar la fase = inicio de la batalla (sin bajas previas)
  const { s, u, e } = nuevo(fase - perd, ini); u.models = fase - perd; cur(s); dice(...par); diceAll(1);
  DATA.UNITS.state_troops.Ld = 7; const ev = []; R.panicFromLosses(s, u, e, fase, ev); DATA.UNITS.state_troops.Ld = Ld0;
  const t = msgs(ev), hay = perd > 0 && perd > fase * 0.25 && perd < fase;
  const pasa = pasaLd(par[0], par[1], 7);
  let esp = !hay ? 'nada' : pasa ? 'supera' : (fase - perd) * 2 > ini ? 'retrocede' : 'huye';
  const got = /supera el pánico/.test(t) ? 'supera' : /retrocede en buen orden por el pánico/.test(t) ? 'retrocede' : /sale huyendo por el pánico/.test(t) ? 'huye' : 'nada';
  eq(`bajas ${perd}/${fase} (inicio ${ini}) dados ${par}`, esp, got);
}
// ── 2. Chequeo de Liderazgo del Pánico: Ld 2-10 × 36 tiradas ──
for (let ld = 2; ld <= 10; ld++) for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) {
  const { s, u, e } = nuevo(10, 20); cur(s); dice(a, b); diceAll(1); DATA.UNITS.state_troops.Ld = ld; const ev = []; R.panicFromLosses(s, u, e, 20, ev); DATA.UNITS.state_troops.Ld = Ld0;
  eq(`pánico Ld${ld} dados ${a}+${b}`, pasaLd(a, b, ld) ? 'supera' : 'falla', /supera el pánico/.test(msgs(ev)) ? 'supera' : 'falla');
}
// ── 3. Amigo destruido: radio de 6", FU ≥ 5, trabadas y huidas no ──
const dEdge = (s, a, b) => G.unitDist(a, b);
for (const [fu, dist, enganchada, huye, rompe] of [[5, 5.5, 0, 0, 1], [4, 5.5, 0, 0, 1], [5, 6.5, 0, 0, 1], [8, 3, 0, 1, 1], [5, 5.5, 0, 0], [5, 6.5, 0, 0], [4, 5.5, 0, 0], [6, 2, 0, 0], [6, 5.5, 1, 0], [6, 5.5, 0, 1], [10, 5.9, 0, 0], [10, 6.1, 0, 0], [3, 1, 0, 0]]) {
  const s = game([{ type: 'state_troops', models: 10 }, { type: 'state_troops', models: fu }], [{ type: 'orc_boyz', models: 10 }], { f: ['empire', 'orcs'], phase: 'shoot' });
  const us = s.units.filter((x) => x.owner === 0), f = us[0], gone = us[1]; const e = U(s, 'orc_boyz', 1);
  put(gone, 36, 20); put(e, 36, 50, Math.PI / 2); f.champ = 0; f.mus = 0; f.std = 0; put(f, 36, 20 + 3);
  // ajustar la distancia de borde a borde con un barrido
  for (let y = 20 + 3; y < 80; y += 0.01) { put(f, 36, y); if (dEdge(s, f, gone) >= dist) break; }
  if (huye) f.fleeing = true; cur(s); dice(6, 5); diceAll(1);
  if (enganchada) { engage(s, f, e, 'front'); if (!R.isEngaged(s, f)) bad('no se pudo trabar la unidad'); }
  const antes = f.models, ev = []; gone.startModels = fu; gone.phaseStart = fu; if (rompe) { gone.fleeing = true; gone.models = fu; } else gone.models = 0; R.friendsPanicDestroyed(s, gone, ev, !!rompe);
  const sufre = /pánico/.test(msgs(ev)) && /(retrocede|huyendo)/.test(msgs(ev)); const esp = fu >= 5 && G.unitDist(f, gone) <= 6 && !enganchada && !huye;
  eq(`amigo ${rompe ? 'rompe y huye' : 'destruido'} FU ${fu} a ${G.unitDist(f, gone).toFixed(2)}" trabada ${enganchada} huyendo ${huye}`, esp, sufre);
}
// ── 4. Miedo: chequeo de Liderazgo para cargar contra un enemigo con Miedo y mayor FU ──
const conRegla = (type, regla, fn) => { const d = DATA.UNITS[type], old = d.sr; d.sr = [...old, regla]; try { return fn(); } finally { d.sr = old; } };
const cargar = (ld, a, b, regla, modelosObj, modelosAtq) => conRegla('orc_boyz', regla, () => {
  DATA.UNITS.state_troops.Ld = ld;
  const s = game([{ type: 'state_troops', models: modelosAtq }], [{ type: 'orc_boyz', models: modelosObj }], { f: ['empire', 'orcs'], phase: 'move' });
  const at = put(U(s, 'state_troops', 0), 36, 40), t = put(U(s, 'orc_boyz', 1), 36, 32, Math.PI / 2); at.champ = 0; at.mus = 0; at.std = 0; t.champ = 0; cur(s); dice(a, b, 6, 6); diceAll(3);
  const m = msgs(R.apply(s, { t: 'charge', id: at.id, target: t.id }).events || []); DATA.UNITS.state_troops.Ld = Ld0; return m; });
for (const ld of [3, 5, 7, 9]) for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) {
  const m = cargar(ld, a, b, 'fear', 20, 10);
  eq(`Miedo Ld${ld} dados ${a}+${b}: carga`, pasaLd(a, b, ld) ? 'sí' : 'no', /no se atreve a cargar/.test(m) ? 'no' : 'sí');
}
{ const m = cargar(3, 6, 5, 'fear', 10, 10); eq('Miedo con FU igual: no hay chequeo', 'sí', /no se atreve a cargar/.test(m) ? 'no' : 'sí'); const m2 = cargar(3, 6, 5, 'fear', 5, 10); eq('Miedo con FU menor: no hay chequeo', 'sí', /no se atreve a cargar/.test(m2) ? 'no' : 'sí'); }
// ── 5. Terror: el cargado supera el chequeo o huye ──
const terror = (ld, a, b) => { const d = DATA.UNITS.orc_boyz, old = d.sr; d.sr = [...old, 'terror']; DATA.UNITS.state_troops.Ld = ld; try {
  const s = game([{ type: 'orc_boyz', models: 10 }], [{ type: 'state_troops', models: 10 }], { f: ['orcs', 'empire'], phase: 'move' });
  const at = put(U(s, 'orc_boyz', 0), 36, 40), t = put(U(s, 'state_troops', 1), 36, 32, Math.PI / 2); t.champ = 0; t.mus = 0; t.std = 0; cur(s); dice(a, b, 6, 6); diceAll(3);
  return msgs(R.apply(s, { t: 'charge', id: at.id, target: t.id }).events || []); } finally { d.sr = old; DATA.UNITS.state_troops.Ld = Ld0; } };
for (const ld of [3, 5, 7, 9]) for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) eq(`Terror Ld${ld} dados ${a}+${b}: huye`, pasaLd(a, b, ld) ? 'no' : 'sí', /huye aterrorizado/.test(terror(ld, a, b)) ? 'sí' : 'no');
console.log(`Pánico, Miedo y Terror: ${n} comprobaciones, ${fallos} fallos`);
if (fallos || n < 400) process.exit(1);
