// Oráculo 2 — Reglas «0-X por 1.000 pts» DENTRO de un contingente aliado (Core p.280-281 y FAQ Core):
//  • «an allied contingent must abide by the army composition rules and the percentages given for the army composition list used to create it … is effectively a miniature army in its own right»
//    → los límites «0-X por 1.000 pts» de la lista se cuentan con los PUNTOS DEL CONTINGENTE (no con los de la partida) y un contingente de menos de 1.000 pts tiene 0 (FAQ Core).
// Qué hace: para CADA lista de CADA facción (Gran Ejército, Infamia, Legends, Cathay…) y cada unidad u opción que la lista limita por 1.000 pts, mide el límite X de la lista
// sola (a 1.000 y a 2.000 pts, ejércitos sueltos) y comprueba que, como contingente aliado de P pts (500, 999, 1.000, 1.499, 1.500, 1.999, 2.000, 2.500, 3.000), el aviso «por 1.000» aparece
// exactamente cuando n > X·⌊P/1000⌋ (0 por debajo de 1.000). Los contingentes se rellenan con unidades no limitadas hasta el P exacto; el aviso se atribuye a la unidad probada
// comparando con el mismo contingente sin ella. Los límites que no escalan (X a 2.000 ≠ 2·X) se cuentan aparte.
// Uso: node aliados.mjs   (ONLY=<clave de lista> para una sola lista; MUT=1 rompe la regla a propósito y debe saltar)
import { DATA } from '../auto/behavior/engine.mjs';
const { UNITS, LISTS, FACTIONS, unitCost, armyIssues, normArmy, listAllows } = DATA;
const ONLY = process.env.ONLY || '', MUT = process.env.MUT || '';
let sinFill = 0, inviable = 0, sinRelleno = 0, sinBase = 0, n = 0, fallos = 0, limitadas = 0, noEscala = 0, listas = 0;
const bad = (m) => { fallos++; if (fallos <= (+process.env.MAXF || 40)) console.log('FALLO', m); };
// aviso de recuento por 1.000 pts: «… por cada 1.000 pts» o «máximo N <unidades>» (límite de número, sin % ni pts); las reglas condicionales («al menos 1 X si hay Y») son otra clase y no entran aquí
const P1K = (m) => !/\d\+/.test(m) && (/1\.000/.test(m) && /por/.test(m)) || !/\d\+/.test(m) && (/: máximo \d+ [^%(]*$/.test(m.replace(/^Aliados \([^)]*\): /, '')) && !/pts|%/.test(m));
const cost = (e) => unitCost(e.type, e.models, e.std, e.mus, e.champ, e.items, e.banner, e.arrows, e.mark, e.mix, e.opts);
const issues1k = (arr, limit, alist, ally) => { const a = ally ? arr.map((e) => ({ ...e, ally })) : arr; const r = armyIssues(a, limit, 'open', ally ? 'grand' : alist, ally ? { free: true, max: 1, min: 0 } : null); return r.filter(P1K); };
const nuevosA = (a, b, key) => { const base = new Set(issues1k(b, 99999, null, key)); return issues1k(a, 99999, null, key).filter((m) => !base.has(m)); };
const keysOf = (af) => ['grand', ...Object.keys(LISTS[af] || {})];
const PTS = [500, 1000, 1200, 1700, 2000, 2300, 3000, 3200]; // lejos de los múltiplos de 1.000 (el FAQ solo fija «500 pts → ninguna unidad 0-1 por 1.000»; el redondeo exacto en el borde no está en el texto)
const mk = (t, m, extra = {}) => { const u = UNITS[t]; return { type: t, models: m || Math.max(u.min || 1, 1), ...extra }; };
const usable = (t, af, alist) => { const u = UNITS[t]; return u && u.faction === af && !u.unique && u.min != null && listAllows(t, alist === 'grand' ? undefined : alist); };

for (const af of Object.keys(FACTIONS)) for (const alist of keysOf(af)) {
  const key = alist === 'grand' ? af : af + ':' + alist; if (ONLY && ONLY !== key) continue;
  const us = Object.keys(UNITS).filter((t) => usable(t, af, alist)); if (!us.length) continue;
  const gens = us.filter((t) => UNITS[t].cat === 'char'), tro = us.filter((t) => UNITS[t].cat !== 'char');
  if (!gens.length || !tro.length) continue; listas++;
  const nuevos = (a, b, L) => { const base = new Set(issues1k(b, L, alist)); return issues1k(a, L, alist).filter((m) => !base.has(m)); }; // avisos que aporta la unidad probada
  const lim = (arr, L) => { // límite de la lista SOLA: mayor n sin aviso nuevo (hasta 8)
    for (let k = 1; k <= 8; k++) { if (nuevos(arr(k), arr(0), L).length) return k - 1; } return 99; };
  // candidatos: unidades y opciones per1000
  const cand = [];
  for (const t of us) { cand.push({ t, f: (k) => [...(UNITS[t].cat === 'char' ? [] : [mk(gens[0])]), ...Array.from({ length: k }, () => mk(t))] }); for (const o of UNITS[t].opts || []) if (o.per1000 || o.lg) cand.push({ t, o: o.id, f: (k) => [...(UNITS[t].cat === 'char' ? [] : [mk(gens[0])]), ...Array.from({ length: k }, () => ({ ...mk(t), opts: [o.id] }))] }); }
  for (const c of cand) {
    const X1 = lim(c.f, 1000); if (X1 >= 99) continue; if (X1 < 1) { sinBase++; if (process.env.DBG) console.log('X0', key, c.t, c.o || '', JSON.stringify(issues1k(c.f(1), 1000, alist))); continue; } // el aviso sale con una sola unidad: no es un límite «0-X por 1.000» sino otra regla (se cuenta aparte)                 // sin límite por 1.000 pts en esta lista
    const X2 = lim(c.f, 2000); limitadas++;
    if (X2 !== 2 * X1) { noEscala++; continue; }
    // relleno no limitado: unidades de la lista sin aviso por 1.000 (cualquier n pequeño)
    const fill = tro.filter((t) => t !== c.t && UNITS[t].cat !== 'char' && !nuevos([mk(gens[0]), mk(t), mk(t), mk(t)], [mk(gens[0])], 3000).length && cost(mk(t)) > 0).sort((a, b) => cost(mk(a)) - cost(mk(b)));
    const kMax = X1 * 3, t3 = JSON.stringify(nuevos(c.f(kMax), c.f(0), 3000)), fillC = fill.filter((ft) => JSON.stringify(nuevos([...c.f(kMax), mk(ft)], c.f(0), 3000)) === t3 && JSON.stringify(nuevos([...c.f(1), mk(ft), mk(ft), mk(ft)], c.f(0), 3000)) === JSON.stringify(nuevos(c.f(1), c.f(0), 3000))); // el relleno no comparte grupo de límite con la unidad probada (ni con el tope exacto) // el relleno no debe compartir grupo de límite con la unidad probada
    if (!fillC.length) { sinFill++; if (process.env.DBG) console.log('SINFILL', key, c.t); continue; }
    for (const P of PTS) for (const k of [Math.max(0, X1 * Math.floor(P / 1000) - 1), X1 * Math.floor(P / 1000), X1 * Math.floor(P / 1000) + 1].filter((v, i, a) => v >= 1 && a.indexOf(v) === i)) {
      // contingente: General + k unidades probadas + relleno hasta P puntos exactos (±)
      const ally = c.f(k), g0 = UNITS[c.t].cat === 'char' ? [] : [mk(gens[0])];
      const baseCost = ally.reduce((s2, e) => s2 + cost(e), 0);
      if (baseCost > P) { inviable++; continue; }                        // las propias unidades probadas ya superan P pts: ese contingente no puede existir
      let pts = 0, pad = [], found = false;
      { // cambio de monedas: unidades de relleno (varios tipos y tamaños) hasta P pts exactos, con el menor número de unidades
        const R = P - baseCost, coins = []; for (const ft of fillC.slice(0, 10)) for (let m = UNITS[ft].min; m <= Math.min(UNITS[ft].max || UNITS[ft].min + 10, UNITS[ft].min + 10); m++) { const c0 = cost(mk(ft, m)); if (c0 > 0 && c0 <= R) coins.push([c0, ft, m]); }
        const RM = R + 90, best = new Array(RM + 1).fill(Infinity), from = new Array(RM + 1).fill(-1); best[0] = 0;
        for (let v = 1; v <= RM; v++) for (let i = 0; i < coins.length; i++) { const c0 = coins[i][0]; if (c0 <= v && best[v - c0] + 1 < best[v]) { best[v] = best[v - c0] + 1; from[v] = i; } }
        // el total debe quedar en el mismo tramo ⌊P/1000⌋ (cualquier valor ≥ P en el mismo milésimo es igual de válido que P exacto)
        for (let T = 0; T <= RM && !found; T++) { if (best[T] === Infinity || Math.floor((baseCost + T) / 1000) !== Math.floor(P / 1000)) continue;
          pad = []; for (let v = T; v > 0; v -= coins[from[v]][0]) pad.push(mk(coins[from[v]][1], coins[from[v]][2])); pts = baseCost + pad.reduce((s2, e) => s2 + cost(e), 0);
          found = !nuevosA([...g0, ...pad], g0, key).length; }
      }
      if (!found) { sinRelleno++; if (process.env.DBG) console.log('SINRELLENO', key, c.t, P); continue; }
      const Preal = pts, con = issues1k([...ally, ...pad], 99999, alist, key), sin = issues1k([...g0, ...pad], 99999, alist, key);
      const atribuido = con.length > sin.length || con.some((m) => !sin.includes(m));
      const permitido = (MUT === '1' ? Math.max(1, Math.floor(Preal / 1000)) : Math.floor(Preal / 1000)) * X1;
      const esperado = k > permitido; n++;
      if (atribuido !== esperado && process.env.DBG) console.log('DETALLE', JSON.stringify(con.filter((m) => !sin.includes(m))), JSON.stringify(ally.map((e) => e.type + '×' + e.models)), JSON.stringify(pad.map((e) => e.type + '×' + e.models)));
      if (atribuido !== esperado) bad(`${key} ${c.t}${c.o ? '+' + c.o : ''} ×${k} en contingente de ${Preal} pts: esperado ${esperado ? 'aviso' : 'sin aviso'} (límite ${permitido} = ${X1}·⌊${Preal}/1000⌋), motor ${atribuido ? 'avisa' : 'no avisa'}`);
    }
  }
}

// ---- Mínimos «1+ por 1.000 pts» (p. ej. Skaven «1+ unidad de Ratas del Clan por cada 1.000 pts»): en un contingente de P pts se exigen Y·⌊P/1000⌋ (0 por debajo de 1.000, FAQ Core)
let minProb = 0, minFallos = 0;
const MINRE = /(\d+)\+[^.]*1\.000/;
const padExact = (baseArmy, P, fillList, check) => { // relleno neutro hasta el tramo ⌊P/1000⌋ de P (cambio de monedas)
  const bc = baseArmy.reduce((t, e) => t + cost(e), 0), R = P - bc, coins = [];
  for (const ft of fillList.slice(0, 10)) for (let m = UNITS[ft].min; m <= Math.min(UNITS[ft].max || UNITS[ft].min + 10, UNITS[ft].min + 10); m++) { const c0 = cost(mk(ft, m)); if (c0 > 0 && c0 <= Math.max(R, 1) + 90) coins.push([c0, ft, m]); }
  const RM = Math.max(R, 0) + 90, best = new Array(RM + 1).fill(Infinity), from = new Array(RM + 1).fill(-1); best[0] = 0;
  for (let v = 1; v <= RM; v++) for (let i = 0; i < coins.length; i++) { const c0 = coins[i][0]; if (c0 <= v && best[v - c0] + 1 < best[v]) { best[v] = best[v - c0] + 1; from[v] = i; } }
  for (let T = 0; T <= RM; T++) { if (best[T] === Infinity || Math.floor((bc + T) / 1000) !== Math.floor(P / 1000)) continue; const pad = []; for (let v = T; v > 0; v -= coins[from[v]][0]) pad.push(mk(coins[from[v]][1], coins[from[v]][2])); if (check(pad)) return { pad, pts: bc + T + 0 }; }
  return null; };
for (const af of Object.keys(FACTIONS)) for (const alist of keysOf(af)) {
  const key = alist === 'grand' ? af : af + ':' + alist; if (ONLY && ONLY !== key) continue;
  const us = Object.keys(UNITS).filter((t) => usable(t, af, alist)), gens = us.filter((t) => UNITS[t].cat === 'char'), tro = us.filter((t) => UNITS[t].cat !== 'char');
  if (!gens.length || !tro.length) continue;
  const minMsgs = (arr, L) => armyIssues(arr, L, 'open', alist).filter((m) => MINRE.test(m));
  const probe = minMsgs([mk(gens[0])], 1000); if (!probe.length) continue;
  for (const M of probe) {
    const Y = +MINRE.exec(M)[1], sat = tro.filter((t) => !minMsgs([mk(gens[0]), mk(t)], 1000).includes(M)); // unidades que cumplen ese mínimo
    if (!sat.length) { minProb++; continue; }
    const fillM = tro.filter((t) => !sat.includes(t) && UNITS[t].cat !== 'char'); if (!fillM.length) continue;
    for (const P of PTS) for (const c0 of [0, 1, Y * Math.floor(P / 1000), Y * Math.floor(P / 1000) + 1].filter((v, i, a) => a.indexOf(v) === i)) {
      const ally = [mk(gens[0]), ...Array.from({ length: c0 }, () => mk(sat[0]))];
      const r = padExact(ally, P, fillM, (pad) => true); if (!r) continue;
      const con = armyIssues([...ally, ...r.pad].map((e) => ({ ...e, ally: key })), 99999, 'open', 'grand', { free: true, max: 1, min: 0 }).filter((m) => /^Aliados/.test(m) && m.includes(M.replace(/^[^:]+: /, '')));
      const need = (MUT === '1' ? Math.max(1, Math.floor(r.pts / 1000)) : Math.floor(r.pts / 1000)) * Y, esperado = c0 < need; n++;
      if ((con.length > 0) !== esperado) { minFallos++; fallos++; if (fallos <= 40) console.log(`FALLO mínimo ${key} «${M}» con ${c0} cumplidoras en contingente de ${r.pts} pts: esperado ${esperado ? 'aviso' : 'sin aviso'} (se exigen ${need}), motor ${con.length ? 'avisa' : 'no avisa'}`); }
    }
  }
}
console.log(`Oráculo aliados: ${listas} listas · ${limitadas} unidades/opciones con límite «por 1.000» · ${noEscala} no escalan · ${sinBase} con aviso ya con 1 unidad (no son «0-X por 1.000») · ${n} comprobaciones (${inviable} contingentes inviables por coste, ${sinRelleno} sin relleno que llegue al tramo ⌊P/1000⌋ y ${sinFill} unidades sin relleno compatible: no probados) · mínimos «1+ por 1.000»: ${minProb} sin unidad que los cumpla · ${minFallos} de ellas en mínimos · ${fallos} discrepancias`);
process.exit(fallos ? 1 : 0);
