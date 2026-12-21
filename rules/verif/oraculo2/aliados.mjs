// Oráculo 2 — Reglas «0-X / N+ por 1.000 pts» DENTRO de un contingente aliado (FAQ Core):
//  «an allied contingent is a small army within a large army … a contingent of 500 points … unable to include any units limited to 0-1 per 1,000 points»
//  Lectura literal: el límite se cuenta con los PUNTOS REALES del contingente, X·⌊P/1000⌋ (0 por debajo de 1.000; 999 pts → 0, 1.000 pts → X).
// Para cada lista de cada facción (Gran Ejército, Infamia, Legends, Cathay…) y cada unidad u opción con límite de recuento, mide X de la lista sola (1.000 y 2.000 pts) con un General que no
// comparta grupo de límite, y comprueba el contingente con totales reales alrededor de 500, 1.000, 1.500, 2.000, 2.500, 3.000 (incluye el justo por debajo y el justo en el múltiplo).
// MUT=1 aplica el mínimo 1 dentro del contingente (como en una partida normal) y debe saltar. DBG=1 detalla. ONLY=<clave> una lista.
import { DATA } from '../auto/behavior/engine.mjs';
const { UNITS, LISTS, FACTIONS, unitCost, armyIssues, listAllows, normArmy } = DATA;
const ONLY = process.env.ONLY || '', MUT = process.env.MUT || '', DBG = !!process.env.DBG;
let n = 0, fallos = 0, limitadas = 0, noEscala = 0, listas = 0, inviable = 0, sinRelleno = 0, sinGeneral = 0, otraRegla = 0, sinFill = 0, minFallos = 0, minProb = 0;
const bad = (m, mi) => { fallos++; if (mi) minFallos++; if (fallos <= (+process.env.MAXF || 40)) console.log('FALLO', m); };
const GENERIC = /^(Necesitas un General|El ejército supera|Mínimo 3|Unidades básicas|Especiales:|Raras:|Personajes:)|%/;
const isCount = (m) => { const q = m.replace(/^Aliados \([^)]*\): /, ''); return !/\d\+/.test(q) && !GENERIC.test(q) && ((/1\.000/.test(q) && /por/.test(q)) || (/: máximo \d+ [^%(]*$/.test(q) && !/pts/.test(q))); };
const MINRE = /(\d+)\+[^.]*1\.000/;
const cost = (e) => unitCost(e.type, e.models, e.std, e.mus, e.champ, e.items, e.banner, e.arrows, e.mark, e.mix, e.opts);
const mk = (t, m, extra = {}) => normArmy([{ type: t, models: m || Math.max(UNITS[t].min || 1, 1), ...extra }])[0]; // normalizado como lo hace el motor (std/mus/champ por defecto): los puntos del contingente deben coincidir con los suyos
const iss = (arr, limit, alist, ally) => { const a = ally ? arr.map((e) => ({ ...e, ally })) : arr; return armyIssues(a, limit, 'open', ally ? 'grand' : alist, ally ? { free: true, max: 1, min: 0 } : null); };
const keysOf = (af) => ['grand', ...Object.keys(LISTS[af] || {})];
const usable = (t, af, alist) => { const u = UNITS[t]; return u && u.faction === af && !u.unique && u.min != null && listAllows(t, alist === 'grand' ? undefined : alist); };
const TARGETS = [500, 1000, 1500, 2000, 2500, 3000];
// totales alcanzables con relleno: cambio de monedas; devuelve los totales (base+relleno) en [P-45, P+45] elegidos: el más cercano por debajo del múltiplo de 1.000 y el más cercano en/sobre él (o el más próximo a P)
function pads(baseCost, P, fillList, okPad) {
  const R = P - baseCost, coins = []; if (R < -45) return [];
  for (const ft of fillList.slice(0, 12)) for (let m = UNITS[ft].min; m <= Math.min(UNITS[ft].max || UNITS[ft].min + 10, UNITS[ft].min + 10); m++) { const c0 = cost(mk(ft, m)); if (c0 > 0 && c0 <= Math.max(R, 1) + 45) coins.push([c0, ft, m]); }
  const RM = Math.max(R, 0) + 45, best = new Array(RM + 1).fill(Infinity), from = new Array(RM + 1).fill(-1); best[0] = 0;
  for (let v = 1; v <= RM; v++) for (let i = 0; i < coins.length; i++) { const c0 = coins[i][0]; if (c0 <= v && best[v - c0] + 1 < best[v]) { best[v] = best[v - c0] + 1; from[v] = i; } }
  const build = (T) => { const p = []; for (let v = T; v > 0; v -= coins[from[v]][0]) p.push(mk(coins[from[v]][1], coins[from[v]][2])); return p; };
  const reach = []; for (let T = Math.max(0, R - 45); T <= RM; T++) if (best[T] < Infinity) reach.push(T);
  const pick = new Set(), mult = Math.round(P / 1000) * 1000;
  if (P % 1000 === 0 && P > 0) { const below = reach.filter((T) => baseCost + T < mult).pop(), at = reach.find((T) => baseCost + T >= mult); if (below !== undefined && mult - (baseCost + below) <= 45) pick.add(below); if (at !== undefined) pick.add(at); }
  else { let b = null; for (const T of reach) if (b === null || Math.abs(baseCost + T - P) < Math.abs(baseCost + b - P)) b = T; if (b !== null) pick.add(b); }
  const out = []; for (const T of pick) { const p = build(T); if (okPad(p)) out.push({ pad: p, pts: baseCost + p.reduce((s, e) => s + cost(e), 0) }); } return out;
}
for (const af of Object.keys(FACTIONS)) for (const alist of keysOf(af)) {
  const key = alist === 'grand' ? af : af + ':' + alist; if (ONLY && ONLY !== key) continue;
  const us = Object.keys(UNITS).filter((t) => usable(t, af, alist)), gens = us.filter((t) => UNITS[t].cat === 'char'), tro = us.filter((t) => UNITS[t].cat !== 'char');
  if (!gens.length || !tro.length) continue; listas++;
  const cm = (a, L) => iss(a, L, alist).filter(isCount);
  const nuevos = (a, b, L) => { const base = new Set(cm(b, L)); return cm(a, L).filter((m) => !base.has(m)); };
  const cand = []; for (const t of us) { cand.push({ t }); for (const o of UNITS[t].opts || []) if (o.per1000 || o.lg) cand.push({ t, o: o.id }); }
  for (const c of cand) {
    const isChar = UNITS[c.t].cat === 'char';
    const mkc = (g) => (k) => [...(isChar ? [] : [mk(g)]), ...Array.from({ length: k }, () => (c.o ? mk(c.t, 0, { opts: [c.o] }) : mk(c.t)))];
    const lim = (f, L) => { for (let k = 1; k <= 8; k++) if (nuevos(f(k), f(0), L).length) return k - 1; return 99; };
    // General que no comparta grupo de límite con la unidad probada (si la unidad probada es personaje, no hace falta)
    let G = null, f = null, X1 = 99, probados = 0;
    for (const g of (isChar ? [gens[0]] : gens.slice(0, 10))) { const ff = mkc(g); const x = lim(ff, 1000); if (x >= 99) { X1 = 99; break; } if (x >= 1) { G = g; f = ff; X1 = x; break; } probados++; }
    if (X1 >= 99 && !f) { if (!isChar) { const x0 = lim(mkc(gens[0]), 1000); if (x0 < 99) sinGeneral++; } continue; }
    if (X1 >= 99) continue;
    if (X1 < 1 || !f) { sinGeneral++; if (DBG) console.log('X0', key, c.t, c.o || '', JSON.stringify(cm(mkc(gens[0])(1), 1000))); continue; }
    const X2 = lim(f, 2000); limitadas++; if (X2 !== 2 * X1) { noEscala++; continue; }
    const g0 = isChar ? [] : [mk(G)];
    const fill = tro.filter((t) => t !== c.t && UNITS[t].cat !== 'char' && cost(mk(t)) > 0 && !nuevos([mk(G), mk(t), mk(t), mk(t)], [mk(G)], 3000).length);
    const kMax = X1 * 3, t3 = JSON.stringify(nuevos(f(kMax), f(0), 3000));
    const fillC = fill.filter((ft) => JSON.stringify(nuevos([...f(kMax), mk(ft)], f(0), 3000)) === t3 && JSON.stringify(nuevos([...f(1), mk(ft), mk(ft), mk(ft)], f(0), 3000)) === JSON.stringify(nuevos(f(1), f(0), 3000)));
    if (!fillC.length) { sinFill++; continue; }
    const neutro = (p) => { const b = new Set(iss(g0, 99999, null, key).filter(isCount)); return !iss([...g0, ...p], 99999, null, key).filter(isCount).some((m) => !b.has(m)); };
    for (const P of TARGETS) for (const k of [...new Set([Math.max(1, X1 * Math.floor(P / 1000) - 1), X1 * Math.floor(P / 1000), X1 * Math.floor(P / 1000) + 1].filter((v) => v >= 1))]) {
      const ally = f(k), bc = ally.reduce((s, e) => s + cost(e), 0);
      if (bc > P + 45) { inviable++; continue; }
      const opts = pads(bc, P, fillC, neutro); if (!opts.length) { sinRelleno++; continue; }
      for (const { pad, pts } of opts) {
        const con = iss([...ally, ...pad], 99999, null, key).filter(isCount), sin = new Set(iss([...g0, ...pad], 99999, null, key).filter(isCount));
        const atribuido = con.some((m) => !sin.has(m));
        const permitido = (MUT === '1' ? Math.max(1, Math.floor(pts / 1000)) : Math.floor(pts / 1000)) * X1, esperado = k > permitido; n++;
        if (atribuido !== esperado && DBG) console.log('DETALLE', JSON.stringify(con.filter((m) => !sin.has(m))), JSON.stringify(ally.map((e) => e.type + '×' + e.models)), JSON.stringify(pad.map((e) => e.type + '×' + e.models)));
        if (atribuido !== esperado) bad(`${key} ${c.t}${c.o ? '+' + c.o : ''} ×${k} en contingente de ${pts} pts: esperado ${esperado ? 'aviso' : 'sin aviso'} (límite ${permitido} = ${X1}·⌊${pts}/1000⌋), motor ${atribuido ? 'avisa' : 'no avisa'}`);
      }
    }
  }
  // ---- mínimos «N+ por 1.000 pts»
  const probe = iss([mk(gens[0])], 1000, alist).filter((m) => MINRE.test(m)); if (!probe.length) continue;
  for (const M of probe) {
    const Y = +MINRE.exec(M)[1], sat = tro.filter((t) => !iss([mk(gens[0]), mk(t)], 1000, alist).includes(M)); if (!sat.length) { minProb++; continue; }
    const fillM = tro.filter((t) => !sat.includes(t) && cost(mk(t)) > 0); if (!fillM.length) continue; const body = M.replace(/^[^:]+: /, '');
    for (const P of TARGETS) for (const c0 of [...new Set([0, 1, Y * Math.floor(P / 1000), Y * Math.floor(P / 1000) + 1])]) {
      const ally = [mk(gens[0]), ...Array.from({ length: c0 }, () => mk(sat[0]))], bc = ally.reduce((s, e) => s + cost(e), 0); if (bc > P + 45) { inviable++; continue; }
      const opts = pads(bc, P, fillM, () => true); if (!opts.length) { sinRelleno++; continue; }
      for (const { pad, pts } of opts) {
        const con = iss([...ally, ...pad], 99999, null, key).filter((m) => /^Aliados/.test(m) && m.includes(body));
        const need = (MUT === '1' ? Math.max(1, Math.floor(pts / 1000)) : Math.floor(pts / 1000)) * Y, esperado = c0 < need; n++;
        if ((con.length > 0) !== esperado) bad(`mínimo ${key} «${M}» con ${c0} cumplidoras en contingente de ${pts} pts: esperado ${esperado ? 'aviso' : 'sin aviso'} (se exigen ${need}), motor ${con.length ? 'avisa' : 'no avisa'}`, true);
      }
    }
  }
}
console.log(`Oráculo aliados: ${listas} listas · ${limitadas} unidades/opciones con límite de recuento por 1.000 pts · ${noEscala} no escalan · ${sinGeneral} sin General neutro (límite compartido con todos los personajes o regla de otra clase) · ${n} comprobaciones (${inviable} contingentes inviables por coste, ${sinRelleno} sin relleno alcanzable, ${sinFill} unidades sin relleno compatible: no probados) · mínimos N+: ${minProb} sin unidad que los cumpla · ${minFallos} fallos en mínimos · ${fallos} discrepancias`);
process.exit(fallos ? 1 : 0);
