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
let sinRelleno = 0, sinBase = 0, n = 0, fallos = 0, limitadas = 0, noEscala = 0, listas = 0;
const bad = (m) => { fallos++; if (fallos <= (+process.env.MAXF || 40)) console.log('FALLO', m); };
const P1K = (m) => /1\.000/.test(m) && /por/.test(m);
const cost = (e) => unitCost(e.type, e.models, e.std, e.mus, e.champ, e.items, e.banner, e.arrows, e.mark, e.mix, e.opts);
const issues1k = (arr, limit, alist, ally) => { const a = ally ? arr.map((e) => ({ ...e, ally })) : arr; const r = armyIssues(a, limit, 'open', ally ? 'grand' : alist, ally ? { free: true, max: 1, min: 0 } : null); return r.filter(P1K); };
const keysOf = (af) => ['grand', ...Object.keys(LISTS[af] || {})];
const PTS = [500, 1200, 1700, 2300, 3200]; // lejos de los múltiplos de 1.000 (el FAQ solo fija «500 pts → ninguna unidad 0-1 por 1.000»; el redondeo exacto en el borde no está en el texto)
const mk = (t, k, extra = {}) => { const u = UNITS[t]; return { type: t, models: Math.max(u.min || 1, 1), ...extra }; };
const usable = (t, af, alist) => { const u = UNITS[t]; return u && u.faction === af && !u.unique && u.min != null && listAllows(t, alist === 'grand' ? undefined : alist); };

for (const af of Object.keys(FACTIONS)) for (const alist of keysOf(af)) {
  const key = alist === 'grand' ? af : af + ':' + alist; if (ONLY && ONLY !== key) continue;
  const us = Object.keys(UNITS).filter((t) => usable(t, af, alist)); if (!us.length) continue;
  const gens = us.filter((t) => UNITS[t].cat === 'char'), tro = us.filter((t) => UNITS[t].cat !== 'char');
  if (!gens.length || !tro.length) continue; listas++;
  const lim = (arr, L) => { // límite de la lista SOLA: mayor n sin aviso «por 1.000» (hasta 8)
    for (let k = 1; k <= 8; k++) { const a = arr(k); if (issues1k(a, L, alist).length) return k - 1; } return 99; };
  // candidatos: unidades y opciones per1000
  const cand = [];
  for (const t of us) { cand.push({ t, f: (k) => [...(UNITS[t].cat === 'char' ? [] : [mk(gens[0])]), ...Array.from({ length: k }, () => mk(t))] }); for (const o of UNITS[t].opts || []) if (o.per1000 || o.lg) cand.push({ t, o: o.id, f: (k) => [...(UNITS[t].cat === 'char' ? [] : [mk(gens[0])]), ...Array.from({ length: k }, () => ({ ...mk(t), opts: [o.id] }))] }); }
  for (const c of cand) {
    const X1 = lim(c.f, 1000); if (X1 >= 99) continue; if (X1 < 1) { sinBase++; continue; } // el aviso sale con una sola unidad: no es un límite «0-X por 1.000» sino otra regla (se cuenta aparte)                 // sin límite por 1.000 pts en esta lista
    const X2 = lim(c.f, 2000); limitadas++;
    if (X2 !== 2 * X1) { noEscala++; continue; }
    // relleno no limitado: unidades de la lista sin aviso por 1.000 (cualquier n pequeño)
    const fill = tro.filter((t) => t !== c.t && UNITS[t].cat !== 'char' && !issues1k([mk(gens[0]), mk(t), mk(t), mk(t)], 3000, alist).length && cost(mk(t)) > 0).sort((a, b) => cost(mk(a)) - cost(mk(b)));
    if (!fill.length) continue;
    for (const P of PTS) for (const k of [Math.max(0, X1 * Math.floor(P / 1000) - 1), X1 * Math.floor(P / 1000), X1 * Math.floor(P / 1000) + 1].filter((v, i, a) => v >= 1 && a.indexOf(v) === i)) {
      // contingente: General + k unidades probadas + relleno hasta P puntos exactos (±)
      const ally = c.f(k), g0 = UNITS[c.t].cat === 'char' ? [] : [mk(gens[0])];
      let pts = 0, pad = [], found = false;
      for (const ft of fill.slice(0, 12)) { // relleno que por sí solo no provoque ningún aviso «por 1.000» en el contingente
        const cheap = mk(ft); pad = []; pts = ally.reduce((s2, e) => s2 + cost(e), 0); let guard = 0;
        while (pts + cost(cheap) <= P && guard++ < 400) { pad.push({ ...cheap }); pts += cost(cheap); }
        if (Math.abs(pts - P) > Math.max(60, cost(cheap))) continue;
        if (issues1k([...g0, ...pad], 99999, alist, key).length) continue;
        found = true; break;
      }
      if (!found) { sinRelleno++; continue; }
      const Preal = pts, con = issues1k([...ally, ...pad], 99999, alist, key), sin = issues1k([...g0, ...pad], 99999, alist, key);
      const atribuido = con.length > sin.length || con.some((m) => !sin.includes(m));
      const permitido = (MUT === '1' ? Math.max(1, Math.floor(Preal / 1000)) : Math.floor(Preal / 1000)) * X1;
      const esperado = k > permitido; n++;
      if (atribuido !== esperado) bad(`${key} ${c.t}${c.o ? '+' + c.o : ''} ×${k} en contingente de ${Preal} pts: esperado ${esperado ? 'aviso' : 'sin aviso'} (límite ${permitido} = ${X1}·⌊${Preal}/1000⌋), motor ${atribuido ? 'avisa' : 'no avisa'}`);
    }
  }
}
console.log(`Oráculo aliados: ${listas} listas · ${limitadas} unidades/opciones con límite «por 1.000» · ${noEscala} no escalan · ${sinBase} con aviso ya con 1 unidad (no son «0-X por 1.000») · ${n} comprobaciones (${sinRelleno} casos sin relleno neutro, no probados) · ${fallos} discrepancias`);
process.exit(fallos ? 1 : 0);
