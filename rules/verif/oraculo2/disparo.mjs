// Oráculo 2 — Disparo, tirada para impactar (Core p.138-139, «Roll To Hit», «To Hit Modifiers», «7+ To Hit», «BS Of 6 Or Higher»; Ponderous y Quick Shot p.150-151).
// Prueba diferencial: el oráculo simula DISPARO A DISPARO la regla del TEXTO con la misma secuencia de dados que se le da al motor y compara impactos y disparos.
// Se cubre: HP 1-10, «Moving and Shooting» −1 (Ponderous −2, Quick Shot 0), «Firing at Long Range» −1, cobertura parcial −1 (bosque, FAQ), 1 natural siempre falla,
// «7+ To Hit» (6 natural y luego 4+/5+/6/imposible), repetición con HP 6+ (2+/6+ … 2+/2+) que solo aplica los modificadores a la primera tirada.
// MUT=M|L|C|R|P|Q: quita el modificador de movimiento / largo alcance / cobertura / repetición HP6+ / Ponderous / Quick Shot en el oráculo → debe discrepar el motor.
import { R, DATA, game, U, put, cur } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || '';
let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 12) console.log('FALLO', m); };
// tabla del Core (p.138): HP 1-5 → 6+ … 2+ ; HP 6-10 → 2+ y repetición 6+ … 2+
const base = (bs) => (bs <= 5 ? 7 - bs : 2), rer = (bs) => (bs >= 6 ? 12 - bs : null);
const rng = (seed) => () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32;
// un disparo según el libro con un suministrador de dados d6()
function shot(bs, mod, d6) {
  const hit = (T, f) => { // T = valor necesario tras modificadores (puede ser >6)
    const r = d6(); if (r === 1 && MUT !== 'N') return false; if (T <= 6) return r >= T;
    if (r !== 6) return false; const need2 = T === 7 ? 4 : T === 8 ? 5 : T === 9 ? 6 : 99; return d6() >= need2; // «7+ To Hit»
  };
  if (hit(base(bs) + mod)) return true;
  const rr = rer(bs); if (rr !== null && MUT !== 'R') { const r = d6(); return r !== 1 && r >= rr; } // re-roll con HP 6+: sin modificadores
  return false;
}
const orig = DATA.UNITS.crossbowmen, W0 = { ...orig };
const WEAPONS = { plain: [], quick: ['quickShot'], pond: ['ponderous'] };
for (const wk of Object.keys(WEAPONS)) for (let bs = 1; bs <= 10; bs++) for (const mv of [0, 1]) for (const lg of [0, 1]) for (const cv of [0, 1]) {
  orig.BS = bs; orig.ranged = { range: 24, s: 3, ap: 0, shots: 1, ab: 0, sr: WEAPONS[wk] };
  const movePen = !mv || (wk === 'quick' && MUT !== 'Q') ? 0 : wk === 'pond' && MUT !== 'P' ? 2 : 1;
  const mod = (MUT === 'M' ? 0 : movePen) + (lg && MUT !== 'L' ? 1 : 0) + (cv && MUT !== 'C' ? 1 : 0);
  for (let t = 0; t < 6; t++) {
    const seq = []; const g = rng(1000 * bs + 100 * mv + 10 * lg + t + wk.length); for (let i = 0; i < 40; i++) seq.push(1 + Math.floor(g() * 6));
    let ptr = 0; const d6 = () => seq[ptr++];
    let exp = 0; for (let i = 0; i < 5; i++) if (shot(bs, mod, d6)) exp++;
    const s = game([{ type: 'crossbowmen', models: 10 }], [{ type: 'orc_boyz', models: 20 }], { f: ['empire', 'orcs'], phase: 'shoot', active: 0 });
    const a = put(U(s, 'crossbowmen', 0), 36, 40), tg = put(U(s, 'orc_boyz', 1), 36, lg ? 40 - 20 : 40 - 7, Math.PI / 2);
    if (cv) s.terrain.push({ id: 'fz', kind: 'forest', x: tg.x, y: tg.y, w: 40, h: 16 });
    if (mv) a.moved = true;
    globalThis.__DQ = seq.slice(); globalThis.__DF = null; cur(s);
    const r = R.apply(s, { t: 'shoot', id: a.id, target: tg.id }); n++;
    const m = /(\d+) tiros?, [^,]+, (\d+) impactos?/.exec((r.events || []).map((e) => e.msg).filter(Boolean).join(' | '));
    if (!r.ok || !m) { bad(`${wk} HP${bs} mov${mv} largo${lg} cob${cv}: el motor no disparó (${r.error || 'sin mensaje'})`); continue; }
    if (+m[1] !== 5) bad(`${wk} HP${bs}: disparos ${m[1]} ≠ 5 (solo la primera fila, Core p.137)`);
    if (+m[2] !== exp) bad(`${wk} HP${bs} mov${mv} largo${lg} cob${cv} (mod ${mod}): libro ${exp} impactos, motor ${m[2]}; dados ${seq.slice(0, 12)}`);
  }
}
Object.assign(orig, W0);
console.log(`Disparo (impactar): ${n} disparos comparados, ${fallos} discrepancias`);
process.exit(fallos || n < 1000 ? 1 : 0);
