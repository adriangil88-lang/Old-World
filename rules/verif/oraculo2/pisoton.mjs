// Oráculo 2 — Stomp Attacks (X) (Core p.173 «Stomp Attacks» + FAQ Core p.173): ataques de combate con contacto de peana, impactan automáticamente con la Fuerza SIN modificar,
// se hacen los últimos (después de todos los demás ataques, incl. Iniciativa 1) y su número X sale del paréntesis (dados incluidos). Sin ellos no hay que tirar para impactar:
// con todos los dados a 1 siguen impactando X veces; la herida usa la tabla F contra R del Core p.166.
// MUT=S|N: F−1 al herir / un impacto de menos → el motor debe discrepar. (Impacto automático: con todos los dados a 1 siguen impactando X veces; orden: el Pisotón es el último golpe.)
import { R, DATA, game, U, cur, diceAll, engage, fight, asks, msgs } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || '';
let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 12) console.log('FALLO', m); };
// Tabla «To Wound Chart» (Core p.149, core_rulebook.txt:4370-4392), filas F1..F8, columnas R1..R10 (0 = «-»: no se puede herir)
const CH = { 1: [4, 5, 6, 6, 6, 6, 0, 0, 0, 0], 2: [3, 4, 5, 6, 6, 6, 6, 0, 0, 0], 3: [2, 3, 4, 5, 6, 6, 6, 6, 0, 0], 4: [2, 2, 3, 4, 5, 6, 6, 6, 6, 0], 5: [2, 2, 2, 3, 4, 5, 6, 6, 6, 6], 6: [2, 2, 2, 2, 3, 4, 5, 6, 6, 6], 7: [2, 2, 2, 2, 2, 3, 4, 5, 6, 6], 8: [2, 2, 2, 2, 2, 2, 3, 4, 5, 6] };
const need = (S, T) => CH[S][T - 1] || 99;
const parse = (e) => { const m = /^(?:(\d+)\+)?(\d*)D(3|6)(?:\+(\d+))?$/.exec(String(e)); if (!m) return { k: +e, d: 0 }; return { k: +(m[1] || 0) + +(m[4] || 0), d: +(m[2] || 1), f: +m[3] }; };
const D = DATA.UNITS.state_troops, T0 = D.T, S0 = D.S, WS0 = D.WS, ARM0 = [D.Sv, D.arm, D.ward];
for (const [t, f] of [['we_treeman', 'wood'], ['we_treekin', 'wood'], ['steam_tank', 'empire'], ['arachnarok', 'orcs'], ['mangler_squig', 'orcs'], ['troll_hag', 'orcs'], ['orc_giant', 'orcs'], ['orc_bonegrinder', 'orcs']]) {
  const U0 = DATA.UNITS[t], p = parse(U0.stompN), S = U0.S;
  for (const T of [2, 3, 4, 6, 8]) for (const v of [1, 2, 3, 4, 5, 6]) {
    D.T = T; D.Sv = 7; D.arm = 7; D.ward = 0; D.S = 1; D.WS = 1;
    const s = game([{ type: t, models: 1 }], [{ type: 'state_troops', models: 40 }], { f: [f, 'empire'], phase: 'combat', active: 0 });
    const a = U(s, t, 0), d = U(s, 'state_troops', 1); engage(s, a, d, 'front'); cur(s); diceAll(v);
    let ev; try { asks(s, (c) => { ev = fight(c); }, [0, 1], () => undefined); } catch (e) { bad(`${t}: excepción ${e.message}`); continue; }
    const L = msgs(ev).split('\n').filter((l) => /golpea a|pisotea a/.test(l)), i = L.findIndex((l) => /pisotea a/.test(l)); n++;
    if (i < 0) { bad(`${t} T${T} dado ${v}: no hay Pisotón`); continue; }
    if (i !== L.length - 1) bad(`${t}: el Pisotón no es el último ataque (${L.length - 1 - i} después)`);
    const m = /\((\d+) impactos\): (\d+) heridas/.exec(L[i]); const hits = +m[1], w = +m[2];
    const lo = (p.d || 0) + p.k, hi = (p.d || 0) * (p.f || 0) + p.k, want = p.f === 6 ? p.d * v + p.k : null;
    const h = MUT === 'N' ? hits + 1 : hits;
    if (want !== null ? h !== want : (h < lo || h > hi)) bad(`${t} X=${U0.stompN} dado ${v}: ${hits} impactos (libro ${want ?? `${lo}-${hi}`})`);
    const nd = need(MUT === 'S' ? S - 1 : S, T), ww = v >= nd && v > 1 ? hits : 0; if (w !== ww) bad(`${t} F${S} contra R${T} dado ${v}: ${w} heridas de ${hits} impactos, libro ${ww} (necesita ${nd}+)`);
  }
}
D.T = T0; D.S = S0; D.WS = WS0; [D.Sv, D.arm, D.ward] = ARM0;
console.log(`pisoton: ${n} comprobaciones, ${fallos} discrepancias`); process.exit(fallos ? 1 : 0);
