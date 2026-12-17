// Oráculo 2 — Composición de ejército (Core pp.276-282, «Army Composition Lists»), recalculada desde el texto:
//  • Gran Ejército: Personajes hasta el 50 %, Básicas al menos el 25 %, Especiales hasta el 50 %, Raras hasta el 25 % (los puntos NO pueden superar el límite)
//  • «Minimum Three Units»: al menos tres unidades que no sean personaje, enjambre, bestia de guerra ni máquina de guerra
//  • «The General»: al menos un personaje que actúe como General; un solo Portaestandarte de batalla
//  • Destacamentos (p.282): 5 modelos como mínimo y la mitad (redondeando abajo) de los de su unidad regimental como máximo; sin mando; hasta dos por regimental
//  • Personajes con nombre: solo uno de cada uno
// Los puntos y la categoría de cada unidad salen de los datos del motor (auditados aparte: recuento C1-C8); aquí se comprueba la LÓGICA de composición,
// con la igualdad exacta (25 % justo es legal; 50 % justo es legal) probada fijando el límite a partir del propio reparto del ejército.
import { DATA } from '../auto/behavior/engine.mjs';
const { UNITS, unitCost, catsOf, armyIssues, normArmy } = DATA;
const MUT = process.env.MUT || '';
let n = 0, fallos = 0; const bad = (m) => { fallos++; if (fallos < (+process.env.MAXF || 30)) console.log('FALLO', m); };
let seed = +(process.env.SEED || 977); const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
const pick = (a) => a[Math.floor(rnd() * a.length)];
const has = (iss, re) => iss.some((z) => re.test(z));
const cost = (e) => unitCost(e.type, e.models, e.std, e.mus, e.champ, e.items, e.banner, e.arrows, e.mark, e.mix, e.opts);
// Unidades utilizables en el Gran Ejército de cada facción, tal como las ofrece el motor (sin avisos de lista/disponibilidad al ponerlas solas)
const facs = [...new Set(Object.values(UNITS).map((u) => u.faction))];
const usable = (t, f) => { const u = UNITS[t]; if (!u || u.faction !== f || u.unique || u.min == null) return false; const e = { type: t, models: Math.max(u.min, 1) }; return !has(armyIssues([e], 99999, 'open', 'grand'), /no disponible/); };
const SPEC = (t) => ['swarm', 'warBeasts'].includes(UNITS[t].tt);
let comprobadas = 0;
function ejercicio(f, units) {
  // 1) Ejército aleatorio de la facción: General + unidades mezcladas
  const gens = units.filter((t) => UNITS[t].cat === 'char'), tro = units.filter((t) => UNITS[t].cat !== 'char');
  if (!gens.length || tro.length < 3) return;
  const a = [{ type: pick(gens), models: 1, gen: true }];
  const k = 3 + Math.floor(rnd() * 6);
  for (let i = 0; i < k; i++) { const t = pick(units), u = UNITS[t]; if (u.cat === 'char' && rnd() < 0.5) continue; a.push({ type: t, models: u.min + Math.floor(rnd() * 3) * (u.max > u.min ? 1 : 0) }); }
  for (const e of a) { const u = UNITS[e.type]; e.models = Math.max(u.min, Math.min(e.models, u.max || e.models)); }
  const na = normArmy(a), byAt = (L) => { const c0 = catsOf(na, 'grand', L), b = { char: 0, core: 0, special: 0, rare: 0, merc: 0 }; let k = Math.max(1, Math.floor(L / 1000)); na.forEach((e, i) => { if (!e.models) return; let c = c0[i]; if (e.type === 'we_scouts' && c === 'special' && k > 0) { k--; c = 'core'; } /* FoF p.? (Elfos Silvanos, Gran Ejército): «0-1 unit of Deepwood Scouts may be taken as a Core choice per 1,000 points» */ b[c] += cost(e); }); return b; };
  const by = byAt(99999), tot = Object.values(by).reduce((x, y) => x + y, 0);
  // 2) Límites que dejan cada porcentaje EXACTAMENTE en su borde (legal) y un punto más allá (ilegal)
  const casos = [];
  const lim = (v, den) => v > 0 ? [v * den, v * den - (den > 1 ? 1 : 0)] : null;
  for (const [cat, den, kind] of [['core', 4, 'min'], ['rare', 4, 'max'], ['special', 2, 'max'], ['char', 2, 'max']]) {
    if (!by[cat]) continue; const L = by[cat] * den;
    if (kind === 'min') { casos.push([L, cat, true]); casos.push([L + 1, cat, false]); } else { casos.push([L, cat, true]); casos.push([L - 1, cat, false]); }
  }
  casos.push([tot, 'tot', true], [tot - 1, 'tot', false]);
  for (const [L, cat, esLegal] of casos) {
    if (L <= 0) continue;
    // lo que el libro prescribe para ESTA categoría con este límite
    const by = byAt(L); // la categoría de algunas unidades depende del tamaño de la partida (0-1 por 1.000 pts)
    const pc = { char: by.char <= L * 0.5, core: by.core >= L * 0.25, special: by.special <= L * 0.5, rare: by.rare <= L * 0.25, tot: tot <= L };
    if (MUT === 'B') pc.core = by.core > L * 0.25; // mutación del oráculo: borde estricto
    const iss = armyIssues(a, L, 'open', 'grand');
    const got = { char: !has(iss, /^Personajes: máximo 50/), core: !has(iss, /^Unidades básicas: al menos/), special: !has(iss, /^Especiales: máximo 50/), rare: !has(iss, /^Raras: máximo 25/), tot: !has(iss, /^El ejército supera el límite/) };
    for (const key of Object.keys(pc)) { n++; comprobadas++; if (pc[key] !== got[key]) bad(`${f} límite ${L} (${key}): libro ${pc[key] ? 'legal' : 'ilegal'} motor ${got[key] ? 'legal' : 'ilegal'} · reparto ${JSON.stringify(by)} · ${a.map((e) => e.type + '×' + e.models).join(',')}`); }
  }
}
for (const f of facs) { const units = Object.keys(UNITS).filter((t) => usable(t, f)); if (units.length < 4) continue; for (let r = 0; r < 25; r++) ejercicio(f, units); }
console.log('— porcentajes:', comprobadas, 'comprobaciones —');
// ── Mínimo tres unidades / General / Portaestandarte de batalla ──
for (const f of facs) {
  const units = Object.keys(UNITS).filter((t) => usable(t, f)); const gens = units.filter((t) => UNITS[t].cat === 'char' && !UNITS[t].mount), tro = units.filter((t) => UNITS[t].cat !== 'char' && UNITS[t].cat !== 'mach' && !SPEC(t));
  if (!gens.length || tro.length < 3) continue;
  for (const nT of [2, 3, 4]) {
    const a = [{ type: gens[0], models: 1, gen: true }]; for (let i = 0; i < nT; i++) a.push({ type: tro[i % tro.length], models: UNITS[tro[i % tro.length]].min });
    const iss = armyIssues(a, 99999, 'open', 'grand'), esp = nT >= 3; n++;
    if (has(iss, /Mínimo 3 unidades/) === esp) bad(`${f}: ${nT} unidades de tropa → libro ${esp ? 'legal' : 'ilegal'} motor ${esp ? 'avisa' : 'no avisa'}`);
  }
  { const a = [{ type: tro[0], models: UNITS[tro[0]].min }, { type: tro[1 % tro.length], models: UNITS[tro[1 % tro.length]].min }, { type: tro[2 % tro.length], models: UNITS[tro[2 % tro.length]].min }]; const iss = armyIssues(a, 99999, 'open', 'grand'); n++; if (!has(iss, /General/)) bad(`${f}: sin personaje que actúe de General y el motor no avisa`); }
}
// ── Destacamentos (Core p.282) ──
{ const reg = Object.keys(UNITS).filter((t) => UNITS[t].sr?.includes('regimental') && usable(t, UNITS[t].faction)), det = (f) => Object.keys(UNITS).filter((t) => UNITS[t].sr?.includes('detachment') && UNITS[t].faction === f && usable(t, f));
  let nd = 0;
  for (const rt0 of reg) { const rt = normArmy([{ type: rt0, models: Math.max(10, UNITS[rt0].min) }])[0].type; /* la clave regimental es el tipo normalizado (alias como tk_warriors_sp → tk_warriors) */ if (!UNITS[rt]?.sr?.includes('regimental')) continue; const f = UNITS[rt].faction, ds = det(f); if (!ds.length) continue; const dt = ds[0], ru = UNITS[rt], du = UNITS[dt];
    for (const rm of [Math.max(ru.min, 10), Math.max(ru.min, 11), Math.max(ru.min, 20)]) {
      const half = Math.floor(rm / 2);
      for (const dm of [4, 5, half, half + 1]) { if (dm < 1) continue; const a = [{ type: rt, models: rm }, { type: dt, models: dm, reg: rt }]; const iss = armyIssues(a, 99999, 'open', 'grand'); n++; nd++;
        const legalMin = dm >= 5 && dm >= (du.min && du.min < 5 ? du.min : 5) || false, legalMax = dm <= half; const esperaMax = !legalMax, esperaMin = dm < 5;
        if (has(iss, /como máximo la mitad/) !== esperaMax) bad(`destacamento ${dt}(${dm}) de ${rt}(${rm}): máximo ${half} → libro ${esperaMax ? 'ilegal' : 'legal'} motor ${esperaMax ? 'no avisa' : 'avisa'}`);
        if (has(iss, /: mínimo \d/) !== esperaMin && !(du.min < 5 && dm >= du.min)) bad(`destacamento ${dt}(${dm}): mínimo 5 → libro ${esperaMin ? 'ilegal' : 'legal'} motor ${has(iss, /: mínimo \d/) ? 'avisa' : 'no avisa'}`); void legalMin; }
      { const a = [{ type: rt, models: rm }, { type: dt, models: Math.max(5, Math.min(half, 5)), reg: rt, std: true }]; const iss = armyIssues(a, 99999, 'open', 'grand'); n++; if (!has(iss, /mando/)) bad(`destacamento de ${rt} con portaestandarte: el libro prohíbe mando y el motor no avisa`); }
      for (const cuenta of [1, 2, 3]) { const a = [{ type: rt, models: Math.max(rm, 20) }]; for (let i = 0; i < cuenta; i++) a.push({ type: dt, models: 5, reg: rt }); const iss = armyIssues(a, 99999, 'open', 'grand'); n++; if (has(iss, /como máximo dos destacamentos/) !== (cuenta > 2)) bad(`${cuenta} destacamentos de ${rt}: libro ${cuenta > 2 ? 'ilegal' : 'legal'} motor ${has(iss, /como máximo dos destacamentos/) ? 'avisa' : 'no avisa'}`); }
    } }
  console.log('— destacamentos:', nd, 'combinaciones —'); }
// ── Un solo Portaestandarte de batalla; personajes con nombre una sola vez ──
{ let k = 0; for (const f of facs) { const ch = Object.keys(UNITS).filter((t) => UNITS[t].cat === 'char' && !UNITS[t].unique && usable(t, f)); if (ch.length < 2) continue; const t0 = ch[0], t1 = ch[1];
    const a = [{ type: t0, models: 1, gen: true }, { type: t1, models: 1, std: true }, { type: t0, models: 1, std: true }]; const iss = armyIssues(a, 99999, 'open', 'grand'); n++; k++; if (!has(iss, /Solo un Portaestandarte de Batalla/)) bad(`${f}: dos portaestandartes de batalla y el motor no avisa`); }
  for (const t of Object.keys(UNITS).filter((t) => UNITS[t].unique && UNITS[t].cat === 'char')) { const a = [{ type: t, models: 1, gen: true }, { type: t, models: 1 }]; const iss = armyIssues(a, 99999, 'open', 'grand'); n++; if (!iss.some((z) => /único|únicos|solo una vez|duplic|repet|ya está|solo uno/i.test(z))) { bad(`personaje con nombre ${t} dos veces: el libro permite uno de cada y el motor no avisa (${iss.slice(0, 2).join(' | ')})`); } }
  console.log('— portaestandarte/personajes con nombre —', k); }

// ── Ejércitos de Infamia: porcentajes transcritos del texto de cada lista de composición (Arcane Journals / Legends / web v910 / renegade_web) ──
// núcleo mínimo, especial máximo, raro máximo (personajes siempre hasta el 50 %). Fuentes: aj_beasts2.txt:711,863 · aj_bretonnia.txt:796,976 · aj_chaos2.txt:722,911 · aj_dwarfs2.txt:620,731 · aj_empire2.txt:717 · aj_highelves.txt:756,932 · aj_orcs2.txt:637,757 · aj_tk2.txt:632,780 · aj_wood2.txt:727,878 · cathay_dawn.txt:1036-1060
const AOI = { blood: [0.33, 0.5, 0.33], wild: [0.33, 0.5, 0.33], exiles: [0.25, 0.33, 0.33], crusade: [0.33, 0.5, 0.33], wolves: [0.25, 0.5, 0.33], heralds: [0.33, 0.5, 0.25], royal: [0.25, 0.5, 0.25], expedition: [0.25, 0.5, 0.33], nuln: [0.25, 0.5, 0.25], chracia: [0.33, 0.5, 0.33], garrison: [0.33, 0.5, 0.33], nomad: [0.25, 0.5, 0.25], trollh: [0.33, 0.5, 0.25], royalhost: [0.33, 0.5, 0.25], mortuary: [0.33, 0.5, 0.33], jadefleet: [0.25, 0.5, 0.25], talsyn: [0.25, 0.5, 0.33], owh: [0.25, 0.5, 0.25] };
const MERC = { exiles: 0.25, crusade: 0.25, wolves: 0.25, heralds: 0.25, royal: 0.25, expedition: 0.25, nuln: 0.25, nomad: 0.25, trollh: 0.25, jadefleet: 0.33, renegade: 0.33 };
{ let nl = 0, nc = 0;
  for (const [list, [mc, ms, mr]] of Object.entries(AOI)) {
    const units = Object.keys(UNITS).filter((t) => { const u = UNITS[t]; return u && !u.unique && u.min != null && !has(armyIssues([{ type: t, models: Math.max(1, u.min) }], 99999, 'open', list), /no disponible/); });
    if (units.length < 4) { console.log('  (lista', list, 'sin unidades suficientes en el motor)'); continue; }
    nl++;
    for (let r = 0; r < 40; r++) {
      const a = [], k = 3 + Math.floor(rnd() * 6); for (let i = 0; i < k; i++) { const t = pick(units), u = UNITS[t]; a.push({ type: t, models: Math.max(u.min, Math.min(u.max || 99, u.min + Math.floor(rnd() * 3))) }); } a[0].gen = true;
      const na = normArmy(a), byAt = (L) => { const c0 = catsOf(na, list, L), b = { char: 0, core: 0, special: 0, rare: 0, merc: 0 }; na.forEach((e, i) => { if (e.models) b[c0[i]] += cost(e); }); return b; };
      // las promociones propias de cada lista (p. ej. Escultas Silvanos) las aplica el motor; se evita ese terreno comprobando solo cuando el reparto coincide con la categoría base
      const by0 = byAt(99999); const sum = Object.values(by0).reduce((x, y) => x + y, 0); if (!by0.core && !by0.special && !by0.rare) continue;
      const tests = [];
      for (const [cat, th, kind] of [['core', mc, 'min'], ['special', ms, 'max'], ['rare', mr, 'max'], ['char', 0.5, 'max']]) { const v = by0[cat]; if (!v) continue; if (kind === 'min') { const L = Math.floor(v / th); tests.push([L, cat], [L + 1, cat]); } else { const L = Math.ceil(v / th); tests.push([L, cat], [L - 1, cat]); } }
      tests.push([sum, 'tot'], [sum - 1, 'tot']);
      for (const [L, cat] of tests) { if (L <= 0) continue; const by = byAt(L); if (JSON.stringify(by) !== JSON.stringify(by0) && (by.core !== by0.core || by.special !== by0.special || by.rare !== by0.rare)) continue; // la categoría depende de L: ya cubierto arriba
        const pc = { char: by.char <= L * 0.5, core: by.core >= L * mc, special: by.special <= L * ms, rare: by.rare <= L * mr, tot: sum <= L };
        const iss = armyIssues(a, L, 'open', list);
        const got = { char: !has(iss, /^Personajes: máximo 50/), core: !has(iss, /^Unidades básicas: al menos/), special: !has(iss, /^(Especiales: máximo|Exiliados: Especiales máximo)/), rare: !has(iss, /^Raras: máximo/), tot: !has(iss, /^El ejército supera el límite/) };
        for (const key of Object.keys(pc)) { n++; nc++; if (pc[key] !== got[key]) bad(`[${list}] límite ${L} (${key}): libro ${pc[key] ? 'legal' : 'ilegal'} motor ${got[key] ? 'legal' : 'ilegal'} · reparto ${JSON.stringify(by)} · ${a.map((e) => e.type + '×' + e.models).join(',')}`); } }
    } }
  console.log('— Ejércitos de Infamia:', nl, 'listas,', nc, 'comprobaciones —');
  // Mercenarios: máximo por lista (texto de cada «Mercenaries … Up to X %»)
  let nm = 0;
  for (const [list, pct] of Object.entries(MERC)) { const mt = Object.keys(UNITS).filter((t) => { const u = UNITS[t]; return u && !u.unique && u.min != null && DATA.compOf(t, list) === 'merc'; }); if (!mt.length) continue; const t = mt[0], u = UNITS[t];
    const e = { type: t, models: Math.max(1, u.min) }, c = cost(e); for (const L of [Math.floor(c / pct), Math.floor(c / pct) + 1]) { const iss = armyIssues([e], L, 'open', list); nm++; n++; const legal = c <= L * pct, got = !has(iss, /^Mercenarios: máximo/); if (legal !== got) bad(`[${list}] mercenarios ${c} pts en ${L}: libro ${legal ? 'legal' : 'ilegal'} (${pct * 100} %) motor ${got ? 'legal' : 'ilegal'}`); } }
  console.log('— Mercenarios:', nm, 'comprobaciones —'); }

// ── Contingentes aliados (Core p.280-281 + «Allies» de cada lista: fof.txt, rh.txt, leg_*.txt, cathay_aj.txt/cathay_dawn.txt) ──
// Tabla transcrita del texto (Gran Ejército → [aliado, tipo]); «Any … Army of Infamy» de la propia facción siempre es de confianza.
{ const T = 'trusted', U = 'uneasy', S = 'suspicious';
  const EXP = { dw: [['empire', T], ['bret', U], ['he', S], ['ct', T]], empire: [['dw', T], ['bret', T], ['wood', S], ['ct', T]], bret: [['dw', S], ['empire', T], ['he', T], ['wood', S], ['ct', T]], wood: [['empire', U], ['bret', T], ['he', T], ['ct', S]], he: [['empire', U], ['bret', T], ['wood', T], ['ct', S]],
    orcs: [['woc', U], ['bm', U], ['tk', S]], woc: [['orcs', U], ['bm', T], ['tk', S]], bm: [['orcs', U], ['woc', T], ['tk', S]], tk: [['orcs', S], ['woc', S], ['bm', S]],
    ct: [['empire', T], ['dw', T], ['bret', U], ['wood', U], ['he', U]], // v910 (cathay_dawn / FAQ Cathay 1.5.2) manda sobre cathay_aj.txt:1142-1160
    cd: [['woc', T]], de: [['woc', U]], lm: [['he', T]], ok: [['orcs', T]], sk: [['woc', U]], vc: [['tk', T]] };
  let na2 = 0;
  for (const [f, exp] of Object.entries(EXP)) {
    const got = DATA.allyOptions(f, 'grand').filter((o) => /:grand$/.test(o.key)).map((o) => o.key.split(':')[0] + '|' + o.kind).sort().join(','), want = exp.map(([a, k]) => a + '|' + k).sort().join(',');
    n++; na2++; if (got !== want) bad(`[aliados ${f}] tabla del texto ${want} · motor ${got}`);
  }
  // Estructura del contingente: ≤25 % de los puntos, un personaje que sea General, ≥1 unidad que no sea personaje, un único contingente, aliado no listado
  const chars = (fa) => Object.keys(UNITS).filter((t) => usable(t, fa) && UNITS[t].cat === 'char'), tro = (fa) => Object.keys(UNITS).filter((t) => usable(t, fa) && UNITS[t].cat !== 'char');
  const mk = (t, key) => { const u = UNITS[t]; return { type: t, models: Math.max(1, u.min || 1), ally: key }; };
  const msgs = (army, L, list) => armyIssues(army, L, 'open', list || 'grand').filter((z) => /^Aliados/.test(z));
  for (const [f, exp] of Object.entries(EXP)) { if (f === 'ct' || f === 'cd') continue; if (!chars(f).length || tro(f).length < 3) continue;
    for (let r = 0; r < 12; r++) {
      const [af, ak] = pick(exp); if (!chars(af).length || !tro(af).length) continue; const key = af + ':grand';
      const main = [{ type: pick(chars(f)), models: 1, gen: true }]; for (let i = 0; i < 4; i++) { const t = pick(tro(f)); main.push({ type: t, models: Math.max(1, UNITS[t].min || 1) }); }
      const ally = [mk(pick(chars(af)), key), mk(pick(tro(af)), key)]; if (rnd() < 0.5) ally.push(mk(pick(tro(af)), key));
      const ap = normArmy(ally).reduce((t, e) => t + (e.models ? cost(e) : 0), 0), full = [...main, ...ally];
      const La = Math.ceil(ap / (MUT === "C" ? 0.3 : 0.25)); // 25 % justo es legal; un punto menos de límite es ilegal
      for (const [L, ok2] of [[La, true], [La - 1, false]]) { if (ap * 4 === 4 * ap && L > 0) { const m = msgs(full, L).some((z) => /^Aliados: máximo/.test(z)); n++; na2++; if (m === ok2) bad(`[aliados ${f}+${af}] ${JSON.stringify(ally)} contingente ${ap} pts en ${L}: libro ${ok2 ? 'legal' : 'ilegal'} motor ${m ? 'ilegal' : 'legal'}`); } }
      const L2 = La + 4000;
      const sinPj = msgs([...main, ...ally.filter((e) => UNITS[e.type].cat !== 'char')], L2).some((z) => /personaje que actúe como su General/.test(z)), sinTropa = msgs([...main, ...ally.filter((e) => UNITS[e.type].cat === 'char')], L2).some((z) => /unidad que no sea personaje/.test(z));
      const dos = af === 'orcs' ? 'woc' : 'orcs'; const m2 = msgs([...full, mk(pick(chars(dos).length ? chars(dos) : chars(af)), dos + ':grand')], L2).some((z) => /solo puede haber un contingente/.test(z));
      const noLista = Object.keys(EXP).filter((x) => x !== f && !exp.some(([a]) => a === x) && chars(x).length && tro(x).length)[0];
      const nl = noLista ? msgs([...main, mk(pick(chars(noLista)), noLista + ':grand'), mk(pick(tro(noLista)), noLista + ':grand')], L2).some((z) => /no admite este contingente aliado/.test(z)) : true;
      for (const [cond, msg] of [[sinPj, 'sin personaje'], [sinTropa, 'sin unidad que no sea personaje'], [m2, 'dos contingentes'], [nl, 'aliado no listado']]) { n++; na2++; if (!cond) bad(`[aliados ${f}+${af}] ${msg}: el motor no avisa`); }
    } }
  console.log('— Contingentes aliados:', na2, 'comprobaciones —'); }

// ── Promociones de categoría que dependen del General (texto: fof.txt:329,6037 · rh.txt:334,3793-3806 · leg_vampires.txt:92 · leg_darkelves.txt:77,90 · cathay web_v910 W10-CATHAY / FAQ Cathay 1.5.2 · FAQ RH Jinetes de Jabalí) ──
// [lista, tipos que valen como General (o 'any' = basta con que el ejército los incluya), unidades, categoría base, categoría con la condición]
{ const GEN = ['dw_king', 'dw_king_shield'], R = [
  ['grand', GEN, ['dw_longbeards'], 'special', 'core'],                                                              // fof.txt:329 «If your General is a King»
  ['grand', ['he_handmaiden'], ['he_sisters'], 'rare', 'core'],                                                      // fof.txt:6037 «If your General is a Handmaiden of the Everqueen»
  ['grand', ['bm_beastlord', 'bm_beastlord_tusk', 'bm_wargor'], ['bm_bestigor'], 'special', 'core'],                 // rh.txt:3793 «If your General is a Beastlord or Wargor»
  ['grand', ['bm_doombull', 'bm_gorebull'], ['bm_minotaurs'], 'special', 'core'], // rh.txt:3795 (bm_minotaurs_gw es alias normalizado) «Doombull or Gorebull»
  ['grand', ['bm_doombull', 'bm_gorebull'], ['bm_ghorgon'], 'rare', 'special'],                                      // rh.txt:3806
  ['grand', ['bm_gbs', 'bm_bs'], ['bm_jabberslythe', 'bm_cygor'], 'rare', 'special'],                                // rh.txt:3804 «Great Bray-Shaman or Bray-Shaman»
  ['grand', ['ct_gatemaster', 'ct_gatemaster_horse', 'ct_gatekeeper', 'ct_gatekeeper_horse'], ['ct_lancers', 'ct_lancers_cdg'], 'special', 'core'], // web_v910 W10-CATHAY: «si el General es Gate Master o Gate Keeper, 0-1 Jade Lancers como Básica»
  ['grand', ['ct_shugengan', 'ct_shugengan_gen'], ['ct_sentinel'], 'rare', 'special'],                              // «si el General es Shugengan Lord o Shugengan: 0-1 Cathayan Sentinel como Especial»
  ['grand', ['ct_magistrate', 'ct_magistrate_lantern', 'ct_strategist', 'ct_strategist_lantern'], ['ct_lanterns'], 'rare', 'special'], // «Lord Magistrate o Strategist: 0-1 Sky Lantern como Especial»
  ['grand', ['vc_ghoulking', 'vc_ghoulking_terror'], ['vc_vargheists', 'vc_terrorgheist'], 'rare', 'special'],      // leg_vampires.txt:92 «If your General is a Strigoi Ghoul King»
  ['grand', ['de_beastmaster', 'de_beastmaster_manticore', 'de_beastmaster_chariot'], ['de_hydra', 'de_kharibdyss'], 'rare', 'special'], // leg_darkelves.txt:90 «General is a High Beastmaster»
  ['nomad', ['orc_warboss', 'orc_warboss_boar', 'orc_warboss_wyvern'], ['boar_riders'], 'special', 'core'],          // FAQ RH (Waaagh! Nómada): Jinetes de Jabalí básicos solo si el General es un Jefe de Guerra Orco
  ['grand', ['black_warboss', 'black_warboss_boar', 'black_warboss_chariot'], ['black_orcs'], 'special', 'core'],   // rh.txt:334 «If your General is a Black Orc Boss, 0-1 Black Orc Mob may be taken as a Core choice»
];
  // (los Ejércitos de Infamia y el resto de condiciones «si el ejército incluye» se cubren más abajo)
  let ng = 0;
  const unitOk = (t) => UNITS[t];
  for (const [list, gens, us, from, to] of R) {
    const gOk = gens.filter((g) => UNITS[g]?.general), others = gens.filter((g) => UNITS[g]); // todos sirven para «está en el ejército pero no es el General» // los que no pueden ser General sirven para el caso «está en el ejército pero no es el General»
    for (const u of us) { if (!unitOk(u)) continue; const fac = UNITS[u].faction, uu = UNITS[u];
      const allG = Object.keys(UNITS).filter((t) => UNITS[t].faction === fac && UNITS[t].cat === 'char' && UNITS[t].general && !gens.includes(t));
      const body = () => [{ type: u, models: Math.max(1, uu.min || 1) }];
      const check = (G, extra, esperado, que) => {
        const a = [{ type: G, models: 1, gen: true }, ...extra.map((t) => ({ type: t, models: 1 })), ...body()]; const na = normArmy(a); const i = na.findIndex((e) => e.type === u || (u === 'bm_minotaurs' && /^bm_minotaurs/.test(e.type)));
        for (const L of [1000, 2000]) { const c = catsOf(na, list, L)[i]; n++; ng++; if (c !== esperado) bad(`[General ${list}] ${que}: ${u} · libro ${esperado} motor ${c} · General ${G}${extra.length ? ' + ' + extra.join(',') : ''} · ${L} pts`); }
      };
      for (const G of gOk) check(G, [], to, `General ${G} → ${to}`);
      for (const G of allG.slice(0, 3)) { check(G, [], from, `General ${G} (no vale) → ${from}`); for (const o of others) check(G, [o], from, `${o} presente pero no es el General → ${from}`); }
    } }
  console.log('— Promociones por General:', ng, 'comprobaciones —'); }
console.log(`${n} comprobaciones, ${fallos} discrepancias`); process.exit(fallos ? 1 : 0);
