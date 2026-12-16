// Oráculo 2 — Reagrupar tropas en huida (Core p.117 «4. Rally Fleeing Units» + p.133 «Insurmountable Losses» + «Steadying Rhythm» p.202):
// chequeo de Ld 2D6 (≤ Ld pasa; doble 1 pasa; doble 6 falla); músico +1 Ld al reagruparse (máx. 10); por debajo del 50 % de sus modelos iniciales −1 Ld; por debajo del 25 % solo pasa con doble 1 natural.
// Reagrupada: deja de huir, reforma libre inmediata, no puede cargar este turno; si falla sigue huyendo.
// MUT=T|H|M: umbral +1 / el −1 también al 50 % exacto / sin bono de músico → el motor debe discrepar.
import { R, DATA, game, U, put, cur, dice, diceAll, asks } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || '';
let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 12) console.log('FALLO', m); };
const cases = [['state_troops', 'empire'], ['trolls', 'orcs'], ['orc_boyz', 'orcs'], ['br_squires', 'bret']];
for (const [k, f] of cases) { const Ld = DATA.UNITS[k].Ld;
  for (const mus of [false, true]) for (const [ini, now] of [[20, 20], [20, 11], [20, 10], [20, 9], [20, 5], [20, 4], [20, 1]]) for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) {
    const s = game([{ type: k, models: Math.max(DATA.UNITS[k].min, 5) }], [{ type: 'state_troops', models: 10 }], { f: [f, 'empire'], phase: 'strategy', active: 0 }); const u = put(U(s, k, 0), 36, 40); put(U(s, 'state_troops', 1), 36, 6);
    u.startModels = ini; u.models = now; u.fleeing = true; if (mus) u.mus = true; cur(s); dice([a, b]); diceAll(3); n++;
    const o = asks(s, (c) => R.apply(c, { t: 'endPhase' }), [0, 1], () => undefined); const g = o.s.units.find((x) => x.id === u.id);
    const frac = now / ini; const bonus = mus && MUT !== 'M' ? 1 : 0; const ld = Math.min(10, Ld + bonus) - ((MUT === 'H' ? frac <= 0.5 : frac < 0.5) ? 1 : 0);
    const pasa = frac < 0.25 ? (a === 1 && b === 1) : ((a === 1 && b === 1) || (a + b <= ld + (MUT === 'T' ? 1 : 0) && !(a === 6 && b === 6)));
    if (pasa !== !g.fleeing) bad(`${k} Ld${Ld}${mus ? '+músico' : ''} ${now}/${ini}: 2D6=${a}+${b} → ${g.fleeing ? 'sigue huyendo' : 'reagrupa'}, libro ${pasa ? 'reagrupa' : 'sigue huyendo'}`);
    if (pasa && !g.fleeing && (!g.noCharge || !g.freeReform)) bad(`${k}: reagrupada sin «no carga»/reforma libre (p.117)`);
    if (!pasa && g.fleeing && !g.pendFlee) bad(`${k}: no reagrupada y no huirá en Movimientos obligatorios`); } }
console.log(`reagrupar: ${n} comprobaciones, ${fallos} discrepancias`); process.exit(fallos ? 1 : 0);
