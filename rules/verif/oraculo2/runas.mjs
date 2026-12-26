// Oráculo 2 (v952) — Runas enanas (Core/Forjadas en Fuego: «Weapon Runes», «Armour Runes», «Talismanic Runes»), recalculadas desde el TEXTO inglés:
//   «For each Rune of X inscribed upon a weapon/armour…»: el bono se acumula por cada runa (hasta tres runas de arma / armadura / talismán)
import { R, DATA } from '../auto/behavior/engine.mjs';
import { game, U, cur, put, engage, diceAll } from '../auto/behavior/lib3.mjs';
import { carrierOf, nakedType } from '../auto/behavior/tests/_items.mjs';
const MUT = process.env.MUT || ''; let n = 0, fallos = 0; const bad = (m) => { fallos++; if (fallos < 200) console.log('FALLO', m); };
const eq = (m, esp, got) => { n++; if (esp !== got) bad(`${m}: libro ${esp} motor ${got}`); };
const mut = (v) => v + (MUT ? 1 : 0);
const wear = (items, o = {}) => {
  const base = DATA.ITEMS[items[0]]; let type = o.type || carrierOf({ fac: 'dw', ...base }); if (o.naked) type = nakedType(type);
  const s = game([{ type, models: 1, items }], [{ type: 'state_troops', models: 20 }], { f: ['dwarfs', 'empire'] });
  const u = U(s, type, 0), e = U(s, 'state_troops', 1); engage(s, u, e); cur(s); return { s, u, e, type };
};
const prof = (items) => { const w = wear(items); return { P: R.attackProfile(w.u, w.e), d: R.D(w.u), w, T: DATA.UNITS[w.type] }; };
const base = prof(['r_fire']); // referencia: arma con runa sin bonos numéricos (la runa de fuego solo da Ataques flamígeros)
// ── Runas de arma: «For each Rune of X inscribed upon a weapon» ──
for (let k = 1; k <= 3; k++) {
  const it = (r) => Array(k).fill(r);
  const ref = prof(['r_fire']);
  eq(`${k}× Runa de Poder: +${k} a la Fuerza (Core: «+1 modifier to their Strength» por runa)`, mut(k), prof(it('r_might')).P.S - ref.P.S);
  eq(`${k}× Runa de Hender: Penetración mejorada en ${k}`, mut(k), prof(it('r_cleaving')).P.ap - ref.P.ap);
  eq(`${k}× Runa de Furia: +${k} Ataques`, mut(k), prof(it('r_fury')).P.atk - ref.P.atk);
  eq(`${k}× Runa de Golpe: +${k} a la Habilidad de Armas`, mut(k), prof(it('r_striking')).d.WS - ref.d.WS);
  eq(`${k}× Runa de Velocidad: +${k} a la Iniciativa`, mut(k), prof(it('r_speed')).d.I - ref.d.I);
  // runas de armadura
  const nk = (items) => { const w = wear(items, { naked: true }); return { d: R.D(w.u), sv: R.svOf(w.u), w }; };
  const b0 = nk(['r_stone']);
  eq(`${k}× Runa de Fortaleza: +${k} a la Resistencia (máx. 10)`, Math.min(10, b0.d.T + k), nk(it('r_fortitude')).d.T + (MUT ? 1 : 0));
}
eq('Runa de Hierro: +1 Herida', mut(1), prof(['r_iron']).d.W - prof(['r_stone']).d.W);
eq('Runa Maestra de Adamantio: Resistencia 10', mut(10), prof(['r_adamant']).d.T);
{ const w = wear(['r_gromril'], { naked: true }); eq('Runa Maestra de Gromril: armadura 2+ que no puede mejorarse', mut(2), R.svOf(w.u)); }
{ const w = wear(['r_gromril', 'r_fire'].slice(0, 1), { naked: true }); w.u.items = ['r_gromril']; eq('Gromril: armadura fija 2+ incluso con escudo (sv)', mut(2), R.svOf(w.u)); }
// ── Runa de Escudo: 6+ de salvación especial; cada runa adicional la mejora en 1 (6+, 5+, 4+) ──
const umbral = (items) => { for (let v = 2; v <= 6; v++) { const w = wear(items, { naked: true }); diceAll(v); const r = R.woundAndSave(w.s, w.u, 1, 10, 10, { noArmour: true, noRegen: true, auto: true }); if (r.through === 0) return v; } return 7; };
for (let k = 1; k <= 3; k++) eq(`${k}× Runa de Escudo: salvación especial ${7 - k}+`, mut(7 - k), umbral(Array(k).fill('r_shielding')));
console.log(`Runas enanas: ${n} comprobaciones, ${fallos} fallos`);
if (process.env.MUT) process.exit(fallos ? 1 : 0);
if (fallos || n < 20) process.exit(1);
