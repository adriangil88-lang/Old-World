// v900 — C7: generadores de filas de cláusula para unidades (un veredicto por característica, coste, tipo de tropa, peana, tamaño, armadura, regla, opción).
import { c5, srcRef, bl, R, DATA, UN, eff, cur, cost, mk, dU, optExists, eqr, na5, add5 } from './c7_lib.mjs';
import { ruleCheck5 } from './c6_rules.mjs';
const TTN = { char: 'Personaje', heavyInf: 'Infantería pesada', regInf: 'Infantería regular', lightInf: 'Infantería ligera', skirmInf: 'Infantería de escaramuza', monInf: 'Infantería monstruosa', lightCav: 'Caballería ligera', heavyCav: 'Caballería pesada', monCav: 'Caballería monstruosa', lightChar: 'Carro ligero', chariot: 'Carro', heavyChar: 'Carro pesado', war: 'Máquina de guerra', monster: 'Monstruo', monCreature: 'Criatura monstruosa', swarm: 'Enjambre', beast: 'Bestias' };
export const K9 = ['M', 'WS', 'BS', 'S', 'T', 'W', 'I', 'A', 'Ld'];
// st: valores del perfil del libro (null = «-»); flyM: el motor guarda el Vuelo (X) como M (convención) → se pasa el valor esperado
export function profileRows(id, nm, ref, st, o = {}) {
  const e0 = () => { const e = eff(id, o.opts || [], o.n ?? null, o.x || {}); cur(e.s); return e; };
  K9.forEach((k, i) => { if (st[i] == null) return; const want = o.over?.[k] ?? st[i];
    c5(`${nm}: ${k} = ${st[i]}${o.over?.[k] != null ? ` (el motor lo guarda como ${want}: ${o.why || ''})` : ''}`, ref, () => { const d = e0().d; return d[k] === want ? true : `${k}: motor ${d[k]} / esperado ${want}`; }, dU(id)); });
}
export function unitRows(id, nm, ref, o) {
  const { pts, n = Math.max(1, UN[id]?.min || 1), tt, base, min, max, av, rules = [], rref } = o;
  if (pts != null) c5(`${nm}: coste ${pts} pts${n > 1 ? ` (${n} modelos)` : ''}`, ref, () => eqr(cost(id, n, o.copt || {}), pts, 'coste'), dU(id));
  if (tt) c5(`${nm}: tipo de tropa «${o.ttName || TTN[tt] || tt}»`, ref, () => eqr(UN[id].tt, tt, 'tt'), dU(id));
  if (base) c5(`${nm}: peana ${base.join(' x ')} mm`, ref, () => eqr([UN[id].baseW, UN[id].baseD], base, 'base'), dU(id));
  if (min != null) c5(`${nm}: tamaño de unidad ${min}${max ? '-' + max : '+'}`, ref, () => { const d = UN[id]; return (d.min || 1) === min && (max ? (d.max || 1) === max : (d.max || 1) >= Math.max(min * 2, 1)) ? true : `min/max ${d.min}/${d.max}`; }, dU(id));
  if (av != null) c5(`${nm}: armadura efectiva ${av}+`, ref, () => { const e = eff(id, o.avOpts || [], null, o.avX || {}); cur(e.s); return eqr(R.svOf(e.u), av, 'AV'); }, dU(id));
  for (const r of rules) c5(`${nm}: regla especial «${r}»`, rref || ref, () => ruleCheck5(id, r, o.ropts || [], o.ritems || []), dU(id));
}
// opción: cost por modelo ('pm') o por unidad ('pu'); n = tamaño de prueba
export function optRow(id, nm, ref, optId, label, pts, kind = 'pm', n = null, extra = {}) {
  c5(`${nm}: opción «${label}» ${pts === 0 ? 'gratis' : (pts > 0 ? '+' : '') + pts + (kind === 'pm' ? ' pts por modelo' : ' pts por unidad')}`, ref, () => {
    if (!(UN[id].opts || []).some((x) => x.id === optId)) return `opción ${optId} inexistente (opts: ${(UN[id].opts || []).map((x) => x.id).join(',')})`;
    const nn = n ?? Math.max(UN[id].min || 1, 1) + (extra.plus || 0); const d = cost(id, nn, { opts: [optId, ...(extra.with || [])], ...(extra.o || {}) }) - cost(id, nn, { opts: extra.with || [], ...(extra.o || {}) });
    const got = kind === 'pm' ? d / nn : d; return got === pts ? true : `coste motor ${got} / libro ${pts}`; }, dU(id));
}
